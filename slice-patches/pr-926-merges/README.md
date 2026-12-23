# Bringing main into pull request 926

## Newest: main `7ce89961f5ce` (after #951). These trees count now

Every diff is unchanged. #951 shares no file with this chain. The lead's order puts #958 last.

| Step | Tree |
|---|---|
| #901 (`9e624b78bb60`), no stop | `ce4a24d0e01750b981138f1184aac364bfbe9bf3` |
| the wording pull request (four patches), no stop | `e4d9041d44cee0be97597b766e6eb8d9d9eeb3a2` |
| #925, with `on-main-dc8f618d2/925-after-901-and-wording.diff` (`02ab7d522360`) | `0b89255fea6d90be396f1a9c8107f85742af275c` |
| #926, with `on-main-dc8f618d2/926-after-925-with-roster-fix.diff` (`39c601287589`) | `74a92766b67d2017054c57452a3e8820ce5b85d5` |
| #958 (`8070abae66d5`), with `with-958/958-last.diff` (`574f59f48f4e`) | `272a602a87265d1b3b1f4d37493ffffbce82befd` |

## Main `716113f5d045` (after #949)

The same chain and **the same two diffs, unchanged**, from `on-main-dc8f618d2/`. #949 shares no file with it. Audit nine built the same four. #958 with this chain, in either order: `with-958/`.

| Step | Tree |
|---|---|
| #901 (`9e624b78bb60`), no stop | `e5071da8307fc923c947056d79382f31f0de57d6` |
| the wording pull request (four patches), no stop | `7ed1c811ae6d74d69e8a9f6e5ce77ddd5f31b677` |
| #925, with `925-after-901-and-wording.diff` (`02ab7d522360`) | `33720451221eaa48baf61f75daeab5be64f98a01` |
| #926, with `926-after-925-with-roster-fix.diff` (`39c601287589`) | `964c60d1acb7cc6f89c4c4b9379197fd46f65423` |

## Main `6cfea1a58` (after #952)

The same chain and **the same two diffs, unchanged**, from `on-main-dc8f618d2/`. Audit nine built the same four trees.

| Step | Tree |
|---|---|
| #901 (`9e624b78bb60`), no stop | `1fa00a636cce12eb953593adb13af9c508d18cea` |
| the wording pull request (four patches), no stop | `60e66bde2625421fae5cff143677e86fcdd5f534` |
| #925, with `925-after-901-and-wording.diff` (`02ab7d522360`) | `132790d089cc3a604fdcbde1598a273c5850edeb` |
| #926, with `926-after-925-with-roster-fix.diff` (`39c601287589`) | `8eaef71c3c09988d6cad305c0b19635f43f27841` |

One file is shared with #952, `tests/platform/singleClassGuard.test.mjs`; git joins it by itself and it passes at each step. Ledger exit 0 at each step; lint, build and 2,148 related tests pass on the last one. The full suite was not run again.

## Main `c31cb695c453` (after #948 and #941)

The same chain and **the same two diffs, unchanged**, from `on-main-dc8f618d2/`. #948 and #941 touch none of the files in this chain, and the last tree is the one below plus exactly what main changed.

| Step | Tree |
|---|---|
| #901 (`9e624b78bb60`), no stop | `19bbfef0b7b0da96aa892f5fb741e0e284b69bcc` |
| the wording pull request (four patches), no stop | `37fdb1c9ebe5114057690bd9c7dbd70d311a515f` |
| #925, with `925-after-901-and-wording.diff` (`02ab7d522360`) | `cc953a3ec665da3cb61ae348caf5889f15144ef7` |
| #926, with `926-after-925-with-roster-fix.diff` (`39c601287589`) | `1e853bb3abd59c7c7f6d665309f9dfc90a714f2e` |

Ledger exit 0 at each step; lint, build and the related tests pass on the last one. The full suite was not run again.

## Main `dc8f618d28a3` (after #936 and #946): how each step is joined

The owner said yes to the goals lane's three patches (Q302), so they and `TEACHER-READS-THE-WEEK` land as one pull request straight after #901. That changes the trees of #925 and #926, and #926 then meets them in two test helpers.

