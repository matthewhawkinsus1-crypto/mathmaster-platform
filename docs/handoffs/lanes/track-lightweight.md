# Track 4: lightweight

Branch `claude/track-lightweight`. Base `c7d76ab2144fbb693adca84636d7f500e1953a82`. The track's one line: `slice-patches/track-lightweight/`, in landing order.

| # | Patch | Before | After | State |
|---|---|---|---|---|
| 01 | The first load is joined (`01-NOTE.md`) | 138,273 / 663,040 / 789,205 | **133,888 / 629,887 / 759,119** (the middle form, `01c` + `01b`, tree `d311dd4e0283`) | OWNER CHOSE THE MIDDLE FORM (LW1, 29 December). `01a`, the full join: NOT CHOSEN, do not apply. AUDIT THREE: TAKE (29 December, on `d311dd4e0283`; 62 screens walked on built files, the same as today's). Whole suite on `d311dd4e0283`: 25,337 tests, 0 fail, 2 skipped. CI's nearest browser jobs: 4 of 4 pass (`real-rules-browser` with its tests-only cure on top, tree `0576ce9994b3`). Nothing owed by this track |
| 02 | The harnesses built as production join their first load too, tests only (`02-NOTE.md`) | 133,888 / 629,887 / 759,119 | unchanged (tree `0506440c165d`) | AUDIT THREE: TAKE (30 December). `student-runtime-4` passes. Whole suite: 25,337 tests, 0 fail, 2 skipped. `02w`, a workflow patch, is offered to the integrator |
| 03 | A test that no module of the app waits as it loads, tests only (`03-NOTE.md`) | 133,888 / 629,887 / 759,119 | unchanged (tree `1e8ef2215cbe`) | AUDIT THREE: TAKE. Whole suite: 25,339 tests, 0 fail, 2 skipped |

Sign-in / student Home / teacher Home, gzip bytes, by `slice-patches/first-load-bytes/measure.mjs`.

## Next

Nothing owed. 01, 02, 03 and the offered `02w` each have audit three's TAKE and a whole suite without a failure. At rest.


- Cut 2, the open assignment's screen on demand: DROPPED by the lanes lead (29 December). The integrator's 91 covers the new view. See the end of `01-NOTE.md`.
- Cut 3, teacher only (Weekly Path plan, dialogs): not claimed, because `useTeacherLearningPaths.js` is closed until EV-2 is READY.
- Firebase Auth without its pop-up and redirect parts until used: not now.

## Polish notes

| where | what a visitor sees | embarrassing in a demo | who sees it | file and line | made-up data |
|---|---|---|---|---|---|
| Sign-in, in a browser that refuses all storage | ID and PIN are typed, Sign in is pressed, and the page stays on sign-in | no | student | not looked for | the rig's school |
