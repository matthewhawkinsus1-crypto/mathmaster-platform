# BLANK-SUBMIT-NEW-COURSES: delivery note

What the new courses' tools owe `BLANK-SUBMIT-SPENDS-NO-TRY`, for landing after it. Everything here is behind `NEW_COURSES` and `SHAPES_TOOL`, both **off**.

- **Base:** `434d3de33c6bf072d58d8e570e0e8d78c09e2674`, tree `be5b235f05fecbe4d2743cf2cb492c251548d732`: PRECALCULUS-E2-AUDIT-FIXES, then `0001-TOOL-FEEDBACK-SAYS-WHAT-IS-TRUE.patch` (sha256 `2e0be22b9f93…`), then `BLANK-SUBMIT-SPENDS-NO-TRY.patch` (sha256 `c4c01f4a84a8…`).
- **Joining them:** no code conflict. Four switch-ledger files conflict (`functions/lib/secureItems.js`, `declarations/planeFigures.mjs`, `submissionIngestion.mjs`, `teacherPathRuntime.js`): both sides' lines are kept, sorted by key. This patch then brings the ledger to exit 0.
- **Patch:** `slice-patches/BLANK-SUBMIT-NEW-COURSES.patch` (4 commits). `git am` on the base gives the same tree.
- **Head commit:** `3eaaf959b20dad38ab6e004ccb3dbafc91f61d96`; **tree:** `a6afba7cd9ef9c94217f7d85fffa96fe56871279`.
- **sha256:** `adaa36ace8abb8ab696dfe570a65ab3e8a00435ed83762f10792515acb031937`.

## What changes

1. **Shapes on the Plane, Submit (audit eight's finding).** Paste `x+` into the empty rule box: Submit was faded and did nothing, with no `aria-disabled`, so a screen reader did not say so. Now it is marked. Typing key by key was always right.
2. **A test with the courses on**, `tests/platform/blankSubmitNewCourses.test.mjs`. Every Proof Builder and Shapes on the Plane question, in every mode, is opened on its real screen. Untouched, it is refused as a lesson answer and by the check My Math Path, Live Challenge and Corrections share. With one thing entered it is one attempt.
3. **Proof Builder: "Add a line" now always moves the keyboard to the new line.** If the page above was drawn again at the moment of the press, the tool looked for the new line before it was there and forgot where to go: the keyboard was left on nothing. Found by `proofBuilder.mjs` on a busy machine, once. It is now done as the line is laid out. The ↑ in "put in order" is done the same way; that half has no test of its own that fails without it.

The generated test in `BLANK-SUBMIT-SPENDS-NO-TRY` already opens the Proof Builder, but with the switch off it cannot ask the server.

## What ran

| Check | Result |
|---|---|
| Off build against the base above | all 783 files of `dist/` byte for byte the same (all but Vite's own manifest) |
| Full platform suite | 22,280 tests, 22,278 pass, 0 fail, 2 skipped |
| Switch ledger; lint | exit 0; exit 0 |
| Planted faults | 11 of 11 red: the keyboard's old timing, the fix taken out, the fix not run again as "nothing entered" ends (the pasted `x+` itself), Submit always closed, each answer key ignored, and a proof line that opens filled in |
| Browser, `planeFigures.mjs`, keyboard only | pass at 1366x768 and 390x844, with the paste; the paste failed before the fix |
| Browser, `proofBuilder.mjs` and `exactAnswers.mjs` | pass with this patch, on a quiet machine |

## Not done, not checked

- No emulator run: the refusals were tested by calling the server's functions.
- No screen reader was used; the test reads the attribute.
- `GREYED-SUBMIT-IS-REACHABLE` was not joined.
- Raised only: while a rule is unfinished, the faded Submit still says "uses 1 of 3 tries".
