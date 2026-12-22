import { execFileSync, spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";
import { running, start, stop } from "../../.zfs/db.mjs";
import { tools } from "../../.zfs/project.mjs";
import {
  apiPort,
  domain,
  localUrl,
  origin,
  provision,
  tokenFile,
  webPort,
} from "./api/local.mjs";

const marker = join(tools, "cms-example-session");
const children = [];
let ownsDb = false;
let closing = false;
const cleanup = () => {
  if (closing) {
    return;
  }
  closing = true;
  for (const child of children) {
    if (child.pid && child.exitCode === null) {
      if (process.platform === "win32") {
        spawnSync("taskkill.exe", ["/pid", String(child.pid), "/t", "/f"], {
          windowsHide: true,
          stdio: "ignore",
        });
      } else {
        child.kill();
      }
    }
  }
  if (
    existsSync(marker) &&
    readFileSync(marker, "utf8") === String(process.pid)
  ) {
    unlinkSync(marker);
  }
  if (ownsDb && !existsSync(join(tools, "session"))) {
    stop();
  }
};
const checkPort = (port) => {
  return new Promise((resolve, reject) => {
    const socket = createServer();
    socket.on("error", reject);
    socket.listen(port, "127.0.0.1", () => {
      socket.close(resolve);
    });
  });
};
const launch = (folder, args, env) => {
  const child = spawn(process.execPath, args, {
    cwd: join(import.meta.dirname, folder),
    env,
    windowsHide: true,
    stdio: "inherit",
  });
  children.push(child);
  child.once("exit", (code) => {
    if (!closing) {
      process.exitCode = code ?? 1;
      cleanup();
    }
  });
};
const run = async () => {
  await Promise.all([checkPort(apiPort), checkPort(webPort)]);
  const needsStart = !running();
  ownsDb = needsStart || existsSync(join(tools, "session"));
  if (needsStart) {
    await start();
  }
  await provision();
  const env = { ...process.env, ZFS_API_PORT: String(apiPort) };
  delete env.CMS_EDITOR_TOKEN;
  delete env.DATABASE_URL;
  const apiEnv = {
    ...env,
    DATABASE_URL: localUrl(),
    CMS_EDITOR_TOKEN: readFileSync(tokenFile, "utf8").trim(),
  };
  execFileSync(
    process.execPath,
    ["node_modules/drizzle-kit/bin.cjs", "migrate"],
    { cwd: join(import.meta.dirname, "api"), env: apiEnv, stdio: "inherit" },
  );
  writeFileSync(marker, String(process.pid));
  launch("api", ["--import", "tsx", "--watch", "src/index.ts"], apiEnv);
  launch(
    "www",
    [
      "node_modules/next/dist/bin/next",
      "dev",
      "-H",
      "127.0.0.1",
      "-p",
      String(webPort),
    ],
    { ...env, ZFS_DOMAIN: domain, CMS_ORIGIN: origin },
  );
  console.log(
    `CMS http://127.0.0.1:${webPort}/dashboard/cms (with Caddy: ${origin}/dashboard/cms)`,
  );
  console.log("Editor token file:", tokenFile);
  const watcher = setInterval(() => {
    if (!existsSync(marker)) {
      cleanup();
    }
  }, 300);
  watcher.unref();
};
if (process.argv[2] === "stop") {
  if (existsSync(marker)) {
    unlinkSync(marker);
  }
} else {
  process.once("SIGINT", cleanup);
  process.once("SIGTERM", cleanup);
  await run().catch((error) => {
    cleanup();
    throw error;
  });
}
