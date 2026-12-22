# CMS reference

This skeleton-managed example runs independently of www, Hub and the project API. It implements plain-text editing, per-language drafts and publishing, nested URLs, SEO and a sitemap. It has no production user authentication.

## Run on Windows

1. Complete the root installation and `pnpm zfs:init`. For HTTPS run the standard `pnpm dev` stack alongside this example.
2. From the root run `pnpm dev:cms`. This starts the portable cluster if needed, creates a separate database and role, applies this example's migrations and launches the API and Next.js.
3. Open [the public website](http://127.0.0.1:30014/) or [the editor](http://127.0.0.1:30014/dashboard/cms). With Caddy running you can use [the HTTPS editor](https://cms-example.zettaflow.studio.localhost/dashboard/cms). The example website uses portBase + 4. API docs are on [portBase + 3](http://127.0.0.1:30013/docs).
4. In a second PowerShell session copy the private example token using `(Get-Content .tools/cms-example-token -Raw).Trim() | Set-Clipboard` and paste it into the editor. Keep .tools private. The bearer token grants full access to the example editor.
5. Select New page, choose a translation and enter a unique slug such as about/team. Publish the slug home for the locale homepage. Save before switching languages. Saving a draft keeps the published revision visible. The dashboard path is reserved.
6. Run `pnpm test:cms` for a temporary publish and cleanup test. Run `pnpm dev:cms:stop` or press Ctrl+C to stop the example.

The database name ends in _cms_example. The generated database password stays in .tools/cms-example.json. No main app tables or credentials are used for content. The launcher uses the local cluster administrator only for provisioning. The example API receives its own role credentials. Do not deploy these development launchers.

## Adopt in a project

Copy only the pieces you need into project-owned locations. Use model/ as a template for project contracts, translations and content loading. Review the API tables and generate a migration against your project's actual schema. Mount public and private routes in the desired Hono namespace. Replace the demonstration token with project authorization before deployment.

In your Next app, use www/src/site.ts for server composition and copy the dashboard routes if desired. Use [[...slug]] when the CMS owns the homepage, replacing the sibling page.tsx and existing catch-all. Otherwise use [...slug] and keep your code-defined homepage. Align the proxy, metadata origin, localized header/footer and language selectors with your project. Keep all database access inside Hono.