| Step | Git stops at | How | Tree |
|---|---|---|---|
| #901 (`9e624b78bb60`) | nothing | | `c673ee2c70a74371499cd27bbc0938d8f3a1f666` |
| the wording pull request (four patches) | nothing | | `18f5a53a9f0a10d555708c3f65a81a25f7dee806` |
| #925 (`9daec8848c9d`) | the seven files named below | `on-main-dc8f618d2/925-after-901-and-wording.diff` (`02ab7d522360`) | `f1329a8111b05885dca1af36a9eabc7bf0e331c0` |
| #926 (`f22aa60c6215`), with the roster fix | eleven files, and `inertFirebase.mjs` | `on-main-dc8f618d2/926-after-925-with-roster-fix.diff` (`39c601287589`) | `f0f6cc0cbcee009992675bb4d9d6ecc47425640a` |

For each: merge, take the landed copy of the files in the diff (`homeModel.js.json` is new, so take none), put the diff on top. If the wording pull request lands after them instead, #925 gives `de7d2fbfc8615a683158f0a63752a85c25aa604d` and #926 `6f00798e8c9221a7ffd4787086e9f20925999fbd`.

- **#926's new job in the workflow.** There the landed side goes first. With #926's first, #925's calculator step would fall inside the new job.
- **#926's other joins:** two imports in `LessonPreflightModal.jsx`, two functions in `fakeFunctions.js`, two blocks in `fixture.js`: both sides kept. The roster fix's ledger records go in by key.
- **The two helpers** (`fakeFunctions.js`, `inertFirebase.mjs`) are joined as in `GOALS-THREE-on-the-four.patch`, which audit nine has read.
- #928 is cut by the accessibility lane once the first three are on main.

**Checked:** ledger, lint and build exit 0 at each step. The full suite on the last tree: 24,425 pass, 0 fail, 2 skipped; `newTeacherViewParity`, `colleagueClass`, `fullStudentRecord`, `studentName` and `accessibilityTeacherStudentDetailTabs` exit 0. Audit nine built all four trees and has the same. On `0d0883f236ff`, without the wording patches, the same #926 (`e49e371a3427`, which audit nine built on its own) passed the full suite, 24,374 pass, 0 fail, 2 skipped, and seven journeys.

## #901 on main `0d0883f23` (after #943, #902, #942, #944)

#901's head `8de344754a92` conflicts with this main in five files, none of them app code. Take main's copy of each and put `on-main-0d0883f23/901-conflicts.diff` (`41f32db9723d`) on top:

- `.github/workflows/student-teacher-journeys.yml`: both new steps are kept, #901's first.
- Four ledger lists (`App.jsx`, `TeacherWorkspace.jsx`, `workspaceAssignmentActions.js`, `LessonPreflightModal.jsx`): every record from both sides, sorted by key.

Tree `0c5738755ddc459f5b9d96d2214cba3f4e3a3d1c`, the same as audit nine's. (The checks here ran on `7f0b3854c900`, which differs only in the order of those two steps.) Ledger exit 0, lint 0, build 0; 4,178 related tests pass, 0 fail; `colleagueClassJourneys`, `setupGuardJourneys` and `proctorSubmitJourneys` exit 0. The full suite was not run on it. For audit nine to read.

**Read this join with care:** #901 and #944 both change the save of an assignment's setup (`workspaceAssignmentActions.js`), and git joined them by itself. The check for student work comes first, then the save; a save the server refuses stops there, with #901's message in a notice. #944 says its own refusals inside the open review instead. Nothing is reported as saved when it was not.

## #925 after #901, on main `0d0883f23`

#925's head `9daec8848c9d`, with #901's join (`9e624b78bb60`) landed. Seven files stop, none of them app code. Take the landed copy of each and put `on-main-0d0883f23/925-conflicts-after-901.diff` (`02ab7d522360`) on top. Tree `428034421af71fa7c9d54e272927d3718f361b84`.

- `student-teacher-journeys.yml`: every step of both sides, #925's first. Five ledger lists: every record, by key.
- `studentNameJourneys.mjs`: **main and #925 each added a journey called N5.** Git stops only at the heading, but both would run and report under one name. #925's becomes N6, everywhere it is named.

Ledger, lint and build exit 0; 8,807 related tests pass, 0 fail; `fullStudentRecord`, `colleagueClass`, `proctorSubmit` and `studentName` (N5 and N6) exit 0. The full suite was not run. Audit nine's tree for this step is `54fcb433f199`; the two are not yet the same, so do not push either.

