# The solver as a support, on main `44403d0d1fe9`: all twelve

In the order of `ROWS.txt`. Ten files are byte for byte the ones on `06dfdc16`. **4 and 5B are cut again:** their code and tests are the same, line for line; only their ledger records changed, because main added rows to the same two records (`LessonPreflightModal.jsx.json`, `assignmentAiService.js.json`). Both sides' rows are kept. Audit three has confirmed 5D with its change (`726a73fa3`).

**Land them cut by cut.** Each cut's switch ledger exits 0 against its own parent. Squashed into one, it exits 1, because 1B, 5A and 5B rewrite lines that 1, 2 and 4 recorded.

## For the owner's preview branch (`claude/preview-new-student-view`, tried at `adf44521d739`)

1. Apply all twelve patches in order with `git apply --3way`. When the chain cut for `3c11bfce` was tried, eight went on cleanly; this one touches the same files. The joins in the other four:
   - **0**, `functions/shared/districtFeatureGate.mjs`: keep that branch's four-name `studentGoals` line, then add our `solverSupport: Object.freeze([])` line and its comment.
   - **5C**, `vite.config.js`: keep both import lines, and both switches' lines below.
   - **0, 4, 5C, 5D**, ledger records (`districtFeatureGate.mjs.json`, `LessonPreflightModal.jsx.json`, `QuestionEngine.jsx.json`, `assignmentWorkspaceView.jsx.json`): keep both sides' rows, with commas between them.
2. In `scripts/demo-school.mjs`, import from `../tests/browser/solverSupportPreview.mjs`: spread `SOLVER_SUPPORT_PREVIEW_DEFINE` into `previewSwitches`, and put `solverSupportPreviewSwitch()` first in `previewPlugins`. Both the dev and the built demo read those two.
3. Give a demo lesson `toolPolicy.solverSupport: true` and a question the rules admit. The one the check uses is in `tests/browser/solverSupportNewStudentView.mjs` (`EQUATION`, `STORY`).
4. Open it as a student (`as=student&studentView=new`). A teacher's preview never shows the button. Add `server=1`, or the made-up server stores no attempt and the "done with help" mark cannot be seen.

Only the patches were tried on that branch; steps 2 to 4 were not run there.
