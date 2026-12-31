# Track 14: three pieces and two follow-ups, all switched off

They go on the launch line's tip `ad2e1ba374aa` with trial 02 to 60 of `slice-patches/launch-trial-other-side/` (without 01, already on the line, and the pair 26 and 27): tree `49ded93b210f`. In this order, `git apply --index`.

| Patch | sha256 | Tree before | Tree after |
| --- | --- | --- | --- |
| `01-ONE-EXAMPLE-FOR-EVERYONE.patch` | `6eb687277e71e4a10761d5f766c7ce2e1fe106424bcdfb02feefd52cfea9a0d5` | `49ded93b210f` | `6e849c67fbe9` |
| `01b-LINES-GIVEN-IN-WORDS.patch` | `53155c73c516cb041f7d5c18dbf7d092d84287280d65cb32186aab05405ef402` | `6e849c67fbe9` | `135d7059f56c` |
| `01c-PROMPTS-INSIDE-A-QUESTION.patch` | `bde20251f905b61f367ca563ae1d20e34dc962c9363902efc54a754c571832b4` | `135d7059f56c` | `52720b9c1d95` |
| `02-OWNER-GATED-EXAMPLES-KEEP-CLEAR.patch` | `1e1ec9b9de8fd1a53ecfc02a4887eb6a82d42eee6319629cec21565e156efb86` | `52720b9c1d95` | `2d87e4b5602f` |
| `03-OWNER-GATED-PRACTICE-KEEPS-CLEAR.patch` | `b5ab88c67f0649136a693a555222869fca287cc875673b23676e674c8200a272` | `2d87e4b5602f` | `e21ca72d8a7e` |

**01**, switch `NOTES_FIXED_EXAMPLE`. What it is, the counts, the line the integrator would add, and the proposal to choose once and save: `docs/plans/2026-12-30-same-numbers-for-watch-it.md`, in the patch.

**01b**, the same switch: a line another question gives only in words (two points, a slope or an intercept, a row of x and a row of y, a story's amount and rate) now counts as stated. With it 67 questions become 95, not 96. A line given in any other way is still not seen. Put it on with 01, before any screen asks for these examples.

**01c**, the same switch: the same reading for a prompt inside a question (a source, a part). No example in the lesson files changes.

**02 and 03**, one switch, `EXAMPLES_KEEP_CLEAR`. **OWNER-GATED (WI6), NOT APPLIED.** On, a worked example (02), or a problem drawn by "Practice one like this" (03), is never one of the student's own questions. Where a lesson wrote the only example there is, that question then offers none. How many, in which lessons, and what is left open: with the owner. **Limit, accepted by the lanes lead:** with the switch on, on a machine slowed six times, the first example of a lesson takes 105 to 320 ms longer to come, once for each load of the page, and only where the page opens straight on a question whose example opens by itself. 02 needs 01, 01b and 01c under it, and 03 needs 02. Anything more: detail with the owner.

| Shared file | 02 | 03 |
| --- | --- | --- |
| `src/QuestionEngine.jsx` | one import, the `similarExample` memo | one import, one line before `practiceLikeThis` |
| `src/app/student/assignmentWorkspaceView.jsx` | one import, one block | nothing |
| `src/platform/supports/workedExample/PracticeLikeThis.jsx` | nothing | one import, the line that draws the problem |

**The switch ledger's records are right for 02 and 03 taken together**, in one step from the line or from 01. Counted from 02 alone, 03's records need writing again.

No server function, rule, index or stored record. **Withdrawn:** 01 as `e75443871e21` and `75c3fcdc6c22`, 02 as `896e1bfd6e5f` (their switches had no row in the switch table); 02 as `ce95df562566`, `bbe121256747`, `adb7a51f54cf`, `da8b71079e47`, `aabdaa16e564`, `bb83316bfe91` and `f90fbfb44e18`, 03 as `22069e2e46ad`, `d3620071b322`, `2bb2555ee06a`, `16ce62bae610`, `db21bd52fdd8`, `c35029dee346` and `39ebe78f5f65` (the auditors asked for changes).
