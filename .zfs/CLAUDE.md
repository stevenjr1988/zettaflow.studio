# ZFS skeleton rules

These rules apply across the repository. Keep shared instructions here and project-specific instructions in the root CLAUDE.md.

## Code style

Apply all four rules to new and changed JavaScript, TypeScript, JSX and TSX. Existing exceptions are not examples to follow.

- Always use curly braces for control-flow bodies, including single-line branches and loops. Use block bodies for arrow functions and explicit returns when returning a value.
- Always terminate statements with semicolons where the language permits them.
- Use arrow functions only. This includes callbacks, React components, route handlers and helpers. Declare a named constant before a default export. Use a trailing comma in generic TSX arrows, as in `<T,>`.
- Never use `try/catch`. Handle a rejected promise at the operation with `.catch()`, or return a typed error value. Preserve cleanup and propagate unexpected failures. Prefer nonthrowing validation such as Zod `safeParse`.

```tsx
const Heading = ({ title }: { title: string }) => {
  if (!title) {
    return null;
  }
  return <h1>{title}</h1>;
};

export default Heading;
```

Use Biome for formatting, double quotes and import ordering. Run checks before finishing. Review the code against these rules even when Biome passes.

## Ownership and updates

- ZFS is the skeleton. Keep reusable code in `packages/zfs/` under the stable `@zfs/*` scope. The managed update paths are `.zfs/`, `packages/zfs/` and `examples/cms/`. Copy examples into project-owned paths before customizing them.
- Applications in `apps/`, project packages in `packages/project/`, and root files belong to the project after initialization. Skeleton updates must preserve these paths. Document any required manual migration.
- Keep app-specific code in the app. Move shared project code to `@project/*` when multiple apps need it. Put names, locales, domains and local port settings in `project.json`.
- Use tagged releases and the preview and update commands documented in README.md. Do not merge a skeleton branch over project-owned files to apply an update.

## Architecture

- Hono is the backend. Only `apps/api` accesses the project database. The isolated CMS example uses its own Hono API, PostgreSQL database, role and migrations under `examples/cms/api/`. Keep secrets, database connections, migrations and schema there. Register endpoints under `apps/api/src/routes/{www,hub}/v1/`. Keep the API stateless across requests.
- The website and Hub are independent Next.js clients. The Hub is not the CMS. Do not assume a particular project needs authentication, internationalization or a CMS.
- Browser requests use `/_api_/{app}/...`. Keep the Next.js folder named `%5Fapi%5F` so it stays routable. Restrict each proxy to its own namespace. Server components call Hono over loopback.
- The intended session design uses HttpOnly cookies on Next.js and opaque Bearer tokens at Hono. Keep cookies out of Hono and database credentials out of both clients. The temporary editor bearer token is not a production session system.
- Share Zod contracts and expose API operations through OpenAPI. Return stable error codes for clients to translate. Keep public response caching separate from private requests. Revalidate cached public data with ETags.
- Keep the default language at the root URL. Preserve the locale layout, header and footer on missing content. Verify HTTP 404 responses in production builds as well as development.

## Accessibility, design and internationalization

- Target WCAG 2.2 AA or better. Use semantic HTML, accessible names, visible focus, keyboard operation and React Aria. Test screen readers, reduced motion and 200% zoom.
- Design mobile first. Avoid horizontal scrolling at 320 CSS pixels. Provide targets of at least 24 by 24 CSS pixels and aim for 44 by 44. Support touch and keyboard without relying on hover.
- Import `@zfs/uswds/theme` after Tailwind and before project overrides. Use the shared USWDS tokens. Aim for at least 50 grades of separation for text and 40 for large text and UI, then verify actual contrast. Never edit generated palette files by hand.
- Keep project styling in `packages/project/ui`. Keep interface translations under `packages/project/i18n`. Use ICU messages, Intl formatters, logical spacing and correct HTML language and direction. Avoid concatenating sentences. Store timestamps in UTC and localize for display.
- For third-party assets copied into the repository, verify reuse terms, retain the full upstream LICENSE and a NOTICE with source, version and license, and match the package license. Record skeleton assets in `.zfs/THIRD-PARTY-NOTICES.md` and project assets in the root notices. Ordinary npm dependencies carry their own licenses.

## Tooling

Keep command output in the terminal by default. If you need to save diagnostics, use `.logs/runs/`. Development service logs belong in `.logs/dev/`. Keep the repository root free of log files.

Use the pinned pnpm release, workspace catalog, strict 1,440-minute minimum release age and committed lockfile. Keep build approvals explicit. Use Turbo, TypeScript and Biome. Keep local credentials and binaries out of Git.

Windows development uses portable PostgreSQL, standalone Caddy and Windows Terminal. Development offsets from portBase are API +0, website +1, Hub +2, example API +3, example website +4, Studio +8 and PostgreSQL +9. Production targets Node, PM2 and Nginx on Hetzner behind Cloudflare.

Run `pnpm check`, `pnpm typecheck`, `pnpm test` and `pnpm build` as appropriate. Use `pnpm.cmd` when PowerShell blocks script shims. See README.md for integration tests and deployment settings.
