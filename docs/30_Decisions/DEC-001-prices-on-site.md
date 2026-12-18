---
id: DEC-001
type: decision
status: done
priority: high
owner: dance-teacher
created: 2026-12-18
updated: 2026-12-18
---

# DEC-001 — Prices are published on the site

## Change

Reversal of the archived repository's DEC-001 ("No price displayed anywhere; price inquiries go
through contact"). The live prototype publishes two hourly rates, and the new site ports the live
prototype, so the ban is dead. Numbering restarts in this repository — this DEC-001 is not the old
one.

## Decision

| #   | Decision                                                                                                                                   | Impact                                                                                                                          |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| 1   | The site publishes both hourly rates: **€10/h with a subscription**, **€12/h without**.                                                    | Visitors no longer need to ask for the price; the rates are public business facts.                                              |
| 2   | Rates are **structured data** (`content/pricing.ts`), never a string with markup. Labels and unit are copy; amounts and currency are data. | One edit point for a price change; the FR/EN sentences are composed by a component, so `<strong>` never lives in a translation. |
| 3   | Current amounts apply to **both venues**; there is no per-venue pricing.                                                                   | No pricing dimension on `Venue`; revisit only if the business introduces one.                                                   |

## Consequences

- Any price change is a one-line edit in `content/pricing.ts` plus a deploy. Nothing else references the numbers.
- The "contact us for prices" funnel is gone by design; contact stays for dates and questions.
- Formatting is locale-aware but fixed to whole euros: `10 €/h` (FR) / `€10/hour` (EN).
