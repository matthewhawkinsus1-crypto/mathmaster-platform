# ROW-500 and 480: College and Career, the browser part

Polish walk rows 500 and 480. Waits for the owner's yes. No server change.

**For the owner:** in College and Career, the search box's examples now fit and find something, and a skill the class has not reached yet says "This comes later in your course" instead of "This skill is not part of ASVAB math practice".

| | |
| --- | --- |
| Patch | `ROW-500-college-and-career-words.patch` |
| sha256 | `58bdf663a10f102e474570167877e1a06a5eb0fc5d7706e9e34b637cc34aecbe` |
| Base | `main` `5e709c6d28ac` |
| Resulting tree | `ca86ab25e622a7b8143d7d5df5c25d02016917d9` |
| Changed | `CCMRHub.jsx` (one line), `assessmentPathways.js`, `assessmentStandardReferences.js` |

## What a student sees (Algebra I, October, a new plan)

| | main | with the patch |
| --- | --- | --- |
| Example words on a phone | cut off: 691 px of words in a 282 px box | "Try ASVAB MK or equations", whole |
| Search "ASVAB MK" | 0 matches | 29 matches |
| Search "ACT F 502" | 0 | 1 |
| Search "SAT nonlinear functions" | 0 | 11 |
| A skill that comes later | "This skill is not part of TSIA2 math practice." (107 rows) | "This comes later in your course. TSIA2 practice for it opens as your class gets closer." |

A search of several words now finds a skill when every word is there, in any order. The teacher's Path Simulator uses the same search, so it finds more too. Pictures: `ROW-500-shots/`.

## Not in this patch: the refused practice itself

"ASVAB practice is not available for this skill" on every skill was not reproduced again here. Its cause is in `functions/mathPathFunctions.js`, traced by the whole-bank checker lane, which has the lead's ruling for two patches. The code name "digitalSAT" is one line in the same file (2412) and belongs with those.

## Checks

- `tests/platform/ccmrSearchAndLaterSkills.test.mjs`: 3 pass; with main's code put back, 3 fail.
- `tests/browser/ccmrPlanHub.mjs`, extended: no findings at 1366 and 390. On main's code: 11 findings.
- Ledger exit 0, its test 14 of 14, lint 0.
- First load, compressed / written: student Home -21 / 0 bytes, teacher Home -31 / 0, sign-in -3 / 0.
- Full platform suite: see the lane's status page.
- Firestore reads added: none.

## Meets other patches

`ROW-212-PRACTICE-SPELLING`: the source applies cleanly; two ledger records conflict.

## Not checked, or not covered

- Seen in the College and Career page on its own with the real path engine, not by walking the whole app as a student.
- The teacher's Path Simulator was not opened. Dark mode, a real server, a screen reader.
- The browser driver is not in the CI workflow.

## Seen on main, not changed

- A result row is wider than its box and sticks out on the right.
- A row marked "Not available" still says "Not started · Start assessment practice".
