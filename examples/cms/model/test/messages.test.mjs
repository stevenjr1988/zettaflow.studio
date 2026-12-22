import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import config from "../../config.json" with { type: "json" };

const catalog = (id, file) => {
  return JSON.parse(
    readFileSync(
      new URL(`../locales/${id}/${file}.json`, import.meta.url),
      "utf8",
    ),
  );
};
for (const file of ["editor", "common", "system"]) {
  test(`all locales provide the example's ${file} messages`, () => {
    const keys = Object.keys(catalog(config.i18n.defaultLocale, file)).sort();
    for (const { id } of config.i18n.locales) {
      const values = catalog(id, file);
      assert.deepEqual(Object.keys(values).sort(), keys);
      for (const value of Object.values(values)) {
        assert.equal(typeof value, "string");
        assert(value.trim().length > 0);
      }
    }
  });
}
