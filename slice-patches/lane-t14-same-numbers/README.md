# Track 14: three pieces, all switched off

They go on the launch line's tip `ad2e1ba374aa` with trial 02 to 60 of `slice-patches/launch-trial-other-side/` (without 01, already on the line, and the pair 26 and 27): tree `49ded93b210f`. In this order, `git apply --index`.

| Patch | sha256 | Tree before | Tree after |
| --- | --- | --- | --- |
| `01-ONE-EXAMPLE-FOR-EVERYONE.patch` | `6eb687277e71e4a10761d5f766c7ce2e1fe106424bcdfb02feefd52cfea9a0d5` | `49ded93b210f` | `6e849c67fbe9` |
| `02-OWNER-GATED-EXAMPLES-KEEP-CLEAR.patch` | `bbe1212567471808e6fa34d82c7781a6fa33f5f2ef693654d27fbbba02205c4b` | `6e849c67fbe9` | `2b3c363ee373` |
| `03-OWNER-GATED-PRACTICE-KEEPS-CLEAR.patch` | `d3620071b322a8f38431010a4105682484f667297fa39f3637a006216247ac98` | `2b3c363ee373` | `25173727142a` |

**01**, switch `NOTES_FIXED_EXAMPLE`. What it is, the counts, the line the integrator would add, and the proposal to choose once and save: `docs/plans/2026-12-30-same-numbers-for-watch-it.md`, in the patch.

**02 and 03**, one switch, `EXAMPLES_KEEP_CLEAR`. **OWNER-GATED (WI6), NOT APPLIED.** On, a worked example (02), or a problem drawn by "Practice one like this" (03), is never one of the student's own questions. Where a lesson wrote the only example there is, that question then offers none. 02 needs 01 under it, and 03 needs 02. Anything more: detail with the owner.

| Shared file | 02 | 03 |
| --- | --- | --- |
| `src/QuestionEngine.jsx` | one import, the `similarExample` memo | one import, one line before `practiceLikeThis` |
| `src/app/student/assignmentWorkspaceView.jsx` | one import, one block | nothing |
| `src/platform/supports/workedExample/PracticeLikeThis.jsx` | nothing | one import, the line that draws the problem |

**The switch ledger's records are right for 02 and 03 taken together**, in one step from the line or from 01. Counted from 02 alone, 03's records need writing again.

No server function, rule, index or stored record. **Withdrawn:** 01 as `e75443871e21` and `75c3fcdc6c22`, 02 as `896e1bfd6e5f` (their switches had no row in the switch table); 02 as `ce95df562566` and 03 as `22069e2e46ad` (the auditor asked for changes).
