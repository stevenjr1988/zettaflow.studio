import assert from "node:assert/strict";
import test from "node:test";
import { createLocales, direction } from "@zfs/i18n";
import { app } from "./app";

test("publishes OpenAPI 3.2.1 and serves the Scalar reference", async () => {
  const response = await app.request("/openapi.json");
  assert.equal(response.status, 200);
  const document = await response.json();
  assert.equal(document.openapi, "3.2.1");
  assert.ok(document.paths["/www/v1/status"].get);
  assert.ok(document.paths["/hub/v1/status"].get);
  const docs = await app.request("/docs");
  assert.equal(docs.status, 200);
  assert.match(await docs.text(), /openapi\.json/);
});

test("project API excludes example endpoints", async () => {
  for (const route of [
    "/hub/v1/pages",
    "/www/v1/pages",
    "/www/v1/navigation",
  ]) {
    const response = await app.request(route);
    assert.equal(response.status, 404);
  }
});
test("locale routing supports aliases, RTL scripts and single-language projects", () => {
  const single = createLocales(false);
  assert.equal(single.href(single.defaultLocale, "hello"), "/hello");
  const config = createLocales({
    defaultLocale: "zh-Hans-CN",
    locales: [{ id: "zh-Hans-CN", prefix: "zh", aliases: ["zh-cn"] }],
  });
  assert.equal(config.resolve("ZH-CN")?.prefix, "zh");
  assert.equal(direction("he-IL"), "rtl");
  assert.equal(direction("ar-SA"), "rtl");
  assert.equal(direction("zh-Hans-CN"), "ltr");
});

for (const name of ["www", "hub"]) {
  test(name, async () => {
    const path = `/${name}/v1/status`;
    const response = await app.request(path);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { app: name, ok: true });
    const spec = await (await app.request("/openapi.json")).json();
    assert.ok(spec.paths[path].get);
    assert.equal((await app.request(`/${name}/v2/status`)).status, 404);
  });
}
