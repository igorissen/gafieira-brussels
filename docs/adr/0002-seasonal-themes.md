# Seasonal themes are a second axis, dressed by a client animation library

The site gains date-windowed visual themes (Christmas, Dec 1–25; New Year,
Dec 31–Jan 2, a window that wraps the year boundary) next to the existing
discovery campaigns. Themes are deliberately **not** new campaign values:
campaigns swap copy and CTAs, themes restyle, and both can be active on the
same day (Dec 21–25), so they get their own `html[data-theme]` attribute,
windows and opt-out — a separate "hide decorations" control with its own
sessionStorage key (#30) — computed by the same inline pre-paint script.
Decorative effects (snowfall, fireworks) come from the `motion` library —
its mini entry's `useAnimate`, a WAAPI-driven animator (~4 KB gzip) —
rendered after hydration, departing from the CSS-only architecture the rest
of the site uses.

**Considered options:** overloading `data-season` with theme values —
dropped because a campaign and a theme must be able to co-exist on one day;
CSS-only effects — dropped because the maintainer wants richer motion than
keyframes give, accepting the JS weight; the full `motion/react` entry —
dropped because its re-export chain defeats tree-shaking and costs ~34 KB
gzip, blowing the route's fail line, where the mini entry's WAAPI animator
costs ~4 KB; build-time theming — impossible on a static export, which
cannot know the visitor's date.

**Consequences:** the inline script's raw-byte ceiling was raised from 2048
to 2560 (recorded in `scripts/check-budget.mjs` and `budgets.json`), and the
route JS grows by the motion features bundle; the JS warn line, already
tripped since #23, moves further — its re-baseline remains flagged for the
maintainer in `budgets.json`.
