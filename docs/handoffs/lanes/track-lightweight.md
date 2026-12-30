# Track 4: lightweight

Branch `claude/track-lightweight`. Base `c7d76ab2144fbb693adca84636d7f500e1953a82`. The track's one line: `slice-patches/track-lightweight/`, in landing order.

| # | Patch | Before | After | State |
|---|---|---|---|---|
| 01 | The first load is joined (`01-NOTE.md`) | 138,273 / 663,040 / 789,205 | **133,888 / 629,887 / 759,119** (the middle form, `01c` + `01b`, tree `d311dd4e0283`) | OWNER CHOSE THE MIDDLE FORM (LW1, 29 December). `01a`, the full join: NOT CHOSEN, do not apply. AUDIT THREE: TAKE (29 December, on `d311dd4e0283`; 62 screens walked on built files, the same as today's). Whole suite on `d311dd4e0283`: 25,337 tests, 0 fail, 2 skipped. CI's nearest browser jobs: 4 of 4 pass (`real-rules-browser` with its tests-only cure on top, tree `0576ce9994b3`). Nothing owed by this track |
| 02 | The harnesses built as production join their first load too, tests only (`02-NOTE.md`) | 133,888 / 629,887 / 759,119 | unchanged (tree `0506440c165d`) | AUDIT THREE: TAKE (30 December). `student-runtime-4` passes. Whole suite: 25,337 tests, 0 fail, 2 skipped. `02w`, a workflow patch, is offered to the integrator |
| 03 | A test that no module of the app waits as it loads, tests only (`03-NOTE.md`) | 133,888 / 629,887 / 759,119 | unchanged (tree `1e8ef2215cbe`) | AUDIT THREE: TAKE. Whole suite: 25,339 tests, 0 fail, 2 skipped |

Sign-in / student Home / teacher Home, gzip bytes, by `slice-patches/first-load-bytes/measure.mjs`.

## On the launch line: the join is already right there, nothing cut again

`01b` as written here does not apply on `claude/lane-after-release-set`: `vite.config.js` there has a `rolldownOptions` of its own (goal setting's treeshake rule), and the two must be one. The integrator's trial folder, `slice-patches/launch-trial-other-side`, has written them as one: `09-Lightweight-01c-01b-02-03` (sha256 `4d5e3fcdbd29`) and `10-Goal-setting-tests-with-joined-first-load` (`170011244541`). Checked on the line's tip `ef6131163379` (tree `4685ac109d75`; its code is `6d31bab280fc`'s), 30 December 2026:

- All 25 trial patches apply in order; end tree `bb7c4f0fb3ab`. The six files of 01c, 02 and 03 are this track's, byte for byte; one `rolldownOptions` holds both settings.
- Both work and both are guarded: 734 tests in 61 files near it pass at the end tree; with the join taken out 3 go red, with the treeshake rule taken out 2.
- The built app opens on the sealed rig (Students, Grades), and a teacher's and a student's driver pass on the harness built as production.
- The whole suite was not run here on the trial.

`measure.mjs`, sign-in / student Home / teacher Home:

| Tree | Bytes |
|---|---|
| The tip | 138,273 / 663,035 / 789,202 |
| With trial 01 to 08 | 138,273 / 663,035 / 789,297 |
| With 09, the join | **133,888 / 629,883 / 759,225** |
| With all 25 | 133,888 / 629,883 / 759,211 |

**Budget marks: leave them as they are,** 133,900 / 629,877 / 759,098. Two builds of the end tree weigh 133,903 to 133,904 / 629,865 to 629,886 / 759,163 to 759,194 by CI's own way of counting: at most 96 bytes over a mark, where 8,192 are allowed. The check exits 0.

Row 55 is not in the trial. Audit three measured 134,271 / 630,266 / 759,626 with it underneath: also inside the allowance, so the marks need no change then either. The limit of 134,200 in `firstLoadChunks.test.mjs` is on the recorded mark (133,900), not on what a build weighs, so it stays green.

**Audit three: CONFIRMED** 09 (`4d5e3fcdbd29`), 30 December 2026, with the same figures from its own build of 01 to 10. File 10 is audit four's to read.

## Next

Nothing owed. 01, 02, 03 and the offered `02w` each have audit three's TAKE and a whole suite without a failure. At rest.


- Cut 2, the open assignment's screen on demand: DROPPED by the lanes lead (29 December). The integrator's 91 covers the new view. See the end of `01-NOTE.md`.
- Cut 3, teacher only (Weekly Path plan, dialogs): not claimed, because `useTeacherLearningPaths.js` is closed until EV-2 is READY.
- Firebase Auth without its pop-up and redirect parts until used: not now.

## Polish notes

| where | what a visitor sees | embarrassing in a demo | who sees it | file and line | made-up data |
|---|---|---|---|---|---|
| Sign-in, in a browser that refuses all storage | ID and PIN are typed, Sign in is pressed, and the page stays on sign-in | no | student | not looked for | the rig's school |
