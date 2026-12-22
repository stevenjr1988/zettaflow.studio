import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const paths = ["--", ".zfs/", "packages/zfs/", "examples/cms/"];
const git = (...args) => {
  return execFileSync("git", args, { maxBuffer: 32 * 1024 * 1024 });
};
const versionPattern = /^\d+\.\d+\.\d+$/;
const release = (version) => {
  if (!versionPattern.test(version)) {
    throw Error("Expected a version like 0.2.0");
  }
  const ref = `refs/tags/zfs-v${version}`;
  const commit = git("rev-parse", "--verify", `${ref}^{commit}`)
    .toString()
    .trim();
  if (git("show", `${commit}:.zfs/version`).toString().trim() !== version) {
    throw Error("Tag and skeleton version disagree");
  }
  return commit;
};
const run = () => {
  const [action, target, ...extra] = process.argv.slice(2);
  if (!["check", "apply"].includes(action) || !target || extra.length) {
    throw Error("Supply one release version, e.g. 0.2.0");
  }
  if (git("rev-parse", "--show-prefix").toString().trim()) {
    throw Error("Run from repository root");
  }
  const current = readFileSync(".zfs/version", "utf8").trim();
  const base = release(current);
  const next = release(target);
  if (target.localeCompare(current, "en", { numeric: true }) <= 0) {
    throw Error("Select a newer release");
  }
  if (
    git("status", "--porcelain", "--untracked-files=all", ...paths).length ||
    git("diff", "--name-only", base, "HEAD", ...paths).length
  ) {
    throw Error(
      "Managed files differ from the installed release. Review local changes first.",
    );
  }
  const diff = [
    "--no-ext-diff",
    "--no-textconv",
    "--no-renames",
    "--src-prefix=a/",
    "--dst-prefix=b/",
    base,
    next,
    ...paths,
  ];
  console.log(git("diff", "--name-status", ...diff).toString());
  const patch = git("diff", "--binary", ...diff);
  const apply = (...args) => {
    return execFileSync("git", ["apply", "--whitespace=nowarn", ...args], {
      input: patch,
    });
  };
  apply("--check");
  if (action === "apply") {
    apply();
    console.log(
      "Updated managed files. Review the diff and release notes before installing dependencies and committing.",
    );
  }
};
await Promise.resolve()
  .then(run)
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
