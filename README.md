# gafieira.brussels

The Next.js site behind <https://gafieira.brussels>: a one-page promotional site
for Samba de Gafieira classes in Brussels, in French at `/` and English at
`/en/`.

The app is a **static export** (`output: "export"`) published to a Render static
site. There is no Node runtime, no middleware and no request-time work.

## Status

Scaffold. The shell, the design system, the content model and the media
pipeline land in separate build slices. The decisions this repository
implements are recorded on the migration map:

**https://github.com/igorissen/gafieira-brussels-website/issues/1**

## Commands

```sh
npm ci          # install dependencies
npm run dev     # local development
npm run build   # static export into out/
npm run lint    # ESLint
npm run typecheck
npm test        # Vitest, under TZ=UTC and TZ=America/New_York
npm run format  # Prettier, write
```

## Layout

| Path            | Contents                                                                                                                                                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `app/`          | App Router routes. `app/(fr)/` serves `/`, `app/(en)/en/` serves `/en/`; each route group has its own root layout so `<html lang>` is correct in the exported HTML.                                                                        |
| `components/`   | Shared React components.                                                                                                                                                                                                                   |
| `content/`      | Typed content and dictionaries.                                                                                                                                                                                                            |
| `lib/`          | Pure logic and build helpers.                                                                                                                                                                                                              |
| `media/`        | Media sources under `media/src/<class>/<kebab-slug>` (committed) and the generated, committed `media/manifest.json`. Variants are gitignored and emitted to `public/media/` by `scripts/media.mjs`, which runs on `prebuild` and `predev`. |
| `public/media/` | Generated media output, produced during the build.                                                                                                                                                                                         |
| `docs/`         | Runbooks and decision records (`docs/30_Decisions/`).                                                                                                                                                                                      |
| `scripts/`      | Repository scripts, including the cutover checks.                                                                                                                                                                                          |

## Deploy

`render.yaml` describes the Render static site. `docs/runbooks/render-cutover.md`
is the cutover runbook the human executes.
