**Superseded** by `../restack-2e9ff54b/`: main moved, and 3A no longer applies.

# The solver as a support, on main `44403d0d1fe9`: all twelve

**FIRST LOAD: SWITCHED ON, THIS ADDS 70 COMPRESSED BYTES TO STUDENT HOME, WHICH HAS VERY LITTLE ROOM.** The integrator counts 989 bytes left on main before the check fails; my own build on `44403d0d` leaves 786. As these files ship, with the button's build switch off, they add 0. The 70 bytes (the same on teacher Home, 0 on sign-in) come only with that switch on, which today is the owner's preview.

**NEWER MAINS:** all twelve, the alternative records patch and both letter-alone patches also apply exactly as cut on `761c10b81bf7`, `3a13c5140e3c` and `e9327740ce0d`, every ledger exit 0. Last trees of the twelve: `78e8507a6e1f`, `4e6af1c35201` and `a1117dffb1d2`.

**THE LONG SUITES, on `44403d0d` with all twelve: every one exit 0,** 04:15 to 05:21 UTC on 23 December: platform 22,292 tests, 22,290 pass, 0 fail, 2 skipped; rules 452 of 452; callable boundaries 101 of 101; isolation 5 of 5; challenge finish 707 of 707. Not run on a newer main.

**A CLASH TO EXPECT:** the integrator's fix that opens a question on its work changes one line of `src/app/student/assignmentWorkspaceView.jsx` beside 5D's one line there (`assignmentCalculatorMode=`). Keep both. Whichever lands second is cut again.

**HOW THEY CAN LAND.** The switch ledger compares a pull request with main, so the twelve patches alone cannot be one pull request: it fails from 1B on, because 1B, 5A and 5B rewrite lines that earlier cuts recorded. Three forms pass (each checked, exit 0), always in the order of `ROWS.txt`:

| Form | Files |
| --- | --- |
| **Twelve pull requests**, each on the one before | the twelve |
| **Three pull requests**, each on the one before: 0, 1, 2, 3A, 3B, 4; then 1B; then 5A, 5B, 5C, 5D, 5E | the twelve |
| **One pull request** | the twelve, then `ALTERNATIVE-ONE-PULL-REQUEST-LEDGER-RECORDS.patch` last |

The alternative patch changes three ledger records and nothing else: no product line, no test, no note. **Use it only for the one-pull-request form.** With either other form it fails the ledger. Audit one has confirmed it. sha256 `918dadc56041aea7b65afbcaad1709eec56bcff06fb896251a17e648a8524904`, last tree `17d37b2b0f503389fdd5e443d4d47954864234b3`.

The two letter-alone patches (`../letter-alone/`) pass as one pull request or as two, on main alone or on the twelve. All fourteen as one pull request pass only with the alternative records patch.

In the order of `ROWS.txt`. Ten files are byte for byte the ones on `06dfdc16`. **4 and 5B are cut again:** their code and tests are the same, line for line; only their ledger records changed, because main added rows to the same two records (`LessonPreflightModal.jsx.json`, `assignmentAiService.js.json`). Both sides' rows are kept. Audit three has confirmed 5D with its change (`726a73fa3`).

## For the owner's preview branch (`claude/preview-new-student-view`, tried at `adf44521d739`)

1. Apply all twelve patches in order with `git apply --3way`. When the chain cut for `3c11bfce` was tried, eight went on cleanly; this one touches the same files. The joins in the other four:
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
