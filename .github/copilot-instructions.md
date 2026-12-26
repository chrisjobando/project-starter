# Working in this project

Start from the requested outcome and acceptance criteria. Read the README, relevant decisions, package scripts, nearby code and tests. Use a matching project skill if available. State consequential assumptions instead of inventing requirements. These are defaults for new work, not a request to migrate existing code.

## Project structure

- Use Node 24, pnpm 10.33.1, strict TypeScript, SvelteKit 3, Svelte 5 and Vite 8. Follow existing Svelte runes and typed component props. Prefer `$derived` for values computed from state.
- Compose pages and actions in `src/routes`. The root `+layout.svelte` supplies the header and a centered `<main>`; don't nest another main in `+page.svelte`. When replacing the example, update the header, page metadata, README walkthrough and `e2e/starter.spec.ts` journeys together.
- Colocate feature logic and tests. Move proven shared code to `src/lib` and privileged code to `src/lib/server`. Keep per-user state out of server module globals. Validate input and authorize protected operations on the server. Keep credentials and personal data out of code, output, prompts and fixtures.
- Reuse dependencies first. Explain the need and cost of additions. Don't provision services, publish or deploy as a side effect of implementation.

## Obando UI

- Keep `@chrisjobando/obando-ui/style.css` imported once in the root layout before `src/app.css`. Use native CSS, global defaults in `src/app.css` and scoped styles in components. No additional reset or CSS framework is needed.
- Import components by name, e.g. `import { Button, Dialog, TextField } from '@chrisjobando/obando-ui/svelte';`. Check the installed package README and types for available props. Use `bind:value` on fields, `bind:checked` on checkboxes, `type="submit"` on submit buttons and `bind:open` on mounted dialogs. `SelectableRow` is a button; don't nest interactive controls inside it.
- The package comes from a versioned `file:` archive in `vendor/`, not a registry or sibling checkout. Keep the archive, `package.json` reference and `pnpm-lock.yaml` together. Don't edit installed files.
- Use `--ob-heading` (Outfit) and `--ob-body` (IBM Plex Sans). Pair `--ob-accent` (light lavender `#C6ADF7`, dark violet `#BCA3FF`) with `--ob-on-accent` for dark labels. System mode omits `data-theme` on `<html>`. Keep the pre-paint restore in `src/app.html` and `src/lib/theme.ts` in sync on `obando-theme`; blocked storage must not prevent a live theme change.
- Prefer `ob-stack` or `ob-cluster` for 12px gaps and `--ob-section` for 24px insets and section gaps. Preserve the package's 4% surface dither, neutral 1px outlines, purple 2px hover offset, 5px pressed inset and 3px selected inset with checkmark. Keep keyboard focus distinct from selection.
- Use semantic controls, accessible names and non-color state cues. Check keyboard access, contrast in both themes, long labels and narrow widths. When adopting a component, verify its imports and props against the installed package and exercise the interaction in the app.
- For list-detail views, place `ob-split` inside `ob-layout`. Use **container width**: offer a `Drawer` below 600px, stack details at 600–879px and show adjacent panes from 880px. Share one selection and don't open overlays on resize.

## Interaction principles

- Compare designs by what users can do better, such as correcting an error without retyping other fields. Separate that result from visual preference. Keep the primary action and its consequences visible; reveal secondary options as needed.
- Match feedback to the wait and the stakes. Acknowledge slow actions promptly, distinguish pending from done and show the outcome or a clear way to recover.
- Preserve relevant input, selection, scroll and focus through interruptions. Treat repeated submissions while pending as one operation. Don't let late responses overwrite newer work or steal focus.
- Update optimistically only when a change is safe to undo. Wait for server confirmation on consequential or contested actions. If the outcome is unknown, check the original operation's status rather than submitting again.
- Animate only to clarify user actions, not initial render or resize. Never delay input for motion. Use the package timings (100/140/160/220ms), keep cues available with reduced motion and show intermediate frames or a short recording when reviewing motion changes.

## Verification

- From a fresh copy run `pnpm install --frozen-lockfile`. Use `pnpm dev` for inspection. Verify scripts in `package.json` before running them.
- Test changed behavior and a meaningful edge case. Run focused checks first, then `pnpm verify` before handoff. It runs `pnpm check`, `pnpm lint`, `pnpm test`, `pnpm build` and `pnpm test:e2e` in order.
- For browser journeys, rebuild after edits and leave port 4173 free. Run `pnpm exec playwright install chromium` once or set `$env:PLAYWRIGHT_CHANNEL = 'msedge'` in PowerShell for installed Edge. `pnpm test:e2e` starts its own preview of the build.
- Keep `e2e/shell.spec.ts` independent of route content. Check theme persistence, reduced motion and parallax through the shared layout, not page headings, buttons or dialogs.
- Assert focus and activation immediately. Measure final geometry after the relevant transition finishes. Use controlled intermediate frames for motion and keep the failure trace instead of masking failures with sleeps or retries.
- Separate missing reference images, changed screenshots and behavior failures. Review baseline changes rather than weakening checks.
- Report local results separately from platform-only evidence. Confirm required CI checks passed for the exact revision being merged or released.
- Update relevant docs and record costly architectural trade-offs in a short decision record. Report what changed, checks run or skipped, remaining risks and UI evidence when applicable.
