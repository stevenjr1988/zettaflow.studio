import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { caddy, data, project, root, tools, validate } from "./project.mjs";

const options = Object.fromEntries(
  [...Object.keys(project), "pgsql", "caddy"].map((k) => [
    k,
    { type: "string" },
  ]),
);
const {
  values: { pgsql, caddy: binary, ...settings },
} = parseArgs({ options });
for (const key of ["portBase", "postgresMajor"])
  if (settings[key]) settings[key] = Number(settings[key]);
const next = validate({ ...project, ...settings });
if (
  existsSync(data) &&
  ["database", "prefix", "postgresMajor"].some((k) => next[k] !== project[k])
)
  throw Error(
    "Existing cluster detected. Keep its identity or initialize a new checkout.",
  );
mkdirSync(tools, { recursive: true });
if (pgsql)
  for (const part of ["bin", "share", "lib"]) {
    const dest = join(tools, "pgsql", part);
    if (!existsSync(dest)) cpSync(join(pgsql, part), dest, { recursive: true });
  }
if (binary && !existsSync(caddy))
  cpSync(binary, caddy, { force: false, errorOnExist: true });
if (Object.keys(settings).length)
  writeFileSync(
    join(root, "project.json"),
    `${JSON.stringify(next, null, 2)}\n`,
  );
if (!existsSync(caddy) || !existsSync(join(tools, "pgsql/bin/initdb.exe"))) {
  console.error(
    "Provide portable binaries with --pgsql <pgsql-directory> --caddy <caddy.exe> or place them in .tools/pgsql and the repository root.",
  );
  process.exitCode = 1;
} else {
  const result = spawnSync(process.execPath, [".zfs/dev.mjs", "db-init"], {
    cwd: root,
    stdio: "inherit",
  });
  process.exitCode = result.status ?? 1;
}
