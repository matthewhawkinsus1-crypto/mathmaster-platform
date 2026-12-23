**Superseded** by `../../restack-5f52032a/`: the integrator said yes, and 5C is joined with the teacher-help switch now on main.

# HELD: not cuts until the integrator answers

The lanes lead's ruling of 22 December 2026, 20:56 UTC: the `vite.config.js` part of 5c, and 5d, wait for the integrator's word. 5e needs both. Built and checked; applied nowhere. They go on `restack-870b3d78/`, in the order 5C, 5D, 5E.

## For the owner's preview branch (`claude/preview-new-student-view`, tried at `adf44521d739`)

1. Apply all twelve patches in order with `git apply --3way`. When the chain cut for `3c11bfce` was tried, eight went on cleanly; this one touches the same files. The joins in the other four:
   - **0**, `functions/shared/districtFeatureGate.mjs`: keep that branch's four-name `studentGoals` line, then add our `solverSupport: Object.freeze([])` line and its comment.
   - **5C**, `vite.config.js`: keep both import lines.
   - **0, 4, 5C, 5D**, ledger records (`districtFeatureGate.mjs.json`, `LessonPreflightModal.jsx.json`, `QuestionEngine.jsx.json`, `assignmentWorkspaceView.jsx.json`): keep both sides' rows, with commas between them.
2. In `scripts/demo-school.mjs`, import from `../tests/browser/solverSupportPreview.mjs`: spread `SOLVER_SUPPORT_PREVIEW_DEFINE` into `previewSwitches`, and put `solverSupportPreviewSwitch()` first in `previewPlugins`. Both the dev and the built demo read those two.
3. Give a demo lesson `toolPolicy.solverSupport: true` and a question the rules admit. The one the check uses is in `tests/browser/solverSupportNewStudentView.mjs` (`EQUATION`, `STORY`).
4. Open it as a student (`as=student&studentView=new`). A teacher's preview never shows the button. Add `server=1`, or the made-up server stores no attempt and the "done with help" mark cannot be seen.

Only the patches were tried on that branch; steps 2 to 4 were not run there.
