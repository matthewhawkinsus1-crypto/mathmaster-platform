# ROW-480: College and Career, the search box

> **Cut again, 24 December, on main `df50a21a8`** with #955, #960 and #962 joined (`joins-df50a21a/`). Sha256 `423a90628d062bd31e22591b1356efbbc9b6a4a02d8bb248f891a388a8103c60`. Base tree `d3620397c7cd9104c3df8d5b8c265e310ebbbe4b`, result tree `475cbe368ab906f69a9f2e9f8cf3863d02181732`. Against the cut before, what differs is nothing but line numbers; every program and test line is the same. Trees and full-suite results named below are the earlier cut's; the full suite on this one is still to run.

Polish walk row 480. Owner's yes: Q347 (the change) and Q348 (its first-load bytes), 24 December. No server change.

**For the owner:** in College and Career, the search box's examples fit on a phone and find something in every course. An ACT number finds only its own skills.

| | |
| --- | --- |
| Patch | `ROW-480-college-and-career-search.patch` |
| sha256 | `423a90628d062bd31e22591b1356efbbc9b6a4a02d8bb248f891a388a8103c60` |
| Base | the queue's end, the standards text, then rows 236 and 233: `caf037a064145b7ad3d88cc23184b68850c32315` |
| Resulting tree | `f340908c7f6ee81855bd7beaf656ecffadec8925` |
| Replaces | `a542000a2e82`, which audit eleven took. Only the ledger's words differ: they now name Q347 and Q348 |

## New since the first cut audit eleven took (`920cfd332ab6`)

- **A wrong match, found by walking it.** In Algebra II, "ACT F 502" found a skill that has F 602 and AF 502, not F 502. The search took the F from one and the 502 from the other. An ACT number now has to match whole. On `main`, "F 502" alone also finds AF 502; that stops too.
- **The line under the box** said "(like F 502)". That number is in Algebra I only, so it now says "(like A 601)", which is in all five courses.
- **The browser check runs in CI**, in `student-runtime-browser-gates.yml`, job `pass3-student-screens-2`. A pull request that touches it, its page or `src/` runs it.

## What a person sees

Matches found, in the made-up school:

| Search | Algebra I student | Algebra II student | Path Simulator, Algebra I |
| --- | --- | --- | --- |
| ASVAB MK | 0, now 29 | 0, now 14 | 25, still 25 |
| SAT nonlinear functions | 0, now 11 | 0, now 26 | 1, now 11 |
| ACT F 502 | 0, now 1 | 0, still 0 (not in the course) | 1, still 1 |
| F 502 | 5, now 1 | 4, now 0 | 5, now 1 |
| ACT A 601 | 0, now 5 | 0, now 3 | 1, now 5 |

The student list stops at 40 matches and the simulator's at 25. The box now reads "Try ASVAB MK or equations", whole on a phone; the old words needed more than twice the room.

## Checks

- Walked from sign-in in the made-up school (the teacher harness on the landing tree, not the demo school's own page): Algebra I and Algebra II students, laptop and phone, light and dark. No sideways scroll. Read again on the final cut: no page error. The one console error is the harness's own: it has no stand-in for the call `resolveWeeklyPathGoalSnapshot`.
- Path Simulator, Question bench: laptop and phone, light and dark. Reached only after adding an older-format lesson (see below).
- `tests/browser/ccmrPlanHub.mjs`: no findings, four runs, about 12 seconds each.
- `tests/platform/ccmrSearchWords.test.mjs`: 3 pass; with `main`'s search all 3 fail; with only the new number rule taken out, the new test fails.
- Ledger 0, lint 0.
- First load on the landing tree, as downloaded: student Home +1 (2,084 left), teacher Home +12, sign-in -6. As written: 0.
- On this cut: ledger 0, lint 0, no findings in `ccmrPlanHub.mjs`. **Full platform suite on this cut, tree `f340908c7f6e`, in a clean copy: 22,716 tests, 22,714 pass, 0 fail, 2 skipped.** The integrator lands this together with the standards text and rows 236 and 233, so this run counts for all three.
- First load on this cut, as downloaded: student Home +23, teacher Home +12, sign-in -6; as written, 0 on all three. Q348 accepted 1 and 12, measured on the older base. The code is the same: the names of the built files changed, and names squeeze differently. The owner said yes to 23 and 12 (Q361, 24 December). The patch's own note names Q348 only; it was left alone so that the suite's tree stays the tree that lands.
- Full platform suite on the cut before, tree `6c0a1e1b14d8`, in a clean copy: 22,700 tests, 22,698 pass, 0 fail, 2 skipped.
- Audit eleven: take on the cut before. It tried all 141 ACT numbers in seven spellings and found no wrong match.

Pictures: `ROW-480-shots/walk-*.png`.

## Found on the way, already on `main`, not fixed here

1. **The Path Simulator's Question bench is empty for today's lessons.** It says "No classroom assignment exists yet" in a school that has lessons. It looks for a lesson's own `questions` list, and version 5 lessons keep theirs inside `sections`. So a teacher with only version 5 lessons cannot reach the search there.
2. **A match's card sticks out of its panel** on the right in College and Career: full width plus padding, with no `box-sizing`.
3. **The Path Simulator's own example words** are cut off on a phone.

## Not checked

A real server, a screen reader, the CI job on GitHub itself, starting practice from a match (the made-up school has no published exam practice).

## Full suite, 24 December 08:19 UTC

Clean on row 480's tree `475cbe368ab9`: 22,932 tests, 22,930 pass, 0 fail, 2 skipped. This is the one run for the standards' wording, rows 236/233 and row 480 together, on main `df50a21a8` with #955, #960 and #962 joined. It replaces any line above that says the run is still to come. **When #928, #954 and #988 land, main is another tree: these patches need cutting again and another run.**
