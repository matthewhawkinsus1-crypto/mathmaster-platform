# ROW-480: College and Career, the search box

Polish walk row 480. Waits for the owner's yes. No server change. It replaces `ROW-500-college-and-career-words.patch` (`58bdf663`): the "not part of ASVAB" sentence is out of it, and stays with the whole-bank checker lane's `EXAM-PRACTICE-COMES-LATER.patch`.

**For the owner:** in College and Career, the search box's examples now fit on a phone, and each one finds something.

| | |
| --- | --- |
| Patch | `ROW-480-college-and-career-search.patch` |
| sha256 | `920cfd332ab627f54a6cff62fc9c7191bc8cc5e0a21368abd4e09825cef9b979` |
| Base | `main` `5e709c6d28ac` |
| Resulting tree | `5541d4cca9f7e633a028ec656d9e4eb2467678fc` |
| Lands on | `main`, or after `EXAM-PRACTICE-COMES-LATER.patch` (`4735afb9`), with nothing to change |
| Changed | `CCMRHub.jsx` (one line), `assessmentStandardReferences.js` |

## What a student sees (Algebra I, October, a new plan)

| | main | with the patch |
| --- | --- | --- |
| Example words on a phone | cut off: 691 px of words in a 282 px box | "Try ASVAB MK or equations", whole |
| Search "ASVAB MK" | 0 matches | 29 matches |
| Search "ACT F 502" | 0 | 1 |
| Search "SAT nonlinear functions" | 0 | 11 |

A search of several words now finds a skill when every word is there, in any order. The teacher's Path Simulator uses the same search, so it finds more too. Pictures: `ROW-480-shots/` (taken with the earlier cut; this part is unchanged).

## Checks

- `tests/platform/ccmrSearchWords.test.mjs`: 2 pass; with main's code put back, 2 fail. Audit eleven took the earlier cut (`b7160608`) and asked for one more test, that a longer word may be the start of an entry. It is in, and fails when that rule is taken out. Nothing else changed.
- `tests/browser/ccmrPlanHub.mjs`, extended: no findings at 1366 and 390. On main's code it fails.
- Ledger exit 0, lint 0. On top of the checker lane's patch: 235 related tests pass, ledger exit 0.
- First load, compressed / written: student Home +3 / 0 bytes, teacher Home 0 / 0, sign-in -2 / 0.
- Full platform suite, on the earlier cut: 22,219 tests, 22,217 pass, 0 fail, 2 skipped (the two always skipped).
- Firestore reads added: none.

## Meets other patches

`ROW-212-PRACTICE-SPELLING`: the source applied cleanly to the earlier cut; two ledger records conflict.

## Not checked

- Seen in the College and Career page on its own with the real path engine, not by walking the whole app as a student.
- The teacher's Path Simulator was not opened. Dark mode, a real server, a screen reader.
- The browser driver is not in the CI workflow.
