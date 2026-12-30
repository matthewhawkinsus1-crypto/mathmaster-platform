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

## Row 55 on top of the join: nothing goes red

Built 30 December 2026: the launch line's tip `b094128cc`, the trial's 02 to 32 (26 and 27 are kept off that line, so not in), then row 55's fifteen (`0fa315f31`). End tree `6274c08e3af8`. Row 55's 12 and 13 each stop on one switch-ledger record, as its README says; those two records were left out here, so they must still be joined by hand.

| `measure.mjs` | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| The tip | 138,273 | 663,035 | 789,202 |
| The tip with row 55 alone, no join | 137,529 | 662,253 | 788,481 |
| The tip with the trial | 133,820 | 628,908 | 758,421 |
| The same with row 55 | **134,203** | **629,291** | **758,926** |

- **Red: none.** The two test files of 01c and 03: 15 of 15. 93 test files near the first load or changed by row 55: 1,000 tests, 0 fail. The budget check: exit 0. The whole suite was not run here.
- **The 134,200 in `firstLoadChunks.test.mjs` is not passed.** It is compared with the mark written in `scripts/first-load-baseline.json` (133,900), not with a build. The build is held by the budget: sign-in weighs 134,220 by CI's count, 320 over its mark, where 8,192 are allowed. Both Homes are under theirs. Leave the marks and the limit as they are.
- **Where row 55's 383 bytes of sign-in come from:** 09 storage refused 220, 08 slow sign-in 120, 07 password reset 25, 06 teacher form 10, 04 library text 6, 05 error code 2. All are its new words and code on the sign-in screen. Teacher Home has 122 more, nearly all from 11 (bell times) and 12 (no class says why).
- **Why row 55 alone makes sign-in smaller:** without the join it happens to bring three small files (`authService`, `authErrorText`, `accountTabStorage`) into the first one, 19 files to 16. The join has that saving already.

## Track 3's second file group: my word is yes

Track 3's `0052-0-VITE-THREE-SETTINGS` gives the app's build one more file group, `StudentNameLink`, after the plan's; its finisher changes one line of `firstLoadChunks.test.mjs` to match. Read as quoted in its message, 30 December 2026 (not published yet), and tried on `b094128cc` with the trial, its base 26 to 28 and its website part (`ca2c2dca8910`, their tree):

- **The test still guards the join.** With the plan's group gone, red.
- **The group does not undo the join.** The twelve joined files are the same size with it and without it, but for `home`, 43 bytes smaller. The app opens on the rig.
- **The saving stays:** 133,820 / 628,792 / 756,427 with it, 133,820 / 628,806 / 756,461 without. The budget check: exit 0.
- **A group that takes too much is stopped:** two such groups were tried; each time `gradesDetailsWords.test.mjs` goes red and the build stops on files that import each other.
- **One gap, harmless today:** a `priority` on the second group would be asked before the plan whatever the order, and both tests stay green. As the group takes only two modules, the build is the same size. One line that closes it was suggested, not required.
- **The harnesses may keep the plan alone:** they differ from the app by that one small file.
- **Published and compared:** `0052-0-VITE-THREE-SETTINGS.patch`, sha256 `f0988dd44d8b`, website end `3e585f64aa52`. Against the tree read above only the test file differs: the lines quoted and the `priority` line, so that gap is closed. Red with a priority and with the plan's group gone. **My word stands on this file.**

## Next

Nothing owed. 01, 02, 03 and the offered `02w` each have audit three's TAKE and a whole suite without a failure. At rest.


- Cut 2, the open assignment's screen on demand: DROPPED by the lanes lead (29 December). The integrator's 91 covers the new view. See the end of `01-NOTE.md`.
- Cut 3, teacher only (Weekly Path plan, dialogs): not claimed, because `useTeacherLearningPaths.js` is closed until EV-2 is READY.
- Firebase Auth without its pop-up and redirect parts until used: not now.

## Polish notes

| where | what a visitor sees | embarrassing in a demo | who sees it | file and line | made-up data |
|---|---|---|---|---|---|
| Sign-in, in a browser that refuses all storage | ID and PIN are typed, Sign in is pressed, and the page stays on sign-in | no | student | not looked for | the rig's school |
