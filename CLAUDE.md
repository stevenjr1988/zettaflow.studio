# CLAUDE.md

@.zfs/CLAUDE.md

## This project

Skeleton rules and architecture are in `.zfs/CLAUDE.md`. Project notes go
below the generated block.

<!-- zfs:project - written by `pnpm zfs:init` from project.json; don't edit by hand -->
- **Project:** Zettaflow Studio (prefix `zfs`)
- **Ports:** api 30010, www 30011, Drizzle Studio 30018, Postgres 30019 (`portBase` 30010).
- **Database:** `zettaflowstudio` (role `zettaflowstudio`). Session cookie: `zfs_session`.
- **Dev domains:** `zettaflow.studio.localhost` / `api.zettaflow.studio.localhost`.
- **Prod domains:** `zettaflow.studio` / `api.zettaflow.studio`.
<!-- /zfs:project -->
