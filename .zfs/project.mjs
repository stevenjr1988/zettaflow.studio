import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
export const root = fileURLToPath(new URL("../", import.meta.url));
export const tools = join(root, ".tools");
export const devLog = (name) => {
  const dir = join(root, ".logs", "dev");
  mkdirSync(dir, { recursive: true });
  return join(dir, `${name}.log`);
};
export function validate(p) {
  if (
    typeof p.prefix !== "string" ||
    !/^[a-z][a-z0-9_]{0,30}$/.test(p.prefix) ||
    !/^([a-z0-9-]+\.)+localhost$/.test(p.devDomain) ||
    !/^([a-z0-9-]+\.)+[a-z]+$/.test(p.prodDomain) ||
    !p.title?.trim() ||
    !Number.isInteger(p.portBase) ||
    p.portBase < 1024 ||
    p.portBase > 65526 ||
    !Number.isInteger(p.postgresMajor) ||
    p.postgresMajor < 15 ||
    !p.database ||
    !/^([a-z][a-z0-9_]{0,45})$/.test(p.database) ||
    ["postgres", "template0", "template1"].includes(p.database)
  )
    throw Error(
      "Invalid project.json settings. Use a .localhost development domain, simple lowercase identifiers and a port base between 1024 and 65526.",
    );
  return p;
}
export const project = validate(
  JSON.parse(readFileSync(join(root, "project.json"), "utf8")),
);
const base = project.portBase;
export const ports = {
  api: base,
  www: base + 1,
  hub: base + 2,
  db: base + 9,
  caddy: 443,
};
export const pgBin = join(tools, "pgsql", "bin");
export const data = join(tools, "data");
export const caddy = join(root, "caddy.exe");
export function credentials() {
  const info = JSON.parse(readFileSync(join(tools, "database.json"), "utf8"));
  if (
    info.database !== project.database ||
    info.user !== `${project.prefix}_app`
  )
    throw Error(
      "Local database identity differs from project.json. Restore the original settings or provision a separate cluster.",
    );
  return info;
}
export function databaseUrl() {
  const { user, password, database } = credentials();
  return `postgresql://${user}:${password}@127.0.0.1:${ports.db}/${database}`;
}
