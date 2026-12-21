# Parity checklist — verification slice (#26)

Section-by-section manual parity pass of the new static export against the live
prototype, per the build plan (#14): **content and behaviour parity plus
design-system conformance — not pixel parity**, checked in both locales at
375 / 768 / 1280, plus one keyboard pass.

- **Reference:** the live prototype at `https://gafieira.brussels/` (English via
  its client-side FR/EN toggle; the prototype has no `/en/` URL).
- **Candidate:** the `out/` export of `main` + this PR, served with compression
  (`scripts/serve-out.mjs`), the same artifact CI gates.
- **Date:** 2026-12-20. Both sites rendered the **regular** season (Brussels
  window), so seasonal slots were compared in their regular variant.
- **Method:** per-section text, links, image alts and titles extracted from both
  sites in both locales and diffed; full-page screenshots at 375 / 768 / 1280
  reviewed side by side per section; behaviour verified by the Playwright suite
  (nav anchors, locale toggle, venue switch, video play/pause incl. keyboard,
  calendar months per venue, contact hrefs, seasonal boundaries, opt-out) and
  the keyboard pass below.

## Section-by-section

Legend: ✅ parity · ➡️ intended deviation (decided on the map) · ⚠️ observation.

| Section                     | FR  | EN  | 375 | 768 | 1280 | Notes                                                                                                                                                                                                                                                                                                                   |
| --------------------------- | --- | --- | --- | --- | ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Header (wordmark, nav, CTA) | ✅  | ✅  | ✅  | ✅  | ✅   | Nav anchors, labels, scroll state match. Locale control differs — see D1.                                                                                                                                                                                                                                               |
| Hero (`#accueil`)           | ✅  | ✅  | ✅  | ✅  | ✅   | Title, sub, subhead, CTA, backdrop identical; opt-out slot present on both.                                                                                                                                                                                                                                             |
| Danse (`#danse`)            | ✅  | ✅  | ✅  | ✅  | ✅   | Eyebrow, h2, lead, 3 points, 2 photos, video island match. Eyebrow colour — see D3.                                                                                                                                                                                                                                     |
| Professeur (`#professeur`)  | ✅  | ✅  | ✅  | ✅  | ✅   | Portrait (4:5, offset border), name, bio match.                                                                                                                                                                                                                                                                         |
| Lieux (`#lieux`)            | ⚠️  | ⚠️  | ✅  | ✅  | ✅   | Cards, days, addresses, Maps links match. Note copy — see D2.                                                                                                                                                                                                                                                           |
| Dates (`#dates`)            | ✅  | ➡️  | ✅  | ✅  | ✅   | Venue switch, legend, month grids Sep 2026–Jun 2027, calendar download match. EN month/weekday names — see D4. Venue pills sit side-by-side at 375 on the new site (stacked on the old) — cosmetic, D6. Price line removed on the new site — rates are quoted on request, see docs/adr/0001-rates-quoted-on-request.md. |
| Contact (`#contact`)        | ✅  | ✅  | ✅  | ✅  | ✅   | Backdrop, h2, lead, 4 channel buttons with identical hrefs (WhatsApp, Signal, Telegram, mailto).                                                                                                                                                                                                                        |
| Footer                      | ✅  | ✅  | ✅  | ✅  | ✅   | Wordmark, copyright line, credit match.                                                                                                                                                                                                                                                                                 |
| Mobile menu (375)           | ✅  | ✅  | ✅  | —   | —    | Same dropdown structure, links, CTA; burger morphs to a cross on both. Locale control — D1.                                                                                                                                                                                                                             |

## Deviations and observations

- **D1 — Locale control (intended, routing #5).** The prototype toggles FR/EN
  with two buttons on one URL (persisted in `localStorage`); the new site is one
  real link to the other locale's URL (`/` ↔ `/en/`), per the App Router
  routing decision. The toggle keeps the hash (e2e).
- **D2 — Lieux note, regular-season copy (confirmed deviation, human decision
  2026-12-20).** Live (unchanged since Aug 2026): FR « Les cours reprennent
  après l'été. Écrivez-nous pour plus d'informations. » / EN "Classes resume
  after the summer. Write to us for more information." Port (content-model
  slice): FR « Les cours se donnent toute l'année. Écrivez-nous pour connaître
  les prochaines dates. » / EN "Classes run all year round. Write to us for the
  next dates." Summer strings are identical. **Kept the port's copy** — the live
  string reads as a summer message shown Sep–Jun. Human confirmed 2026-12-20.
- **D3 — Eyebrow accent darkened (this PR, axe gate).** The prototype's coral
  eyebrow (`--accent`, 2.53:1 on canvas) fails WCAG AA; the new `--color-accent-text`
  token (4.56:1 on canvas, 4.89:1 on surface) is used for the danse eyebrow and
  the 404 links. Decorative fills keep the brighter accents.
- **D4 — EN calendar localization (fixes a prototype bug).** The prototype's EN
  page renders French month and weekday names in the calendar; the new site
  localizes them (e2e-asserted per locale).
- **D5 — Brand aria-label localized (fixes a prototype bug).** The prototype's
  EN page keeps the French « Gafieira Brussels — accueil »; the new EN page says
  "Gafieira Brussels — home".
- **D6 — Venue pills at 375 (cosmetic).** Side-by-side on the new site, stacked
  on the prototype. Both operable; no behaviour change.
- **D7 — Media file names (intended, media pipeline #8).** Same five images with
  the same alts, renamed and resized per the locked manifest
  (`IMG_2932.JPG` → `floor-750.jpg`, `hero.jpeg` → `room-960.jpg`, etc.).
- **D8 — Head surface (intended, SEO #10).** The new site adds `hreflang`
  (fr-BE / en / x-default), trailing-slash canonicals, absolute OG image,
  sitemap, robots and JSON-LD; `<html lang>` is `fr-BE` / `en`. The prototype
  has none of these. Asserted by `scripts/cutover-check.sh`.
- **D9 — Mobile menu keyboard (observation, parity with prototype).** Neither
  site traps focus inside the open menu nor closes it on Escape (the prototype
  has no keyboard handlers at all). Tab order enters and leaves the menu
  cleanly; the menu is `display: none` when closed, so its links are not
  tabbable. Recorded, not changed — behaviour parity.

## Keyboard pass (new site, 2026-12-20)

- **Tab order (1280):** skip link → wordmark → 5 nav links → locale link →
  header CTA → hero CTA → video → video overlay button → 2 Maps links → 2 venue
  switch buttons → calendar download → contact channels. Logical, no traps, no
  dead stops.
- **Skip link:** first Tab, becomes visible (« Aller au contenu » → `#main`).
- **Focus visible:** 3px accent outline on every stop (`:focus-visible`),
  including the video element and the menu buttons.
- **Mobile menu (375):** burger reachable by keyboard, Enter opens
  (`aria-expanded` flips, `data-menu-open=true`), tab order runs the menu links
  then continues into the page (D9). Links close the menu on click.
- **Video:** focusable (`tabIndex 0`, native `controls`), play/pause operable by
  keyboard (e2e-asserted on both engines).
- **Locale link:** reachable in header and menu; activates with Enter and keeps
  the hash (e2e-asserted).

## Automated gate results (this PR, local + CI)

- `tsc --noEmit`, `eslint`, `prettier --check`: clean.
- Vitest: 132 tests, run under `TZ=UTC` and `TZ=America/New_York`: pass.
- Playwright (chromium 1280×800 + webkit iPhone 13, both locales): 140 passed,
  including the new axe scans (both routes × both engines, blocking on
  serious/critical): pass.
- Lighthouse CI (median of 3, both routes, blocking): performance **0.960**
  (floor 0.90), accessibility **1.000** (0.95), best-practices **1.000** (0.95),
  SEO **1.000** (0.95).
- Budget (`scripts/check-budget.mjs`): pass. JS per route 142,247 B gzip — the
  **warn line (139,010 B) remains tripped**, fail line 159,490 B not reached.
  Re-baselining stays flagged for the human (decision left open, per the PR).
- `scripts/cutover-check.sh <preview-url> --preview`: see the PR description /
  ticket #26 resolution for the run and its output.

## Sign-off

- Performed by: agent session (verification slice #26), 2026-12-20, on branch
  `feat/verification-parity`. Evidence: gate outputs above, extracted
  old/new content diffs, and side-by-side screenshots at 375 / 768 / 1280 in
  both locales (reviewed during the pass; not committed — no visual snapshots
  per #11).
- Human countersignature: pending — merge of this PR is the countersignature
  (runbook ownership: « Merge to `main` — human — review the PR »).
