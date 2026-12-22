const path = require("node:path");
module.exports = {
  apps: ["api", "www", "hub"].map((name, index) => ({
    name: `zettaflow-${name}`,
    cwd: path.join(__dirname, "apps", name),
    script: index === 0 ? "dist/index.js" : "node_modules/next/dist/bin/next",
    args:
      index === 0
        ? []
        : ["start", "-H", "127.0.0.1", "-p", String(2999 + index)],
    env: { NODE_ENV: "production" },
  })),
};
