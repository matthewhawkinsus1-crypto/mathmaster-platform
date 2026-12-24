# ROW-480: College and Career, the search box

Polish walk row 480. Waits for the owner's yes. No server change.

**For the owner:** in College and Career, the search box's examples fit on a phone and find something in every course. An ACT number finds only its own skills.

| | |
| --- | --- |
| Patch | `ROW-480-college-and-career-search.patch` |
| sha256 | `a542000a2e82b534ca32f6278d082dd5980a6390eb889ecc37e44336da4594b9` |
| Base | the landing tree with #934, #960, #962 and row 405: `312020a39693` |
| Resulting tree | `6c0a1e1b14d8ee11a28c8667ef276996821bc891` |
| On today's `main` (`5083a3cd6aac`) | applies, tree `db5082594d52` |
| Replaces | `920cfd332ab6`, which audit eleven took |

## New since the cut audit eleven took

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
- Full platform suite on `6c0a1e1b14d8`, in a clean copy: 22,700 tests, 22,698 pass, 0 fail, 2 skipped.
- Audit eleven: take on this cut. It tried all 141 ACT numbers in seven spellings and found no wrong match.

Pictures: `ROW-480-shots/walk-*.png`.

## Found on the way, already on `main`, not fixed here

1. **The Path Simulator's Question bench is empty for today's lessons.** It says "No classroom assignment exists yet" in a school that has lessons. It looks for a lesson's own `questions` list, and version 5 lessons keep theirs inside `sections`. So a teacher with only version 5 lessons cannot reach the search there.
2. **A match's card sticks out of its panel** on the right in College and Career: full width plus padding, with no `box-sizing`.
3. **The Path Simulator's own example words** are cut off on a phone.

## Not checked

A real server, a screen reader, the CI job on GitHub itself, starting practice from a match (the made-up school has no published exam practice).
