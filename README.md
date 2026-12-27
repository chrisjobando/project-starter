# Obando UI starter

A SvelteKit 3 template with Svelte 5, TypeScript and [Obando UI](https://ui.chrisobando.dev/). The example pairs a searchable list with responsive navigation, a details pane, a keyboard-accessible dialog and a theme switcher.

![Component playground in light mode with search, category and favorite filters, and the selected Color and contrast entry beside the list](docs/playground.png)

## Start a project

1. On GitHub, choose **Use this template → Create a new repository**. Clone your new repository and open its root directory. To try the example without a GitHub account, choose **Code → Download ZIP** and extract the whole folder.
2. Use **Node.js 24** and **pnpm 10.33.1**. Keep the hidden configuration files, `pnpm-lock.yaml` and [`vendor/obando-ui-0.4.0.tgz`](vendor/obando-ui-0.4.0.tgz) together. The UI package and fonts are included. The other dependencies come from the public npm registry. No tokens, environment file or second checkout are needed.
3. Install the locked dependencies and start the development server:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite. You should see **Component playground**.

## Try the playground

Switch between **Playground** and **Quick start** using the header on wide screens or the bottom navigation on phones. Open a Quick start section, then go back to Playground. Switching views preserves your search, filters and entries.

Choose **Actions → New entry**, give it a unique name, pick a category, write a summary and check **Mark as favorite**. Select **Create entry**, then turn on **Show favorites only**. Your entry stays selected. Narrow the window to move details below the list, then use **View details** to open them in a drawer.

To try recovery, start another entry and check **Simulate a failed first attempt**. Select **Create entry**. While the save is pending, you can't submit it twice. After a second, the dialog shows an error and keeps your input. Choose **Retry** to add the entry once. To interrupt either pending step, press **Escape** or choose **Close**, then reopen **Actions → New entry** to resume your draft. Leave the option unchecked for immediate creation.

Reload to restore the example entries. The app keeps edits in memory and never sends them to a server. **Theme** follows the system by default. Light and Dark persist across reloads when browser storage is available.

## Make it yours

- Rename the app in `package.json`. Replace the example and page metadata in `src/routes/+page.svelte` and update the header in `src/routes/+layout.svelte`. The layout already supplies a centered `<main>`.
- Replace the demo journeys in `e2e/starter.spec.ts` with your own. Keep `e2e/shell.spec.ts` for theme persistence, reduced motion and parallax. After rebuilding, run `pnpm test:e2e shell.spec.ts` to check just the shared layout.
- Keep `style.css` and `refined.css` imported once, in that order, before `src/app.css`. The `ob-refined` wrapper enables Momentum, and `use:refinedHybrid` adds pointer feedback. Reduced motion keeps the controls usable without travel. The starter retains the existing dot background; don't add a second parallax effect. See the [component guide](https://ui.chrisobando.dev/) for examples.
- Keep the `obando-theme` key in `src/app.html` and `src/lib/theme.ts` in sync so the selected theme is restored before paint.
- `adapter-auto` is the starting point. Select an explicit SvelteKit adapter when you choose a deployment target.

## Optional CodeGraph indexing

Consider a local CodeGraph index when your project grows and tracing callers, dependencies or relationships across files becomes useful. It complements direct source searches; it is not a starter dependency or a requirement for installation, builds or CI. Projects created from this template create their own local index from their current checkout. Never ship a prebuilt index database in the template or commit a generated index to your project.

Before indexing, check the installed indexer's supported-language coverage, including whether it understands the Svelte components and TypeScript relationships you need. Exclude credentials, private data, dependency directories, vendored packages and generated output. Refresh the index after substantial source changes or branch changes, and compare representative results with the current source before relying on them. Missing relationships may indicate unsupported syntax or incomplete coverage, not unused code; use direct source inspection when the index is stale or incomplete.

Follow the [engineering-standards AI context and skills policy](https://github.com/chrisjobando/engineering-standards#ai-context-and-skills) and the reusable `codegraph-index` skill in [copilot-skills](https://github.com/chrisjobando/copilot-skills) for the indexing workflow. Check commands against the installed CLI's help rather than assuming they match another version.

## Contribute

To contribute to the starter, fork it rather than creating a project from the template. Create a branch from `main` in your fork and follow the install steps above. See the [project conventions](.github/copilot-instructions.md) for component usage. For a bug report, include a minimal reproduction and leave out credentials and personal data.

Install Chromium once, then run the same checks as CI before opening a pull request:

```sh
pnpm exec playwright install chromium
pnpm verify
```

`pnpm verify` runs `pnpm check`, `pnpm lint` (ESLint and Prettier), `pnpm test` (Vitest, `src/**/*.test.ts`), `pnpm build` and `pnpm test:e2e` in order. `pnpm format` writes formatting changes separately. Playwright runs `e2e/` against the latest build at `http://127.0.0.1:4173`, so leave the port free. Instead of installing Chromium, you can use an installed Edge browser by setting `$env:PLAYWRIGHT_CHANNEL = 'msedge'` in PowerShell before `pnpm verify`.

Run focused checks first, then the full `pnpm verify` gate before handoff. Assert focus and activation immediately; measure final geometry after the relevant transition ends. Test motion with controlled intermediate samples and reduced motion, not fixed sleeps or blanket retries. For a browser failure, inspect the trace under `test-results/` with `pnpm exec playwright show-trace <path-to-trace.zip>`. Separate missing reference images, changed screenshots and behavior failures; review baseline changes rather than weakening checks. Report local results separately from platform-only evidence, and confirm required CI checks passed for the exact revision being merged or released.

Open a pull request against `main` describing the change and how you verified it. Include a screenshot for visual changes. [GitHub Actions](.github/workflows/ci.yml) runs the checks on pushes and pull requests without repository secrets.

For UI package updates, replace the versioned archive under `vendor/`, update its `file:` reference in `package.json`, run `pnpm install` and commit the updated lockfile with the archive. Refresh the license notices in `static/` from the new package.

## License

The starter's original code is [MIT licensed](LICENSE). The bundled Obando UI code has its own [MIT notice](static/OBANDO-UI-LICENSE.txt). IBM Plex Sans and Outfit are distributed under the [SIL Open Font License 1.1](static/FONT-LICENSES.txt). Keep these notices with the files you redistribute. SvelteKit copies `static/` into the built site.
