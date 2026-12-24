# Skill cards that fit, and whole search examples

Patch: `EXAM-SKILL-CARDS-FIT.patch`, sha256 `10ac62698862e27bf162fc5d781f2817b97b9d536de80c68fb1a513300bdde2b`.
Base: after row 480 and the Question bench, `9c719b949727`. Result tree: `a198ffbee4dbc82688d4979565e8497ead6df820`.
Audit eleven: take, when the full suite is clean (on the cut before, `85d493a9`, same change).
It lands after both. Owner's yes: Q405, 24 December: it may merge when green, behind the Question bench. The next cut's ledger names it.

## What changes

- **A student, College and Career:** a skill card stuck out of its panel by 17 px, on a laptop and a phone. It now ends where the panel does.
- **A teacher, Path Simulator:** the exam skill search's examples needed 584 px and had 216 on a phone. They are now the student's two: "Try ASVAB MK or equations". Both find something.

## Checks

| Check | Result |
|---|---|
| The new checks on the unchanged code | fail: 17 px at both widths; 584 px in 216 px; the examples differ |
| `ccmrPlanHub.mjs`, laptop and phone | pass |
| `questionBenchJourneys.mjs`, laptop and phone, light and dark | 64 pass |
| Related tests | 273 pass, 0 fail |
| Ledger, lint | exit 0, exit 0 |
| First load, downloaded bytes: sign-in, student Home, teacher Home | +12, +2, +8; as written, 0 on all three |
| Full platform suite, with "Your school" on top, tree `eb78a4835a08` | 22,731 tests, 22,729 pass, 0 fail, 2 skipped. Not run on this patch's own tree. It is cut and run again on the final queue end |

## Not checked

A real server; a screen reader; the CI jobs on GitHub.

Pictures: `EXAM-SKILL-CARDS-shots/`.
