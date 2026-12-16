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
	for (const [path, cookie, status, lang] of [
		["/", "", "200", "en-US"],
		["/about", "invalid", "200", "en-US"],
		["/about", "en-US", "200", "en-US"],
		["/en/about", "zh-Hans-CN", "200", "en-US"],
		["/zh", "zh-Hans-CN", "200", "zh-Hans-CN"],
		["/zh/about", "en-US", "200", "zh-Hans-CN"],
		["/zh/about", "zh-Hans-CN", "200", "zh-Hans-CN"],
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
			assert.ok(body.includes(expected[lang].missing), path);
		} else {
			assert.ok(
				body.includes(`<html lang="${lang}" dir="${expected[lang].dir}"`),
				path,
			);
		}
		if (path.endsWith("about")) {
			assert.ok(body.includes(`href="${path}"`), path);
			assert.ok(body.includes(`>${expected[lang].about}</h1>`), path);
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
		assert.equal((await get(target, cookie)).status, 200);
	}
	assert.equal((await get("/_api_/_www_/health", "zh-Hans-CN")).status, 200);
});
