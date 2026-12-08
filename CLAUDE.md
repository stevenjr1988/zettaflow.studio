# CLAUDE.md

@.zfs/CLAUDE.md

## This project

Skeleton rules and architecture are in `.zfs/CLAUDE.md`. Project notes go
below the generated block.

<!-- zfs:project - written by `pnpm zfs:init` from project.json; don't edit by hand -->
- **Project:** Zetta Flow Studio (prefix `zfs`)
- **Ports:** api 30000, www 30001, Drizzle Studio 30008, Postgres 30009 (`portBase` 30000).
- **Database:** `zettaflowstudio` (role `zettaflowstudio`). Session cookie: `zfs_session`.
- **Dev domains:** `zettaflow.studio.localhost` / `api.zettaflow.studio.localhost`.
- **Prod domains:** `zettaflow.studio` / `api.zettaflow.studio`.
<!-- /zfs:project -->
