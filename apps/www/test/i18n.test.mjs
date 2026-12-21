import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { test } from "node:test";
import next from "next";
import project from "../../../project.json" with { type: "json" };

test("production locale routing", async (t) => {
	const app = next({ dev: false });
	await app.prepare();
	const server = createServer(app.getRequestHandler());
	t.after(async () => {
		server.close();
		await app.close();
	});
	server.listen(0, "127.0.0.1");
	await once(server, "listening");
	const base = `http://127.0.0.1:${server.address().port}`;
	const get = async (path, cookie = "") => {
		const response = await fetch(base + path, {
			redirect: "manual",
			headers: {
				cookie: `${project.prefix}_locale=${cookie}`,
				"Accept-Language": "zh-Hans-CN",
			},
		});
		assert.equal(response.headers.get("set-cookie"), null);
		return response;
	};
	const expected = {
		"en-US": { dir: "ltr", about: "About", missing: "Page not found" },
		"zh-Hans-CN": { dir: "ltr", about: "关于我们", missing: "找不到页面" },
		"he-IL": { dir: "rtl", about: "אודות", missing: "הדף לא נמצא" },
	};
	for (const [locale, { about }] of Object.entries(expected)) {
		const menu = await get(`/_api_/www/v1/navigation?locale=${locale}`);
		assert.equal(menu.status, 200);
		const items = await menu.json();
		assert.equal(
			items.some((item) => item.path === "/about" && item.linkTitle === about),
			locale !== "zh-Hans-CN",
		);
		assert.equal(
			items.some((item) => item.path === "/test" && item.linkTitle === "Test"),
			locale === "en-US",
		);
	}
	for (const resource of [
		"navigation?locale=en-US",
		"pages/resolve?path=/about&locale=en-US",
		"pages/published",
	]) {
		const url = `${base}/_api_/www/v1/${resource}`;
		const conditional = (tag) =>
			fetch(url, { headers: { "If-None-Match": tag } });
		const fresh = await conditional('"outdated"');
		assert.equal(fresh.status, 200);
		const tag = fresh.headers.get("etag");
		assert.ok(tag);
		await fresh.json();
		const same = await conditional(tag);
		assert.equal(same.status, 304);
		assert.equal(same.headers.get("etag"), tag);
		assert.equal(await same.text(), "");
	}
	const invalidMenu = await get("/_api_/www/v1/navigation");
	assert.equal(invalidMenu.status, 400);
	assert.deepEqual(await invalidMenu.json(), {
		code: "INVALID_NAVIGATION_QUERY",
	});
	const page = await get(
		"/_api_/www/v1/pages/resolve?path=/about&locale=en-US",
	);
	const aboutPage = await page.json();
	assert.equal(aboutPage.linkTitle, "About");
	assert.deepEqual(aboutPage.availableLocales, ["en-US", "he-IL"]);
	const origin = `https://${project.prodDomain}`;
	const homes = Object.fromEntries(
		project.i18n.locales.map(({ id, prefix, display }) => [
			display ?? new Intl.Locale(id).language,
			id === project.i18n.defaultLocale ? "/" : `/${prefix}`,
		]),
	);
	const xml = await (await get("/sitemap.xml", "he-IL")).text();
	const urls = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1]);
	assert.deepEqual(
		urls.sort(),
		[...Object.values(homes), "/about", "/he/about", "/test"]
			.map((path) => origin + path)
			.sort(),
	);
	assert.ok(!xml.includes("/zh/about") && !xml.includes("/he/test"));
	assert.ok(
		(await (await get("/robots.txt")).text()).includes(`${origin}/sitemap.xml`),
	);
	const checkSEO = (body, path, alternates) => {
		assert.ok(body.includes(`rel="canonical" href="${origin}${path}"`), path);
		const tags = body.match(/<link rel="alternate"[^>]*>/gi) ?? [];
		assert.equal(tags.length, Object.keys(alternates).length);
		const entry = xml
			.split("<url>")
			.find((item) => item.includes(`<loc>${origin}${path}</loc>`));
		assert.ok(entry, path);
		assert.equal(entry.match(/<xhtml:link /g)?.length, tags.length);
		for (const [lang, target] of Object.entries(alternates)) {
			assert.ok(
				entry.includes(`hreflang="${lang}" href="${origin}${target}"`),
				lang,
			);
			assert.ok(
				tags.some(
					(tag) =>
						tag.toLowerCase().includes(`hreflang="${lang.toLowerCase()}"`) &&
						tag.includes(`href="${origin}${target}"`),
				),
				lang,
			);
		}
	};
	const testPage = await get("/en/test", "he-IL");
	assert.equal(testPage.status, 200);
	const html = await testPage.text();
	checkSEO(html, "/test", { en: "/test", "x-default": "/test" });
	assert.match(html, /<nav>.*?href="\/en\/test"[^>]*>Test<\/a>/s);
	assert.match(html, />Test<\/h1>/);
	for (const [path, cookie, status, lang] of [
		["/", "", "200", "en-US"],
		["/about", "invalid", "200", "en-US"],
		["/about", "en-US", "200", "en-US"],
		["/en/about", "zh-Hans-CN", "200", "en-US"],
		["/zh", "zh-Hans-CN", "200", "zh-Hans-CN"],
		["/zh/about", "en-US", "404", "zh-Hans-CN"],
		["/zh/about", "zh-Hans-CN", "404", "zh-Hans-CN"],
		["/en/unknown/path", "", "404", "en-US"],
		["/missing", "", "404", "en-US"],
		["/zh/missing", "", "404", "zh-Hans-CN"],
		["/he", "", "200", "he-IL"],
		["/he/about", "zh-Hans-CN", "200", "he-IL"],
		["/he/missing", "", "404", "he-IL"],
	]) {
		const res = await get(path, cookie);
		const body = await res.text();
		assert.equal(res.status, Number(status), path);
		if (res.status === 404) {
			assert.ok(body.includes('name="robots" content="noindex"'));
			assert.ok(
				!body.includes('rel="canonical"') && !body.includes('rel="alternate"'),
			);
			assert.ok(
				body.includes(
					path === "/zh/about"
						? "此页面暂无简体中文翻译"
						: expected[lang].missing,
				),
				path,
			);
		} else {
			const nav = body.match(/<nav>.*?<\/nav>/s)?.[0];
			const prefix = path.replace(/\/about$/, "").replace(/^\/$/, "");
			assert.equal(
				Boolean(nav?.includes(`href="${prefix}/about"`)),
				lang !== "zh-Hans-CN",
				path,
			);
			if (lang !== "zh-Hans-CN") {
				assert.ok(nav?.includes(`>${expected[lang].about}</a>`), path);
			}
			if (path.endsWith("/about")) {
				checkSEO(body, path.replace(/^\/en\//, "/"), {
					en: "/about",
					he: "/he/about",
					"x-default": "/about",
				});
			} else {
				checkSEO(body, path, {
					...homes,
					"x-default": "/",
				});
			}
			assert.ok(
				body.includes(`<html lang="${lang}" dir="${expected[lang].dir}"`),
				path,
			);
		}
		if (res.ok && path.endsWith("about")) {
			const home = path.slice(0, -"/about".length) || "/";
			assert.ok(body.includes(`href="${home}"`), path);
			assert.ok(body.includes(`href="${path}"`), path);
			assert.ok(body.includes(`>${expected[lang].about}</h1>`), path);
			assert.ok(
				body.includes(
					lang === "he-IL" ? "ברוכים הבאים" : "Welcome to our site",
				),
				path,
			);
		}
	}
	for (const [path, target, status, cookie = "zh-Hans-CN"] of [
		["/he-IL", "/he", 308],
		["/about", "/he/about", 307, "he-IL"],
		["/about?a=1", "/zh/about?a=1", 307],
		["/", "/zh", 307],
		["/en-US/about", "/en/about", 308],
		["/zh-cn", "/zh", 308],
		["/zh-hans", "/zh", 308],
		["/zh-Hans/about?a=1", "/zh/about?a=1", 308],
		["/zh-hans-cn", "/zh", 308],
		["/zh-Hans-CN/about", "/zh/about", 308],
	]) {
		const res = await get(path, cookie);
		assert.equal(res.status, status, path);
		const destination = new URL(res.headers.get("location"), base);
		assert.equal(destination.pathname + destination.search, target);
		if (status === 307) {
			assert.match(res.headers.get("cache-control"), /no-store/);
		}
		assert.equal(
			(await get(target, cookie)).status,
			target.startsWith("/zh/about") ? 404 : 200,
		);
	}
	for (const [query, status, code] of [
		["path=/about&locale=zh-Hans-CN", 404, "TRANSLATION_MISSING"],
		["path=/unknown&locale=zh-Hans-CN", 404, "PAGE_NOT_FOUND"],
		["path=/about", 400, "INVALID_PAGE_QUERY"],
	]) {
		const response = await get(`/_api_/www/v1/pages/resolve?${query}`);
		assert.equal(response.status, status);
		assert.deepEqual(
			await response.json(),
			code === "TRANSLATION_MISSING"
				? { code, availableLocales: ["en-US", "he-IL"] }
				: { code },
		);
	}
	assert.equal((await get("/_api_/health", "zh-Hans-CN")).status, 200);
});
