import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import {
  credentials,
  data,
  databaseUrl,
  devLog,
  pgBin,
  ports,
  project,
  tools,
} from "./project.mjs";

const { Client } = createRequire(
  new URL("../apps/api/package.json", import.meta.url),
)("pg");
const secret = join(tools, "database.json");
const version = join(data, "PG_VERSION");
function pg(tool, ...args) {
  return execFileSync(join(pgBin, `${tool}.exe`), args, {
    encoding: "utf8",
    windowsHide: true,
    stdio: ["ignore", tool === "pg_ctl" ? "ignore" : "pipe", "inherit"],
  });
}
export function verifyPostgres() {
  const major = String(project.postgresMajor);
  if (!pg("postgres", "--version").includes(`) ${major}.`))
    throw Error("Wrong PostgreSQL binary major version");
  if (existsSync(version) && readFileSync(version, "utf8").trim() !== major)
    throw Error("PostgreSQL data version mismatch");
}
export function running() {
  if (!existsSync(version)) return false;
  try {
    pg("pg_ctl", "status", "-D", data);
    return true;
  } catch (e) {
    if (e.status === 3) return false;
    throw e;
  }
}
export function stop() {
  if (running()) pg("pg_ctl", "-D", data, "-m", "fast", "-w", "stop");
}
export async function start(init = false) {
  verifyPostgres();
  if (!existsSync(version)) {
    if (!init) throw Error("Run pnpm db:init first");
    const password = () => randomBytes(32).toString("hex");
    if (!existsSync(secret))
      writeFileSync(
        secret,
        JSON.stringify({
          database: project.database,
          user: `${project.prefix}_app`,
          password: password(),
          admin: password(),
        }),
        { flag: "wx", mode: 0o600 },
      );
    const pw = join(tools, "init-password");
    writeFileSync(pw, `${credentials().admin}\n`, { flag: "wx", mode: 0o600 });
    try {
      pg(
        "initdb",
        "-D",
        data,
        "-U",
        "postgres",
        `--pwfile=${pw}`,
        "--auth=scram-sha-256",
        "--encoding=UTF8",
        "--locale=C",
      );
    } finally {
      const { unlinkSync } = await import("node:fs");
      unlinkSync(pw);
    }
  }
  const info = credentials();
  const active = running();
  if (!active)
    pg(
      "pg_ctl",
      "-D",
      data,
      "-l",
      devLog("postgres"),
      "-o",
      `-h 127.0.0.1 -p ${ports.db}`,
      "-w",
      "start",
    );
  try {
    if (init) {
      const admin = new Client({
        host: "127.0.0.1",
        port: ports.db,
        user: "postgres",
        password: info.admin,
        database: "postgres",
      });
      await admin.connect();
      try {
        const { user, database, password } = info;
        if (!/^[a-f0-9]{64}$/.test(password))
          throw Error("Invalid local credentials");
        if (
          !(
            await admin.query("select 1 from pg_roles where rolname=$1", [user])
          ).rowCount
        )
          await admin.query(
            `CREATE ROLE "${user}" LOGIN PASSWORD '${password}' NOSUPERUSER NOCREATEDB NOCREATEROLE`,
          );
        if (
          !(
            await admin.query("select 1 from pg_database where datname=$1", [
              database,
            ])
          ).rowCount
        )
          await admin.query(`CREATE DATABASE "${database}" OWNER "${user}"`);
      } finally {
        await admin.end();
      }
    }
    const client = new Client({ connectionString: databaseUrl() });
    await client.connect();
    try {
      await client.query("select 1");
      console.log("PostgreSQL ready on", ports.db);
    } finally {
      await client.end();
    }
  } finally {
    if (init && !active) stop();
  }
}