#926 and #928 meet some of the same files. **Their trees below are for main `c9734b4b6bbe` and are out of date**; they are made again as each one's turn comes.

**Read this part first: main `c9734b4b6bbe` (it holds #922, #923, #930 to #933, #937 and #939).** The parts below it are earlier rehearsals on older mains, kept for their reasons.

## On main `c9734b4b6bbe`, 23 December: the landing order

Heads: #901 `42522b455`, #925 `9daec8848`, #926 `f22aa60c6`, #928 `14ba2d47c`. Ledger exit 0 at each step.

| Step | Git stops at | Tree here | Tree audit nine took on `2e9ff54b9` |
|---|---|---|---|
| main into #901 | five ledger records; the import lines in `LessonPreflightModal.jsx` | `c45706868fa946d34ed2281a35563f0145944c4c` | `b41ea6b087eb` |
| then into #925 | five ledger records; `student-teacher-journeys.yml` | `bea343c6192d16692516addd18301c9c2b3d495e` | `3966c590e1eb` |
| then into #926, with the roster fix | five ledger records; `fixture.js`; `student-teacher-journeys.yml` | `e7078116e83dd30aaaa0e1450933d91dd1496e21` | `c1f607676c97` |
| then into #928, with its three patches | five ledger records; `TeacherWorkspace.jsx` in three places | `3f1b0f74da7eb74470bdc287e178a3f1e4255c25` | `7b0b29e1d829` |

**What differs from the trees audit nine took:** only the 137 files main changed between `2e9ff54b9` and `c9734b4b6bbe`. Each step changes the same files (40, 98, 137, 44) with the same lines added and removed, and adds the same ledger records (65, 116, 247, 56). In seven ledger files the raw diff looks different, because the new records now sit between other neighbours.

**The one new stop** is in #901: #923 has landed, and both add import lines at the same place in `src/components/teacher/LessonPreflightModal.jsx`. All three stay, #901's two first, then #923's: the order audit nine took before. Everything else is resolved as in the parts below. For #928, the two patches `caef2a3e43ea` and `edf04e354ca5` go on its head before the merge, `2799cb745783` after it, and the finished `TeacherWorkspace.jsx.json` is in `on-main-c9734b4b6/` (without that file the tree is `808a8f6be0f48feb066b26341c9e7f5f122ac00d`).

**Checked:** lint and build exit 0 at each step. On the last tree the full platform suite has 22,276 tests: 22,274 pass, 0 fail, 2 skipped; and `fullStudentRecord`, `colleagueClass`, `newTeacherViewParity`, `plainDistrictWalk` and the teacher `journeys` pass. Audit nine built the same four trees on its own: TAKE, in this order, on CI's full run.

**Main `2e9ff54b9` (it holds #929).**

## On main `2e9ff54b9`, 23 December

Same heads and same resolutions as on `e9327740c` below. #929 changes five files that none of these pull requests touch, and **each of the first seven merges makes exactly the change it made on `e9327740c`** (the two diffs against main are the same, byte for byte). So the checks listed below for `e9327740c` count for these trees too.

| Merge | Git stops at | Resulting tree |
|---|---|---|
| **main into #901** (`42522b455`) | the ledger record of `App.jsx` | `b41ea6b087eb7caaafa8519e28d3b50ad0188f7b` |
| **main into #925** (`9daec8848`) | the ledger record of `App.jsx` | `66b5048d24ca5ab2f080599f45bff46cd3b8bcd9` |
| **main into #926** (`f22aa60c6`) | the ledger record of `LessonPreflightModal.jsx` | `891e101c2dffb237439020c12c698d04c58eb829` |
| #901 lands, then into #925 | three ledger records and `student-teacher-journeys.yml` | `3966c590e1eb19d70f18a77e25008da1462b2b24` |
| #925 lands, then into #901 | the same four | `3c9b32fefbfc77135b93e192c7357b733606551f` |
| #901 lands, then into #926, **with the roster fix** | four ledger records and `fixture.js` | `d6356fa6169e639614968edb52df4139b406eb31` |
| #925 lands, then into #926 | four ledger records and `student-teacher-journeys.yml` | `332bc341a89b3ff6aa670c828258ffa2b61157ef` |
| #901 and #925 land, then into #926, **with the roster fix** | five ledger records, `fixture.js` and `student-teacher-journeys.yml` | `c1f607676c97703030f26396eb0732664a1f5ed7` |

**The landing order the integrator set: #901, then #925, then #926, then #928.** The trees, each on top of the last:

| Step | Tree |
|---|---|
| main into #901 | `b41ea6b087eb7caaafa8519e28d3b50ad0188f7b` |
| then into #925 | `3966c590e1eb19d70f18a77e25008da1462b2b24` |
| then into #926, with the roster fix | `c1f607676c97703030f26396eb0732664a1f5ed7` |
| then into #928 (`14ba2d47c`, see below) | `7b0b29e1d8290929821514d57ef6027d834a322c` |

Audit nine built the first three on its own and has the same trees: TAKE each in that order, if CI's full run passes on the merged branch, and #926 only with the roster fix. The #928 step has no verdict yet.

Checked on the last tree (`7b0b29e1d829`): ledger, lint and build exit 0; 5,148 related tests pass, 0 fail; `fullStudentRecord`, `colleagueClass`, `newTeacherViewParity`, `plainDistrictWalk` and `recoveryHold` (450 checks) pass. `recoveryHold` first failed here on fonts this machine's linked `node_modules` may not serve; served, it has no findings. The full platform suite was not run here; audit nine is running it.

**#928, step by step.** Its head, then `A11Y-GROUP-1-FIX` (`caef2a3e43ea`), then `A11Y-GROUP-1-HELD-RECOVERY-JOURNEY` (`edf04e354ca5`), then main merged in, then `A11Y-GROUP-1-PLAIN-WALK-ON-926` (`2799cb745783`); all four from the accessibility lane. Main stops at five ledger records and at three places in `src/app/teacher/TeacherWorkspace.jsx`. In each, take main's lines and change only `selectTeacherTab` to #928's `openTeacherTab`. That is what the accessibility lane's audited join (`c272fbcd840d`) has; the finished file differs from the join's only in the lines #901 and #925 add. In the ledger record of that file two records go (`a1be6424a71dbf8c`, `d044e0c1f1b9877e`) and two come (`39ade014fa5382c6`, `dac028bf44b35d11`), box (a), in that lane's own words. The finished record is `on-main-2e9ff54b9/TeacherWorkspace.jsx.json`. Without that one file the tree is `262b702ef7162a322700ea106f0476cbeff89590`, to compare with a merge whose wording differs.

main into #923 (`978199603`) does not stop: tree `540ca45d392ad57f3a12c14528a59660452321f7`.

**Checked on these trees:** ledger exit 0 on all; #929's own platform test and every test that reads the file it changed pass on the eight in the table (541 to 545, 0 fail); the journeys workflow still reads as a workflow, with every step of both sides. The four rows from #901 after #925 down to #926 after both also ran the related tests (5,009, 5,025, 5,020 and 5,029 pass, 0 fail), lint and build (exit 0). #926 after both: `colleagueClass`, `newTeacherViewParity` and `fullStudentRecord` journeys pass. **Not run:** #929's emulator test, and the full platform suite.

**Main `e9327740c` (it holds #913, #914 and #924).** 

## On main `e9327740c`, 23 December

Every merge is main into the pull request's own branch. Heads: #901 `42522b455`, #925 `9daec8848`, #926 `f22aa60c6`, #923 `978199603`. Ledger exit 0 for every row, and nothing had to be cut again.

| Merge | Git stops at | Resulting tree |
|---|---|---|
| **main into #901** | the ledger record of `App.jsx` | `3d2ae7830b55a8dc2974d484393af3a1c76420ac` |
| **main into #925** | the ledger record of `App.jsx` | `a4c395506f238c0a8dd82366c2a6fb24946a7a84` |
| **main into #926** | the ledger record of `LessonPreflightModal.jsx` | `4d15bdab9091099168615f0d45d4cc604e78fbcb` |
| main into #923 | nothing | `fe553e7de903ef08a30edfc60835fb8c34b6b1ae` |
| #901 lands, then into #925 | the ledger records of `App.jsx`, `TeacherWorkspace.jsx` and `assignmentsTabView.jsx`; `student-teacher-journeys.yml` (one place) | `dece82eb19a5c1b18ce6c0936bf89f9af2e86314` |
| #925 lands, then into #901 | the same four | `b13f35dab93dca5b4bc5577659c77f67c9d877fe` |
| #901 lands, then into #926, **with the roster fix** | four ledger records and `fixture.js` | `5b6af36a5980560c12f581d3accb96f11b5a5624` |
| #925 lands, then into #926 | four ledger records and `student-teacher-journeys.yml` | `cece3a6b8f40089a5169b842281e9250fdf8b164` |

**The resolution:** every ledger record of both sides stays, in key order. In `student-teacher-journeys.yml` #901 and #925 each add one step at the same spot of the same job; both steps stay, the landed one first. That order is the only difference between the two trees of that pair. In the first three rows only one product file was changed by both sides (`src/App.jsx` for #901 and #925, `LessonPreflightModal.jsx` for #926); git joined it without stopping. Every file that only one side changed is exactly that side's.

**Checked:**

| Tree | Related tests | Lint, build | Browser checks that pass |
|---|---|---|---|
| #901 | 5,005 pass, 0 fail | exit 0 | `colleagueClassJourneys` C1 to C12, teacher `journeys`, main's `newStudentViewSecureTest` |
| #925 | 5,001 pass, 0 fail | exit 0 | `calculatorKeypad`, `fullStudentRecord`, `supportReportPrint`, `createAndAssignWords`, `classroomSteps`, `assignmentChrome`, `dol2ReviewHonors`, `staarMode`, `studentName`, `testCycleDevice`, main's `newStudentViewSecureTest` |
| #926 | 5,016 pass, 0 fail | exit 0 | `newTeacherViewParity`, `plainDistrictWalk`, teacher `journeys`, `caseReview`, `warmupReopen`, `supportEvidence`, `dol2ReviewHonors`, main's `newStudentViewSecureTest` |
| #925 after #901 | 5,009 pass, 0 fail | exit 0 | `colleagueClass`, `fullStudentRecord`, `calculatorKeypad` |

- **`secureExamNavigation` exits 1 here on #925, and on plain main too**, with the same 33 failures (files this machine's linked `node_modules` may not serve, and a window that cannot be resized). It passes no judgement on the merge; CI has to.
- **First load, #926 against main:** sign-in 0 and 0, student 0 as written and 2 fewer as downloaded, teacher Home 180 and 106 fewer.
- **Not run:** the full platform suite on any tree of this main, `accessibilityTeacherScreens` on #925, and anything but the ledger on #901 after #925, #923, and #926 after #901 or #925. #926 with main `44403d0d1` (tree `fa9e13d4a546`) had its full suite: 22,200 tests, 22,198 pass, 0 fail, 2 skipped.

## On main `44403d0d1`, 23 December

Every merge is main into the pull request's own branch. Heads: #901 `b73bf72a2`, #923 `bac61c04a`, #925 `9daec8848`, #926 `f22aa60c6`. Ledger exit 0 for every row; nothing either side added is lost.

| Merge | Git stops at | Resulting tree |
|---|---|---|
| **main into #923** | the ledger record of `LessonPreflightModal.jsx` | `327233e9ddee04ee297e85510e96f0353c280c1c` |
| **main into #901** | the ledger record of `LessonPreflightModal.jsx` | `7765751fef71c329728b214454d0daafd84b4de5` |
| #901 lands, then into #923 | the ledger records of `TeacherWorkspace.jsx`, `workspaceAssignmentActions.js` and `LessonPreflightModal.jsx`; three import lines in `src/components/teacher/LessonPreflightModal.jsx` | `114e95b8b7b44aa716071641e2e2112795a8ac3e` |
| #923 lands, then into #901 | the same four | the same tree |
| **main into #926** | the ledger record of `LessonPreflightModal.jsx` | `fa9e13d4a5465bc5a027915b8cd29ac40a9663cf` |
| #901 lands, then into #926, **with the roster fix** | four ledger records and `fixture.js` | `0c932dc24d64bf8b68fe065fe58a664852d6c9e2` |
| #923 lands, then into #926 | two ledger records | `d993ebc0226a878f51d1b7e3b2018af6f7051d1b` |
| #925 lands, then into #926 | four ledger records and `student-teacher-journeys.yml` | `3bc2f01c4f129a2d15e711ccbac16b1749fba63e` |
| #901 and #923 land, then into #926, **with the roster fix** | four ledger records and `fixture.js` | `fa09dba1dff92cf7336e97be00593f69d5e0156c` |

**The resolution of the ledger records** is every record of both sides, in key order. Nothing had to be cut again (`--prune` finds nothing gone). The three import lines all stay: **#901's two first, then #923's one.** `resolve.py` leaves them in git's order, which is the other way round when #901 lands first (tree `665a0933f989`); put them in this order by hand to get the tree above. Audit nine: TAKE for the first four rows. The rest is as written below. Each merge's stopped files are in [on-main-44403d0d1](on-main-44403d0d1) as a diff against main and a diff against the pull request, with `SHA256SUMS`. #901 then #923 gives the same tree whether or not #923 was brought up to main first.

**Checked:**

| Tree | Related tests | Lint, build | Browser |
|---|---|---|---|
| #923 | 946 pass, 0 fail | exit 0 | `classworkNotes`, `planeReplayMoving`, `stepAlgebraReplayMoving` pass |
| #901 | 857 pass, 0 fail | exit 0 | `colleagueClassJourneys` C1 to C12 pass |
| #901 with #923 | 961 pass, 0 fail | exit 0 | all four of those pass |
| #926 | full suite: 22,198 pass, 0 fail, 2 skipped | exit 0 | new-view parity, plain district, teacher journeys, Honors review, support evidence pass |
| #926 after #901, #923, #925, both | 109, 205, 274, 221 pass, 0 fail | not run | not run |

`tests/integration/studentPurge` (on main since #927) runs only inside the emulators and was not run; it refuses to start outside them on main too. Not run: the full platform suite on #901, #923 or the two together. First load for #926 against main: sign-in 0, student 0 as written and 2 fewer as downloaded, teacher Home 180 and 106 fewer.

# Earlier rehearsals

Rehearsed on 23 December 2026: main `870b3d781`, with one other pull request merged into it, then merged into `f22aa60c6`. Nothing was pushed to any pull request. **When one of these really lands, make the merge again for that exact main; do not reuse a tree or a file from here.**

| After | Head rehearsed | Git stops at | Resulting tree | Ledger |
|---|---|---|---|---|
| #901 | `b73bf72a2` | the ledger records of `TeacherHome.jsx`, `TeacherWorkspace.jsx`, `assignmentsTabView.jsx` and `LessonPreflightModal.jsx`; `tests/browser/teacherWorkflow/fixture.js` (one place) | `39d956acc366` | exit 0 |
| #918 | `ca3c72083` | the ledger record of `LessonPreflightModal.jsx` | `36d6349736ac` | exit 0 |
| #923 | `bac61c04a` | the ledger records of `TeacherWorkspace.jsx` and `LessonPreflightModal.jsx` | `c6169f06f7a1` | exit 0 |
| #925 | `8ad9b21e8` | the ledger records of `SignInAccess.jsx`, `TeacherWorkspace.jsx` and `assignmentsTabView.jsx`; `.github/workflows/student-teacher-journeys.yml` (one place) | `ef8b1e8f8986` | exit 0 |

No product file under `src` or `functions` stops git in any of the four.

## What each file must read

Each `after-NNN` folder has two diffs of the files git stopped at: `against-main.diff` (what #926 adds to that main) and `against-926.diff` (what main adds to #926).

- **Ledger records:** every record of both sides, in key order. No key had two different texts. A `-` line in these diffs is a last record that gained a comma.
- **`fixture.js` (#901):** #926's block (`parity`, `newcomer`) and then #901's block (`colleague === 'all'`), both whole. The three `gradeExport` lines that differ from main are #926's own edits.
- **`student-teacher-journeys.yml` (#925): the order matters.** #925's calculator step comes first, because it belongs to the job above, `pass3-student-journeys`. Then a blank line and #926's job `teacher-new-view`. The other way round is still valid YAML but moves the calculator step into the wrong job; `ciAreas` tests catch it.

## How

Inside the stopped merge, `python3 resolve.py` does the above. It then checks that every line either side added is still there, and exits 1 if one is lost. In a file under `src` or `functions` it keeps both sides only when each is nothing but import lines; at any other stop there it leaves git's markers, says so, and exits 1. (An earlier copy kept both sides everywhere and could exit 0 on broken code.) Tests, workflows and documents still get both sides, so read any stop that is not listed here by hand.

## Checked, and not checked

- The platform tests that any side changes: 108 (#901), 112 (#918), 205 (#923) and 274 (#925) pass, 0 fail.
- #901 in the new teacher view, in a browser: a teacher sees their own classes and not a colleague's, and one with no class is told to ask the administrator.
- Not run on these rehearsals: lint, build, first-load sizes, the whole platform suite and the browser journeys. They are for the real merge.
- #901 and #923 stop on each other without #926: see the next part.

## #901 with #923

Rehearsed both ways on main `870b3d781`: #901 (`b73bf72a2`) landed and then #923 (`bac61c04a`), and the other way round. **Both orders stop at the same four files and give the same tree, `29e077f0fd76`.** Ledger exit 0 in both.

- **`src/components/teacher/LessonPreflightModal.jsx`, one place, the imports.** All three lines stay, in this order: `lessonClassesAfterPick`, then `otherTeachersClasses, otherTeachersClassesSentence` (both #901), then `ClassworkNotesSetup` (#923). Order has no effect on behaviour; it is fixed so that both ways give one tree. Nothing else in the file overlaps.
- **Three ledger records:** `TeacherWorkspace.jsx` (1 and 13 give 14), `workspaceAssignmentActions.js` (3 and 5 give 8) and `LessonPreflightModal.jsx` (6 and 10 give 12; 4 are main's own). All kept.
- `src/app/teacher/workspaceAssignmentActions.js` merges by itself. Read by eye: #901 changes which classes are saved and what a refused save says; #923 adds one field behind its switch. They do not touch the same lines.

Diffs in [901-with-923](901-with-923): `against-main-with-901.diff` and `against-main-with-923.diff`.

Checked on that tree: the platform tests either side changes plus those that read these two files, 851 pass, 0 fail; lint and build exit 0; #901's browser journey (`colleagueClassJourneys`, C1 to C12) passes. Not run: the whole platform suite, first-load sizes, and #923's own browser checks.

`resolve.py` keeps both sides here but leaves the three import lines in the order git gives them; put them in the order above by hand.

## Again on main `5f52032a5c5c`

Main moved on 23 December at 00:43 UTC (#906, #912, #915, #920). All six rehearsals were made again. Git stops at the same files and those files read exactly the same, so the diffs here still hold. Ledger exit 0 for each, and the platform tests either side changes pass. The trees are new because main is:

| After | Tree on `5f52032a5c5c` |
|---|---|
| #901 | `30df46165577` |
| #918 | `a10d3dc73db5` |
| #923 | `8a4ce08cdaa6` |
| #925 | `dbd64944eeba` |
| #901 with #923, either order | `a2bb28ff85d4` |

#925 then moved one commit, to `9daec8848` (three lines of one browser check). Audit nine rebuilt that merge: same stops, same files, tree `53b87f8ed84b`.

## #901 needs one more change in the same merge

Found by audit seven. After #901 the screens get only the teacher's own classes, so the new view's Home no longer named a student with no class whose period this teacher shares with a colleague. The usual view still says it. It cannot be fixed before that merge, because `allClasses` comes with #901.

**[new-home-roster-fix.diff](after-901/new-home-roster-fix.diff)** goes on top of the #901 merge, in the same merge commit. Made on tree `30df46165577` (main `5f52032a5` with #901, into `f22aa60c6`); it gives `1f359cc5e13c`.

- The new Home is handed every class, and uses them for that one row only. Family follow-ups and every other row still read the teacher's own classes.
- Tests: a colleague's class in the same period, in `newTeacherViewGrading.test.mjs`, and check C11 of `colleagueClassJourneys.mjs` now looks at the new view too. Each fails when its half of the change is taken out; the unit test also fails if follow-ups are given every class.
- Ledger, lint and build exit 0. First load against main with #901: sign-in 0 bytes, student 0 as written and 2 fewer as downloaded, teacher Home 173 and 115 fewer.
- Full platform suite on `1f359cc5e13c`: 22,175 tests, 22,173 pass, 0 fail, 2 skipped.
- #901's journey (C1 to C12) and the new view's parity journeys (96, 0 findings) pass.
