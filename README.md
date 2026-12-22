# ZettaFlow Studio

## Windows development

Use Node 26, pnpm 12.30.1 and Windows Terminal. Use pnpm.cmd in PowerShell. Run from the repository root. On a new checkout, edit project.json first or pass the desired settings as flags during initialization.

```powershell
pnpm.cmd install --frozen-lockfile
pnpm.cmd zfs:init --pgsql "C:\tools\pgsql" --caddy "C:\tools\caddy.exe"
pnpm.cmd zfs:doctor
pnpm.cmd dev
```

Supply a portable PostgreSQL 19 folder containing bin, lib and share. If caddy.exe and .tools/pgsql are already in place, run pnpm.cmd zfs:init without flags. The initializer accepts --title, --prefix, --database, --devDomain, --prodDomain, --portBase and --postgresMajor. Set the database identity before first initialization. The production domain is metadata. Adapt deployment templates separately.

| Command          | Purpose                                                                                                                                           |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| pnpm dev         | Open five equal columns for website, hub, API, PostgreSQL logs and Caddy across the full screen width and half the working height                 |
| pnpm dev:run     | Run the same services in one console                                                                                                              |
| pnpm dev:status  | Check ports and local database status                                                                                                             |
| pnpm dev:stop    | Stop this checkout’s main services. PostgreSQL stays up if the CMS example is active.                                                             |
| pnpm dev:restart | Stop and relaunch the stack                                                                                                                       |
| pnpm db:init     | Initialize or verify the cluster and application role                                                                                             |
| pnpm db:studio   | Run in another terminal after pnpm dev. Follow the printed URL. Studio listens on 127.0.0.1 at portBase + 8 (30018 by default). Stop with Ctrl+C. |
| pnpm db:migrate  | Apply reviewed migrations to the running portable database                                                                                        |
| pnpm dev:apps    | Run just Turbo apps on ports 3000, 3001 and 3002                                                                                                  |

The dev.ps1 wrapper accepts start, run, stop, restart, status, doctor and db-init. Stop the session before changing settings, switching checkouts or closing the terminal. Port 443 is shared across projects, so run one Caddy stack at a time.

| Application | Local HTTPS                                 | Loopback port |
| ----------- | ------------------------------------------- | ------------- |
| API         | https://api.zettaflow.studio.localhost/docs | 30010         |
| Website     | https://zettaflow.studio.localhost          | 30011         |
| Hub         | https://hub.zettaflow.studio.localhost      | 30012         |
| PostgreSQL  | Local only                                  | 30019         |

Ports are portBase plus 0, 1, 2 and 9 respectively. Caddy uses its local CA and leaves OS trust unchanged. Browsers may show a warning until you trust the development root in .tools/caddy/pki/authorities/local/root.crt. Keep .tools private. It contains CA keys, database credentials and the cluster. Only the API receives the generated database URL among the three apps.

Each page checks Hono during server rendering. Check connection repeats the request in the browser through /_api_/{app}/v1/status. Both apps use src/app/%5Fapi%5F/[...path]/route.ts. Each handler forwards its own namespace to Hono, including bearer authorization, without browser cookies. Legacy /api/{app} requests rewrite to the same handler. Keep authorization checks in Hono.

## Ownership and skeleton releases

Only `.zfs/`, `packages/zfs/` and `examples/cms/` receive automatic file changes when you run an update. Keep application code in `apps/`, translations in `packages/project/i18n/` and style overrides in `packages/project/ui/theme.css`. Root configuration, dependency catalogs, lockfiles and deployment files belong to the project. Shared libraries can still change runtime behavior, so test every upgrade.

For each skeleton release, set `.zfs/version` to a numeric version, commit the release and tag that commit with the matching name (for example, `zfs-v0.1.0`). Start projects from a tagged snapshot. Keep managed files unchanged. Use a trusted Git remote named `skeleton` for the public repository and fetch both release tags before updating.

Example upgrade once both releases exist

```sh
git fetch skeleton tag zfs-v0.1.0 tag zfs-v0.2.0
pnpm zfs:check 0.2.0
pnpm zfs:update 0.2.0
git status --short
git diff
```

The preview lists managed changes. The updater rejects managed edits, including committed differences from the installed tag. It applies a Git patch without staging or committing. Start on a clean branch, review new files too, and follow release notes for any manual changes to project code or dependency pins. Run `pnpm install` and the checks below before committing. Revert the upgrade commit to roll back.

## Development

Run `pnpm check`, `pnpm typecheck`, `pnpm test` and `pnpm build`. Shared TypeScript options live in packages/zfs/tsconfig.base.json. Pin stable versions in the pnpm catalog and keep the 1440-minute release age when updating.

Add endpoints under apps/api/src/routes/{www,hub}/v1/{resource} and mount them in app.ts. Keep custom Zod schemas in packages/project/contracts or the owning app. Keep database imports and secrets inside apps/api. The status checks need no database.

Define tables in apps/api/src/db/schema.ts. Copy apps/api/.env.example to apps/api/.env and set DATABASE_URL for Drizzle Kit. Run `pnpm --filter @zettaflow/api db:generate`, review the SQL and run `pnpm --filter @zettaflow/api db:migrate` against the intended database. Supply DATABASE_URL only to the API process at runtime.

## Hetzner deployment template

Install and build on the target Linux host. With PM2 installed, run `pm2 start ecosystem.config.cjs` from the repository root. Adapt deploy/nginx.conf for your origin certificate and hostnames, test with `nginx -t` and reload Nginx. Use proxied Cloudflare DNS with Full (strict) TLS and HTTPS redirects. Restrict origin web access to Cloudflare. Keep PostgreSQL private. The API hostname exposes both namespaces and docs. Add authentication and appropriate access controls before serving private data.

## Localized project sites

Both apps serve the configured default language directly at /. Explicit language prefixes also work. Set i18n to false in project.json for one unprefixed English catalog. Restart after changing routing. Edit interface strings in packages/project/i18n/locales/{locale} in common.json, www/system.json and hub/system.json. Add code-defined routes under src/app/(site)/[locale]. The catch-all renders localized 404s inside the header and footer.

## Optional CMS reference

Use `pnpm dev:cms` after local PostgreSQL initialization. The [CMS example](examples/cms/README.md) includes a public site, /dashboard/cms editor, API and separate database. Normal development and deployment start only the project applications. Root build and checks include the reference workspaces. Use `pnpm dev:cms:stop` to stop the example.

Upgrading an existing checkout leaves the previous CMS tables and migration history in the original project database. No content is automatically copied. Back up any prior data before planning a transfer. The main API starts with a blank schema for new projects.
