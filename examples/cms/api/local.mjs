import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import pg from "pg";
import { credentials, ports, project, tools } from "../../../.zfs/project.mjs";

export const apiPort = project.portBase + 3;
export const webPort = project.portBase + 4;
export const domain = `cms-example.${project.devDomain}`;
export const origin = `https://${domain}`;
const db = `${project.database}_cms_example`;
const role = `${project.prefix}_cms_example`;
const file = join(tools, "cms-example.json");
export const tokenFile = join(tools, "cms-example-token");
const random = () => {
  return randomBytes(32).toString("hex");
};
export const localUrl = () => {
  const settings = JSON.parse(readFileSync(file, "utf8"));
  if (
    settings.db !== db ||
    settings.role !== role ||
    !/^[a-f0-9]{64}$/.test(settings.password)
  ) {
    throw Error(
      "Example database identity mismatch. Check project.json and .tools/cms-example.json.",
    );
  }
  return `postgresql://${role}:${settings.password}@127.0.0.1:${ports.db}/${db}`;
};
export const provision = async () => {
  const admin = new pg.Client({
    host: "127.0.0.1",
    port: ports.db,
    database: "postgres",
    user: "postgres",
    password: credentials().admin,
  });
  await admin.connect();
  const prepare = async () => {
    const existing = await admin.query(
      "select pg_get_userbyid(datdba) as owner from pg_database where datname=$1",
      [db],
    );
    const user = await admin.query("select 1 from pg_roles where rolname=$1", [
      role,
    ]);
    if (
      (!existsSync(file) && (existing.rowCount || user.rowCount)) ||
      (existing.rowCount && existing.rows[0].owner !== role)
    ) {
      throw Error("Example database or role belongs to another setup.");
    }
    if (!existsSync(file)) {
      writeFileSync(file, JSON.stringify({ db, role, password: random() }), {
        flag: "wx",
        mode: 0o600,
      });
    }
    const password = new URL(localUrl()).password;
    if (!user.rowCount) {
      await admin.query(
        `CREATE ROLE "${role}" LOGIN PASSWORD '${password}' NOSUPERUSER NOCREATEDB NOCREATEROLE`,
      );
    }
    if (!existing.rowCount) {
      await admin.query(`CREATE DATABASE "${db}" OWNER "${role}"`);
    }
    if (!existsSync(tokenFile)) {
      writeFileSync(tokenFile, random(), { flag: "wx", mode: 0o600 });
    }
  };
  await prepare().finally(() => {
    return admin.end();
  });
};
