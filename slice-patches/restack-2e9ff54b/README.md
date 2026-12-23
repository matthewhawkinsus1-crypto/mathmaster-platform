**SUPERSEDED by `../restack-c9734b4b/`,** 23 December, 10:45 UTC: main moved to `c9734b4b6bbe`. `EDITED-CHECKS.md` here is still the list in force.

# The solver as a support, on main `2e9ff54b9927`: the twelve, and 5F on top

**FIRST LOAD: SWITCHED ON, THE TWELVE ADD 70 COMPRESSED BYTES TO STUDENT HOME, WHICH HAS VERY LITTLE ROOM.** The integrator counts 989 bytes left on main before the check fails; my build on `44403d0d` left 786. As these files ship, with the button's build switch off, they add 0. 5F's own bytes with the switch on were not measured.

**HOW THEY CAN LAND** (each form checked against the switch ledger, exit 0), always in the order of `ROWS.txt`:

| Form | Files |
| --- | --- |
| **Thirteen pull requests**, each on the one before | the thirteen |
| **Four pull requests**, each on the one before: 0, 1, 2, 3A, 3B, 4; then 1B; then 5A to 5E; then 5F | the thirteen |
| **One pull request** | the thirteen, then `ALTERNATIVE-ONE-PULL-REQUEST-LEDGER-RECORDS.patch` last |

The alternative patch changes five ledger records and nothing else. Use it only for the one-pull-request form. It is new here (it now covers 5F). Audit three CONFIRMED it.

**What is new against `restack-44403d0d/`:**
- **3A is cut again.** Main's replacement fix started a ledger record for `functions/shared/submissionIngestion.mjs`, which 3A also starts. Both sides' rows are kept; no line of 3A's code or tests differs.
- **5F is new,** by the lanes lead's order of 23 December, 05:44 UTC. Audit three: TAKE.
- **5B is cut again** (23 December, 09:45 UTC, after audit three): two of its test lines are stricter, its product code is byte for byte the same. Audit three CONFIRMED it. The trees from 5B on are new; every other file here is unchanged and still applies.
- The other ten files are the same bytes.

**Every existing check these cuts edit is listed in `EDITED-CHECKS.md`**, with what its previous copy does on the changed code.

**A CLASH TO EXPECT:** the integrator's fix that opens a question on its work changes one line of `src/app/student/assignmentWorkspaceView.jsx` beside 5D's one line there. Keep both. Whichever lands second is cut again.

## 5F: what it does

Files: `SolverSupportPanel.jsx`, `useSolverSupport.jsx`, their test, the browser check, the note and ledger. No new words. Nothing in it is in any built site while the button's switch is off.

1. **Enter in the solver never reaches the question's Submit.** In the equation box it Starts the solver. The browser check types an answer, presses Enter again and again in the solver, and reads that no try was spent; then it presses Submit and reads that one was.
2. **Closing the solver loses nothing.** The equation and the moves are kept per student, assignment, question and version while the page is open, through closing and through going to another question and back. Opened again, the equation is in its box; Start goes on from the last finished step, and a changed equation starts a new board. A reload starts afresh, and a move placed but not finished is not kept.
3. **What opens is on the screen:** the equation box, and the equation after Start, clear of the pinned card at 200% text too.
4. **After Start the keyboard's place is on the board.**

**One line of my own test is replaced, not dropped.** It banned the word `questionRecord` in the panel. The board needs that prop to go on from kept work, so the test now holds that the only thing ever handed is the panel's own equation, never the student's record.

Checks: `solverSupportButton.test.mjs` 12 of 12; the browser check exit 0 in the sealed rig, phone and laptop; 9 planted faults, 9 red (one was green until a check was added for it: opening kept work again must not mark the next attempt). Long suites on all thirteen (tree `e7396cf5bccd`, before 5B's two test lines changed; the tree is now `503a1bc44017`, and the 19 nearest test files pass there, 287 of 287, lint 0, on main `2e9ff54b`), 06:07 to 07:17 UTC, 23 December: lint, manifest, build, budget and first load exit 0; platform exit 0 (22,300 tests, 22,298 pass, 0 fail, 2 skipped); rules exit 0 (453); boundaries exit 0 (104); isolation exit 0 (5); finish exit 0 (707). Not run on this main: the letter-alone pair, and the ALTERNATIVE records patch on top.

## For the owner's preview branch (`claude/preview-new-student-view`, tried at `adf44521d739`)

1. Apply all thirteen patches in order with `git apply --3way`. When the chain cut for `3c11bfce` was tried, eight went on cleanly; this one touches the same files. The joins in the other four:
   - **0**, `functions/shared/districtFeatureGate.mjs`: keep that branch's four-name `studentGoals` line, then add our `solverSupport: Object.freeze([])` line and its comment.
   - **5C**, `vite.config.js`: keep both import lines, and both switches' lines below.
   - **0, 4, 5C, 5D**, ledger records (`districtFeatureGate.mjs.json`, `LessonPreflightModal.jsx.json`, `QuestionEngine.jsx.json`, `assignmentWorkspaceView.jsx.json`): keep both sides' rows, with commas between them.
2. In `scripts/demo-school.mjs`, import from `../tests/browser/solverSupportPreview.mjs`: spread `SOLVER_SUPPORT_PREVIEW_DEFINE` into `previewSwitches`, and put `solverSupportPreviewSwitch()` first in `previewPlugins`. Both the dev and the built demo read those two.
3. Give a demo lesson `toolPolicy.solverSupport: true` and a question the rules admit. The one the check uses is in `tests/browser/solverSupportNewStudentView.mjs` (`EQUATION`, `STORY`).
4. Open it as a student (`as=student&studentView=new`). A teacher's preview never shows the button. Add `server=1`, or the made-up server stores no attempt and the "done with help" mark cannot be seen.

Only the patches were tried on that branch; steps 2 to 4 were not run there.

## The join with #918 (Honors builder off): whose line is whose

Only cuts 4 and 5B meet #918. Main's own lines are all kept as they are: the diff from main to the last tree, in the two product files, is only additions, and they are these.

| File, on the last tree | #918's lines (untouched) | Ours |
| --- | --- | --- |
| `src/services/assignmentAiService.js` | 17 to 22: its comment, `HONORS_AI_BUILDER_ON = false`, `HONORS_AI_BUILD_OFFERED` | 10 to 12, cut 4: `SOLVER_SUPPORT_OFFERED`; 13 to 15, cut 5B: `SOLVER_SUPPORT_STUDENT_OFFERED` |
| `src/components/teacher/LessonPreflightModal.jsx` | 45, the import; 1630 to 1634, the words where the button was; 1636, the button's condition | 87, the import; 1896, `<SolverSupportSetting …/>`, both cut 4 |
| ledger `assignmentAiService.js.json` | row `edafe713be71` | rows `f5d755640206` (cut 4), `7889bb76cefb` (cut 5B) |
| ledger `LessonPreflightModal.jsx.json` | rows `24c86f7f7c82`, `96b784186f02`, `9bb387d10ba2` | rows `247c3f757d6e`, `e535214ebab2` (cut 4) |

In the ledger records, two of #918's rows (`edafe713be71`, `9bb387d10ba2`) gain a comma at the end, because a row now follows them.

**The Honors build button stays off in Pre-Flight.** On the last tree #918's own test passes 6 of 6 (`honorsAiBuilderOff.test.mjs`), and so do the three other tests main changed since `06dfdc16`: 7 of 7, 7 of 7, 12 of 12.
