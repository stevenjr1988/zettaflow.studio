import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

test("only managed files advance, even when upstream changes project files", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "zfs-update-"));
  t.after(() => {
    return rmSync(cwd, { recursive: true, force: true });
  });
  const git = (...args) => {
    return execFileSync(
      "git",
      [
        "-c",
        "user.name=Test",
        "-c",
        "user.email=test@example.invalid",
        ...args,
      ],
      { cwd },
    );
  };
  const write = (file, text) => {
    return writeFileSync(join(cwd, file), text);
  };
  const read = (file) => {
    return readFileSync(join(cwd, file), "utf8").trim();
  };
  const update = (action) => {
    return spawnSync(
      process.execPath,
      [
        fileURLToPath(new URL("./update.mjs", import.meta.url)),
        action,
        "0.2.0",
      ],
      { cwd, encoding: "utf8" },
    );
  };
  git("init", "-q");
  for (const dir of [
    ".zfs",
    "examples/cms",
    "packages/zfs",
    "packages/project",
    "apps",
  ]) {
    mkdirSync(join(cwd, dir), { recursive: true });
  }
  const protectedFiles = [
    "apps/page.ts",
    "packages/project/theme.css",
    "package.json",
  ];
  for (const version of ["0.1.0", "0.2.0"]) {
    write(".zfs/version", version);
    write("packages/zfs/button.ts", version);
    write("examples/cms/example.ts", version);
    for (const file of protectedFiles) {
      write(file, version);
    }
    git("add", ".");
    git("commit", "-qm", version);
    git("tag", `zfs-v${version}`);
  }
  git("checkout", "-q", "zfs-v0.1.0");
  for (const file of protectedFiles) {
    write(file, "custom");
  }
  write("packages/zfs/button.ts", "local");
  assert.match(update("apply").stderr, /Managed files differ/);
  git("restore", "packages/zfs/button.ts");
  const preview = update("check");
  assert.equal(preview.status, 0, preview.stderr);
  assert.equal(read(".zfs/version"), "0.1.0");
  const result = update("apply");
  assert.equal(result.status, 0, result.stderr);
  assert.equal(read(".zfs/version"), "0.2.0");
  assert.equal(read("packages/zfs/button.ts"), "0.2.0");
  assert.equal(read("examples/cms/example.ts"), "0.2.0");
  for (const file of protectedFiles) {
    assert.equal(read(file), "custom");
  }
});
