# Six patches on the launch line's list

**Base:** `6d31bab28`, then `slice-patches/launch-trial-other-side/` 01 to 32 in number order (folder at `b094128cc`): tree
`cf29e8ada9834de1cb3c6af48605004b13551ade`. Apply 1 to 6 in order.

| # | What a person notices | Box | The yes | Audit seven |
| --- | --- | --- | --- | --- |
| 1 | Full Assignment Audit refuses to put a question MathMaster cannot mark into a DOL or a Quiz, and names it | a | Q295 | TAKE |
| 2 | Nothing on any screen. The server gives a new version of a finished question only where the screen offers one | d | Q721 | TAKE |
| 3 | A live content upgrade refuses the same thing and names the question. Repair from Library already did on its screen; now the server does too | a | Q721 | TAKE |
| 4 | Nothing new on the screen: Teacher Review's question repair already runs Pre-Flight. The server now asks again | a | The integrator's word | TAKE |
| 5 | The server refuses a question called "secure" in a Test section, as Pre-Flight does there | a | Q262, with Q295 and Q721: the integrator's ruling | TAKE |
| 6 | Nothing. One joined ledger record, for the whole set | - | - | TAKE |

| Patch | sha256 | Tree after it |
| --- | --- | --- |
| 1-AUDIT-SERVER-MARKED-ONLY | `dfbf33ca18c185b23bf3d066ed5f648e96a0f5618592afca432bef7848a95867` | `73dda45e51da4e9117b2a21270106fa944ca4fdc` |
| 2-REPLACEMENT-ASKS-THE-SECTION | `a248ccd5f67d896f670af032ae8ae22572a0243327f29ec9ab86d156834e2ce6` | `50602f0eb4005b53637510e9678bd70993319316` |
| 3-LIVE-UPGRADE-SERVER-MARKED-ONLY | `e30d8efd612aa7d89b002a577c78d643131905a8e3f0e39db4c0340e6cec5aec` | `87375487ebf04648529bf9d85fcf39247be3619c` |
| 4-TEACHER-REPAIR-SERVER-MARKED-ONLY | `64f90a3f39d41e3d8ff528138a463f7ad716e000e6be00db88abfa443cdf12ef` | `1a7b3920910eb8320010639cf66ddb6e9bce834f` |
| 5-TEST-SECTIONS-AS-PRE-FLIGHT | `06b215a26da6d7fc566d1513f4a722c2dee67aabd4d91b4be2cc4794b9d7e0e4` | `8f03671d31afc86d2e2af631a26c28f982ba888c` |
| 6-LEDGER-JOINED-RECORD | `6479e0befe3545d1808b2112b1f35791837c675814e8abb5febfca9cb7dcb8ab` | `1030053a3fef0dfa6014670ca5bf9d3fe60c1147` |

Audit seven took all six at `81fbe0a9a`.
All need a Functions release. No rules, no indexes, nothing stored is changed. 3, 4 and 5 need 1; 4 needs 3. 6 goes only with
all of 1 to 5.

**On the longer list** (folder at `e72edf136`) the same six files apply with a clean ledger, right after its first step or at its end.
The nearby tests pass in both places; the full suites ran only on the base above.

| Applied after | Tree after 6 |
| --- | --- |
| 33b | `847d6c47b777c7e92840c4610e1607e038e53619` |
| 49 | `9097a46ebe04899ca15d876b32602528c48f4c22` |

## Test sections

Number 19 on the list makes Pre-Flight refuse these questions in a Test section too (Q262). These patches ask the same
shared rule, so with 19 on the line their refusals cover a Test section as well. The integrator ruled that the owner's yeses
cover it, 30 December 2026. Patch 5 closes the one difference left, so the server and Pre-Flight say the same thing there.

## What a teacher sees

The first two are the real server's answers, from the emulator, on the real screen, in an invented school.

| | |
| --- | --- |
| Content upgrade, refused at the preview: the newer content changes a question in place | ![The window says the preview failed, nothing was changed, and names Question 2](pictures/upgrade-refused-at-preview.png) |
| Content upgrade, refused at the save: the teacher chose the replacement | ![The window says the upgrade failed, nothing was changed, and names Question 2](pictures/upgrade-refused-at-save.png) |
| Repair from Library: the screen's own check refuses first, in the same sentence. The server's refusal is behind it, for a call that skips the screen | ![A notice says the assignment could not be repaired and names Question 1](pictures/repair-from-library-refused.png) |

## How 3 and 4 judge

- **Only the questions that change are judged.** An assignment that already holds such a question can still be upgraded or
  repaired elsewhere. If the change is to that question and MathMaster still cannot mark it, it is refused.
- **The upgrade's preview** refuses only when nothing the teacher chooses could help. Otherwise the save refuses
  "Retire + add corrected replacement", and accepts "Retire flawed question only".
- **Teacher Review's repair** is refused at its preview, and again before it writes. The screen passes two kinds that the
  server refuses: a question that could not be marked before and still cannot, and one the teacher had left out of a lesson
  with student work, because its correction is stored as a new question students would get.
- **One consequence:** in a DOL, Quiz or Test a teacher cannot fix only the wording of a question MathMaster cannot mark.
  The correction has to be one it can mark.
- **The number in the message** is the number of the question being replaced, the one the screen shows.
- The questions Repair from Library is normally used for are still restored, in a DOL too: MathMaster marks them.
- Nothing is written on a refusal: not the assignment, a student's record or a log entry.

## Checks, on the end tree of 1 to 6

| Check | Result |
| --- | --- |
| Signed-in callables, emulator | 193 of 193 |
| Callable isolation, emulator | 5 of 5 |
| The other emulator suites (`test:challenge-finish`) | 903 of 903 |
| Whole platform suite | 25,703 tests: 25,701 pass, 2 skipped, 0 fail |
| The screen checks (CI job `polish-screens`) | 28 of 28 |
| Switch ledger | 0 for each of 1 to 5 from the one before it, 0 for all six in one step, and from `9c9f13f81` with the whole list |
| Planted faults | Each of the five checks in 3 and 4, and the change in 5, removed in turn: its own test fails each time |
| First load, `first-load-bytes/measure.mjs`, on the cut before this one | 0 bytes for 1 to 3 on sign-in, student Home, teacher Home, and on the file Pre-Flight loads. 4 changes one server file only. 5 is in the part the build leaves out |
