import { execFileSync, spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { running, start, stop, verifyPostgres } from "./db.mjs";
import {
  caddy,
  data,
  databaseUrl,
  devLog,
  ports,
  project,
  root,
  tools,
} from "./project.mjs";

process.chdir(root);
const [action, name, id] = process.argv.slice(2);
const services = ["api", "www", "hub", "caddy"];
const marker = join(tools, "session");
const active = () => {
  return existsSync(marker) ? readFileSync(marker, "utf8") : "";
};
const env = {
  ...process.env,
  ZFS_DOMAIN: project.devDomain,
  ZFS_API_PORT: String(ports.api),
  ZFS_WWW_PORT: String(ports.www),
  ZFS_HUB_PORT: String(ports.hub),
  ZFS_EXAMPLE_PORT: String(project.portBase + 4),
};
delete env.DATABASE_URL;
const available = (port) => {
  return new Promise((resolve) => {
    const server = createServer();
    server.on("error", () => {
      return resolve(false);
    });
    server.listen(port, "127.0.0.1", () => {
      return server.close(() => {
        return resolve(true);
      });
    });
  });
};
const validate = () => {
  verifyPostgres();
  execFileSync(caddy, ["validate", "--config", "Caddyfile"], {
    env,
    stdio: "pipe",
  });
  for (const app of ["www", "hub"]) {
    if (!existsSync(`apps/${app}/node_modules/next/dist/bin/next`)) {
      throw Error("Run pnpm install");
    }
  }
  if (!existsSync(join(data, "PG_VERSION"))) {
    throw Error("Run pnpm zfs:init");
  }
  databaseUrl();
};
const status = async () => {
  for (const [service, port] of Object.entries(ports)) {
    console.log(service, port, (await available(port)) ? "free" : "in use");
  }
  console.log("Local PostgreSQL:", running() ? "running" : "stopped");
};
const shutdown = async () => {
  if (active()) {
    unlinkSync(marker);
  }
  if (!existsSync(join(tools, "cms-example-session"))) {
    stop();
  }
  for (let i = 0; i < 40; i++) {
    if (
      (
        await Promise.all(
          services.map((s) => {
            return available(ports[s]);
          }),
        )
      ).every(Boolean)
    ) {
      break;
    }
    await delay(150);
  }
};
const service = async (n, session) => {
  if (
    (!services.includes(n) && n !== "postgres") ||
    !session ||
    active() !== session
  ) {
    throw Error("Inactive session");
  }
  if (n === "postgres") {
    console.log("PostgreSQL listening on", ports.db);
    const log = spawn(
      "powershell.exe",
      [
        "-NoProfile",
        "-Command",
        "Get-Content -LiteralPath $env:ZFS_POSTGRES_LOG -Tail 12 -Wait",
      ],
      {
        env: { ...env, ZFS_POSTGRES_LOG: devLog("postgres") },
        stdio: "inherit",
        windowsHide: true,
      },
    );
    const timer = setInterval(() => {
      if (active() !== session) {
        log.kill();
      }
    }, 300);
    log.once("exit", () => {
      return clearInterval(timer);
    });
    return;
  }
  const api = n === "api";
  const proxy = n === "caddy";
  const cwd = proxy ? root : join(root, "apps", n);
  const args = proxy
    ? ["run", "--config", "Caddyfile"]
    : api
      ? ["--import", "tsx", "--watch", "src/index.ts"]
      : [
          "node_modules/next/dist/bin/next",
          "dev",
          "-H",
          "127.0.0.1",
          "-p",
          String(ports[n]),
        ];
  const child = spawn(proxy ? caddy : process.execPath, args, {
    cwd,
    env: api ? { ...env, DATABASE_URL: databaseUrl() } : env,
    stdio: proxy ? ["inherit", "inherit", "pipe"] : "inherit",
    windowsHide: true,
  });
  if (proxy) {
    const { createWriteStream } = await import("node:fs");
    child.stderr.pipe(process.stderr);
    child.stderr.pipe(createWriteStream(devLog("caddy")));
  }
  const terminate = () => {
    if (child.exitCode === null && child.pid) {
      const result = spawnSync(
        "taskkill.exe",
        ["/pid", String(child.pid), "/t", "/f"],
        { stdio: "ignore", windowsHide: true },
      );
      if (result.status !== 0) {
        child.kill();
      }
    }
  };
  const timer = setInterval(() => {
    if (active() !== session) {
      terminate();
    }
  }, 300);
  process.once("SIGINT", terminate);
  child.once("exit", (code) => {
    clearInterval(timer);
    if (active() === session && code !== 0) {
      process.exitCode = 1;
    }
  });
};
const launch = async () => {
  validate();
  if (active()) {
    throw Error(
      "Session already exists. Use pnpm dev:status or pnpm dev:stop.",
    );
  }
  for (const port of Object.values(ports)) {
    if (port === ports.db && running()) {
      continue;
    }
    if (!(await available(port))) {
      throw Error(`Port in use: ${port}`);
    }
  }
  const session = randomUUID();
  writeFileSync(marker, session, { flag: "wx" });
  const launchSession = async () => {
    await start();
    console.log(
      `https://${project.devDomain}`,
      `https://hub.${project.devDomain}`,
      `https://api.${project.devDomain}/docs`,
    );
    if (action === "run") {
      process.once("SIGINT", () => {
        void shutdown();
      });
      for (const n of services) {
        await service(n, session);
      }
    } else {
      const windowName = `${project.prefix}-${session.slice(0, 8)}`;
      const panes = ["www", "hub", "api", "postgres", "caddy"];
      const splits = [];
      for (const [index, pane] of panes.entries()) {
        const title = `${windowName}:${pane}`;
        const remaining = panes.length - index;
        const command =
          index === 0
            ? ["new-tab"]
            : [
                "split-pane",
                "--vertical",
                "--size",
                (remaining / (remaining + 1)).toFixed(6),
              ];
        const args = [
          ...command,
          "--title",
          title,
          "--suppressApplicationTitle",
          "-d",
          root,
          process.execPath,
          ".zfs/dev.mjs",
          "service",
          pane,
          session,
        ];
        if (index === 0) {
          execFileSync("wt.exe", ["-w", windowName, ...args], {
            stdio: "inherit",
          });
          execFileSync(
            "powershell.exe",
            ["-NoProfile", "-File", ".zfs/resize.ps1", title],
            { stdio: "inherit", windowsHide: true },
          );
        } else {
          if (splits.length) {
            splits.push(";");
          }
          splits.push(...args);
        }
      }
      execFileSync("wt.exe", ["-w", windowName, ...splits], {
        stdio: "inherit",
      });
    }
  };
  await launchSession().catch(async (error) => {
    await shutdown();
    throw error;
  });
};
switch (action) {
  case "migrate":
    if (!existsSync(join(root, "apps/api/drizzle/meta/_journal.json"))) {
      console.log(
        "No project migrations yet. Generate one after defining tables.",
      );
      break;
    }
    if (!running()) {
      throw Error("Start the local stack before migrating");
    }
    execFileSync(
      process.execPath,
      ["node_modules/drizzle-kit/bin.cjs", "migrate"],
      {
        cwd: join(root, "apps/api"),
        env: { ...env, DATABASE_URL: databaseUrl() },
        stdio: "inherit",
      },
    );
    break;
  case "db-init":
    await start(true);
    break;
  case "doctor":
    validate();
    execFileSync("where.exe", ["wt.exe"]);
    console.log(
      "Portable PostgreSQL, Caddy configuration, Next.js and Windows Terminal found",
    );
    await status();
    break;
  case "status":
    await status();
    break;
  case "stop":
    await shutdown();
    break;
  case "restart":
    await shutdown();
    await launch();
    break;
  case "run":
  case "start":
    await launch();
    break;
  case "service":
    await service(name, id);
    break;
  default:
    throw Error("Unknown development command");
}
