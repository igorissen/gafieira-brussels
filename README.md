# gafieira.brussels

The Next.js site behind <https://gafieira.brussels>: a one-page promotional site
for Samba de Gafieira classes in Brussels, in French at `/` and English at
`/en/`.

The app is a **static export** (`output: "export"`) published to a Render static
site. There is no Node runtime, no middleware and no request-time work.

## Status

Live at <https://gafieira.brussels>. All sections have landed and the export
passed a full parity pass against the previous site (see
[docs/parity-checklist.md](docs/parity-checklist.md)); the Render cutover is
done. Changes land on `main` by PR, and Render auto-deploys each merge.

## Commands

```sh
npm ci          # install dependencies
npm run dev     # local development
npm run build   # static export into out/
npm run lint    # ESLint
npm run typecheck
npm test        # Vitest, under TZ=UTC and TZ=America/New_York
npm run test:e2e # Playwright against the exported out/ (build first)
npm run format  # Prettier, write
```

## Layout

| Path            | Contents                                                                                                                                                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `app/`          | App Router routes. `app/(fr)/` serves `/`, `app/(en)/en/` serves `/en/`; each route group has its own root layout so `<html lang>` is correct in the exported HTML. `sitemap.ts`, `robots.ts` and the icons live at the root.              |
| `components/`   | Shared React components; the client islands (`SiteHeader`, `LocaleLink`, `RevealProvider`) take copy as props so no dictionary ships to the client.                                                                                        |
| `content/`      | Typed content and dictionaries.                                                                                                                                                                                                            |
| `lib/`          | Pure logic and build helpers.                                                                                                                                                                                                              |
| `media/`        | Media sources under `media/src/<class>/<kebab-slug>` (committed) and the generated, committed `media/manifest.json`. Variants are gitignored and emitted to `public/media/` by `scripts/media.mjs`, which runs on `prebuild` and `predev`. |
| `public/media/` | Generated media output, produced during the build.                                                                                                                                                                                         |
| `tests/`        | Playwright specs — the browser gate over the exported `out/`.                                                                                                                                                                              |
| `docs/`         | Runbooks and decision records (`docs/adr/`).                                                                                                                                                                                               |
| `scripts/`      | Repository scripts: the media pipeline, the budget gate (`check-budget.mjs` against `budgets.json`), the export server for Playwright, and the cutover checks.                                                                             |
| `.github/`      | The CI workflow: `checks` then `build-and-browser`.                                                                                                                                                                                        |

## Deploy

`render.yaml` describes the Render static site. `docs/runbooks/render-cutover.md`
is the cutover runbook the human executes. Response headers are managed in the
Render dashboard (a blueprint sync does not apply them); `render.yaml` carries
a reference copy — see the runbook's "Header management" section.
