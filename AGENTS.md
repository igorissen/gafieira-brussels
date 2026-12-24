## Agent skills

### Issue tracker

Issues live in this repo's GitHub Issues (igorissen/gafieira-brussels), driven via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Pull requests

Every modification for a feature ticket lands as a pull request: work on a branch off `main`, open the PR with `gh pr create`, and merge through the PR. Never commit feature-ticket work directly to `main`.

Before pushing a branch, run `npm run format:check` locally — CI runs it on every PR and fails on any formatting drift (a hand-edited markdown table has broken the build before).

Every PR body opens with a Preview line, at the top ahead of the `## Summary` heading:

```
**Preview:** https://gafieira-brussels-pr-<pr-number>.onrender.com _(builds when the PR opens; may take a few minutes)_
```

That URL is the **PR preview** — the ephemeral Render instance built from the PR's branch. Pattern verified on PR #23 (2026-12-21): live ~3–4 minutes after the PR opens, sending `X-Robots-Tag: noindex`. Render posts no comment or check on the PR, so the URL is constructed from the pattern, never read from the PR. The number only exists after `gh pr create` returns: create the PR, then insert the line with `gh pr edit <number> --body …`.

Merging is a human decision. Ask before merging any PR; only merge when the user explicitly says yes. If the user says no or doesn't answer, leave the PR open and wait — the user merges it themselves. After the user merges, clean up the worktree and branch as described below.

### Worktrees

Each new implementation starts in a fresh git worktree under `~/Developer/worktrees/<repo>/`, with its branch created in that worktree from an up-to-date `main` — not as a bare branch in the main checkout. Once the PR merges, remove the worktree and delete its branch.

### Triage labels

Five canonical roles as label strings: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout: `GLOSSARY.md` at the root plus `docs/adr/`. See `docs/agents/domain.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
