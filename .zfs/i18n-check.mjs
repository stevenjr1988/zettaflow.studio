import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse, TYPE } from "@formatjs/icu-messageformat-parser";
import project from "../project.json" with { type: "json" };

const config = project.i18n || {
  defaultLocale: "en-US",
  locales: [{ id: "en-US" }],
};
function signatures(id) {
  const dir = join("packages/project/i18n/locales", id);
  const keys = new Map();
  for (const file of readdirSync(dir, { recursive: true }).filter((f) =>
    f.endsWith(".json"),
  )) {
    const messages = JSON.parse(readFileSync(join(dir, file), "utf8"));
    for (const [key, value] of Object.entries(messages)) {
      const name = `${file}#${key}`;
      if (typeof value !== "string" || !value.trim())
        throw Error(`${id} ${name} must be a nonempty message`);
      const vars = new Set();
      function visit(nodes) {
        for (const item of nodes) {
          if (item.type === TYPE.literal || item.type === TYPE.pound) continue;
          vars.add(`${item.value}:${item.type}`);
          if (item.children) visit(item.children);
          if (item.options)
            for (const [category, option] of Object.entries(item.options)) {
              if (
                item.type === TYPE.plural &&
                !category.startsWith("=") &&
                !new Intl.PluralRules(id, { type: item.pluralType })
                  .resolvedOptions()
                  .pluralCategories.includes(category)
              )
                throw Error(`${id} invalid plural category in ${name}`);
              visit(option.value);
            }
        }
      }
      try {
        visit(parse(value));
      } catch (error) {
        throw Error(`${id} ${name}`, { cause: error });
      }
      keys.set(name, [...vars].sort().join(","));
    }
  }
  return keys;
}
const base = signatures(config.defaultLocale);
for (const { id } of config.locales) {
  const keys = signatures(id);
  for (const key of new Set([...keys.keys(), ...base.keys()]))
    if (keys.get(key) !== base.get(key)) {
      console.error(id, key, "missing, extra or incompatible");
      process.exitCode = 1;
    }
}
console.log(
  "Checked",
  base.size,
  "messages across",
  config.locales.length,
  "locales",
);
