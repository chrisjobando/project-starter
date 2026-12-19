# Obando UI starter

A SvelteKit application template with TypeScript, a responsive shell and an example route. No service credentials or private package registry are needed.

## Run locally

Use Node.js 24 and pnpm 10.33.1. Extract the whole folder, including hidden configuration files, `pnpm-lock.yaml` and `vendor/obando-ui-0.2.0.tgz`. Run from this directory:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL printed by Vite. The UI package is local; installing the other dependencies requires registry access unless already cached.

Try **Actions → New entry** to set a category, write a multiline summary, and mark a favorite. **Show favorites only** filters the list immediately. Entries are demo data held in memory, not sent to a server.

## Make it yours

See [Copilot instructions](.github/copilot-instructions.md) for project conventions, Obando UI usage and verification steps.

- Replace `src/routes/+page.svelte` and update the header in `src/routes/+layout.svelte`. The layout already supplies a centered `<main>`.
- Replace the demo journeys in `e2e/starter.spec.ts` with your own. Keep `e2e/shell.spec.ts` for theme persistence, reduced motion and parallax. After rebuilding, run `pnpm test:e2e shell.spec.ts` to check just the shared layout.
- Keep shared UI styles imported once in the layout. Put app-wide defaults in `src/app.css` and page styles in the route. No CSS framework or extra reset is required.
- System follows the OS. Light and Dark set `data-theme` on `<html>` and persist under `obando-theme`. `src/app.html` restores that preference before paint. If storage is blocked, selection still works until reload.
- To upgrade the UI, add the new versioned tarball under `vendor/`, update its `file:` reference in `package.json`, then run `pnpm install` and retain the updated lockfile.
- `adapter-auto` is the starting point. Select an explicit SvelteKit adapter when you choose a deployment target.

## Verify changes

```sh
pnpm check
pnpm lint
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

`pnpm lint` checks ESLint and Prettier; `pnpm format` writes formatting changes. Vitest runs `src/**/*.test.ts`. Playwright runs `e2e/` against the latest build at `http://127.0.0.1:4173`, so rebuild after edits and leave the port free. Instead of installing Chromium, you can use an installed Edge browser by setting `$env:PLAYWRIGHT_CHANNEL = 'msedge'` in PowerShell before `pnpm test:e2e`.

The optional `.github/workflows/ci.yml` runs the same checks when this folder is used as a project root.
