import { spawn } from "node:child_process";
import { join } from "node:path";
import { running } from "./db.mjs";
import { databaseUrl, project, root } from "./project.mjs";

const args = process.argv.slice(2);
if (args.some((arg) => !["--verbose", "--help", "-h"].includes(arg)))
  throw Error(
    "Studio accepts --verbose or --help. Set portBase in project.json.",
  );
const help = args.includes("--help") || args.includes("-h");
if (!help && !running())
  throw Error("Start the local database with pnpm dev before opening Studio.");
const child = spawn(
  process.execPath,
  [
    "node_modules/drizzle-kit/bin.cjs",
    "studio",
    "--host",
    "127.0.0.1",
    "--port",
    String(project.portBase + 8),
    ...args,
  ],
  {
    cwd: join(root, "apps/api"),
    env: help ? process.env : { ...process.env, DATABASE_URL: databaseUrl() },
    stdio: "inherit",
  },
);
for (const signal of ["SIGINT", "SIGTERM", "SIGBREAK"])
  process.once(signal, () => child.kill());
child.once("exit", (code) => {
  process.exitCode = code ?? 0;
});
