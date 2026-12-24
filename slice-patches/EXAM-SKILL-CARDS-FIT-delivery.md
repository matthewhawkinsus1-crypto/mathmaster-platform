# Skill cards that fit, and whole search examples

Patch: `EXAM-SKILL-CARDS-FIT.patch`, sha256 `85d493a9b8ebe8702c96648ebfd3aa09e0a17ed4363c69e0f5841e3edf737045`.
Base: the landing tree with rows 405 and 480 and the Question bench patch, `3ed5a8686979`. Result tree: `78dcacdaf015`.
It lands after both. It needs the owner's own yes.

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
| Full platform suite | not run yet |

## Not checked

A real server; a screen reader; the CI jobs on GitHub.

Pictures: `EXAM-SKILL-CARDS-shots/`.
