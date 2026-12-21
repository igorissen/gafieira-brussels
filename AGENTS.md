## Agent skills

### Issue tracker

Issues live in this repo's GitHub Issues (igorissen/gafieira-brussels), driven via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Pull requests

Every modification for a feature ticket lands as a pull request: work on a branch off `main`, open the PR with `gh pr create`, and merge through the PR. Never commit feature-ticket work directly to `main`.

Merging is a human decision. Ask before merging any PR; only merge when the user explicitly says yes. If the user says no or doesn't answer, leave the PR open and wait — the user merges it themselves. After the user merges, clean up the worktree and branch as described below.

### Worktrees

Each new implementation starts in a fresh git worktree under `~/Developer/worktrees/<repo>/`, with its branch created in that worktree from an up-to-date `main` — not as a bare branch in the main checkout. Once the PR merges, remove the worktree and delete its branch.

### Triage labels

Five canonical roles as label strings: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout: `GLOSSARY.md` at the root plus `docs/adr/`. See `docs/agents/domain.md`.
