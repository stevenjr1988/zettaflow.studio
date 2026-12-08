# Zetta Flow Studio

The **zfs skeleton**, the starting point for new projects: a pnpm + Turborepo
monorepo with a Hono api (the product every client talks to), a Next.js www
client, PostgreSQL through Drizzle, shared Zod contracts and a one-command
Windows dev stack.

- Setup, `project.json` and skeleton updates: [`.zfs/README.md`](.zfs/README.md)
- Rules, architecture and names (also what Claude Code reads):
  [`.zfs/CLAUDE.md`](.zfs/CLAUDE.md)
- Quick start in a fresh clone: `pnpm zfs:init`, then `pnpm dev`

Made a project from this skeleton? `pnpm zfs:init` retitles this file;
replace the rest with your own.
