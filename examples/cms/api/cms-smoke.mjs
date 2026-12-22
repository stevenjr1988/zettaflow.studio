import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { localUrl, origin, tokenFile, webPort } from "./local.mjs";

const { Client } = createRequire(import.meta.url)("pg");
const db = new Client({ connectionString: localUrl() });
await db.connect();
const pageId = crypto.randomUUID();
const slug = `test-${pageId}/team`;
const data = {
  pageId,
  slug,
  locale: "en-US",
  status: "draft",
  title: "Sample",
  content: "secretDraft",
  seoTitle: "SampleSEO",
  seoDescription: "SampleDescription",
};
const headers = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${readFileSync(tokenFile, "utf8").trim()}`,
};
const editorUrl = `http://127.0.0.1:${webPort}/_api_/www/v1/editor/pages`;
const www = `http://127.0.0.1:${webPort}`;
const read = async (path) => {
  return fetch(www + path, { redirect: "manual" });
};
const save = async (fields, status = 200) => {
  const res = await fetch(editorUrl, {
    headers,
    method: "PUT",
    body: JSON.stringify({ ...data, ...fields }),
  });
  console.log("write", res.status);
  assert.equal(res.status, status);
};
const exercise = async () => {
  for (const [route, status] of [
    ["/", 200],
    ["/en", 200],
    ["/ar", 200],
    ["/dashboard/cms", 200],
    ["/ar/dashboard/cms", 200],
    [`/${slug}`, 404],
    [`/ar/${slug}`, 404],
    ["/_api_/www/v1/editor/pages", 401],
  ]) {
    const response = await read(route);
    assert.equal(response.status, status, route);
    await response.text();
  }
  await save({ slug: "dashboard/cms" }, 400);
  await save({ slug: "bad//slug" }, 400);
  await save({});
  assert.equal((await read(`/en/${slug}`)).status, 404);
  assert(!(await (await read("/en")).text()).includes(slug));
  await save({ status: "published", content: "LiveCopy" });
  await save({ content: "RevisedSecretDraft" });
  assert((await (await read("/en")).text()).includes(slug));
  const clean = await read(`/${slug}`);
  assert.equal(clean.status, 200);
  const html = await clean.text();
  assert(html.includes(`${origin}/${slug}`));
  assert((await (await read("/sitemap.xml")).text()).includes(slug));
  console.log(
    "live",
    html.includes("LiveCopy"),
    html.includes("SampleSEO"),
    html.includes("SecretDraft"),
  );
  assert(
    html.includes("LiveCopy") &&
      html.includes("SampleSEO") &&
      !html.includes("SecretDraft"),
  );
  assert.equal((await read(`/ar/${slug}`)).status, 404);
  const missing = await read(
    `/_api_/www/v1/pages?locale=ar-SA&slug=${encodeURIComponent(slug)}`,
  );
  assert.equal(missing.status, 404);
  assert.equal((await missing.json()).code, "TRANSLATION_MISSING");
  await save({
    status: "published",
    locale: "ar-SA",
    slug: `\u0639\u0631\u0628\u064a-${pageId}`,
    content: "ArabicCopy",
  });
  const arabic = await read(`/ar/\u0639\u0631\u0628\u064a-${pageId}`);
  console.log("Arabic", arabic.status);
  assert((await arabic.text()).includes("ArabicCopy"));
  const sitemap = await (await read("/sitemap.xml")).text();
  const entry = sitemap.split("<url>").find((block) => {
    return block.includes(`<loc>${origin}/${slug}</loc>`);
  });
  assert(entry?.includes('hreflang="ar-SA"'));
  assert(entry.includes(`${encodeURIComponent("عربي")}-${pageId}`));
  assert(entry.includes('hreflang="x-default"'));
  const list = await (await fetch(editorUrl, { headers })).json();
  assert.equal(
    list.filter((i) => {
      return i.pageId === pageId;
    }).length,
    3,
  );
  assert(
    (await (await read(`/en/${slug}`)).text()).includes('hrefLang="ar-SA"') ||
      (await (await read(`/en/${slug}`)).text()).includes('hreflang="ar-SA"'),
  );
  await save({ status: "published", content: "UpdatedLiveCopy" });
  assert((await (await read(`/${slug}`)).text()).includes("UpdatedLiveCopy"));
  console.log("CMS smoke passed");
};
await exercise().finally(async () => {
  await db.query("DELETE FROM pages WHERE id=$1", [pageId]);
  await db.end();
});
