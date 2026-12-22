# Delivery: slice 3 of the student view build (SV-3)

The Assignments list and the assignment page. Behind `NEW_STUDENT_VIEW`, which stays **off**.

**Do not turn the switch on for students yet.** A grade hidden on Grades still shows on these screens, until they read the frame lane's one choice (`useGradesHidden`, its slice 2b). `tests/platform/studentNextGradeHidden.test.mjs` (`SV-3-3-hide-guard`) holds this: it fails from the moment that file is on the tree, or the switch is on, until every new screen that draws a grade reads it.

## Lines in shared files (for the integrator to sequence)

- `src/App.jsx`: 2 folded prop spreads, on `<AssignmentsCenter>` and on the assignment result.
- `src/app/lazyScreens.js`: one import and one folded `if`.
- `tests/platform/appShellSplit.test.mjs`: one exact row, naming that import (the list of eager imports is exact, not loosened).
- `scripts/lib/ciAreas.mjs`: one row for the browser driver. **`.github/workflows/student-runtime-browser-gates.yml` needs a step beside line 666:** `node tests/browser/newStudentViewScreens.mjs`. Not in this patch.
- No frame file is touched.

## The patches

Base `main` `c874fbe1d87f`; they also apply on `7410a50b0` (#893) with the ledger at exit 0. The first is new files only. The second is every line in a shared file, with the tests and driver that need them.

| Patch, in this order | sha256 | Tree after `git am` | Files |
| --- | --- | --- | --- |
| `slice-patches/SV-3-1-screens.patch` | `3623197e666b2eaa3b85220c8d197b204ccf100fe536bd1b355e969a755609da` | `609acd2b33a950f304685f317fc0aa326bf5d397` | 20 |
| `slice-patches/SV-3-2-mount.patch` | `196ebec0a67415ecfc9cd574f08278d71ce93b7942ca01652b4ab0972d118ccb` | `f9032a41085f3c52c5bc90a6d01b8d18c70e1cba` | 9 |
| `slice-patches/SV-3-3-hide-guard.patch` | `f4905ae2d725813eb7c549995258100c63d5fd9cc662b95e8c4dbf6d0e8d24f3` | `5e28f4ccd58ebaaa9d5fadbf7e43a35b0ddfc537` | 1 |

No new server function and no rules change. After each patch, not only the last: ledger exit 0, lint 0, off build identical to main's, and this lane's own tests pass.

The third is one new test file, cut after the full suite ran on the first two; it was run by itself and with this lane's other tests, and does not need slice 4.

On `main` `53cb8403c` (#894, #895) all five patches apply in order, each with the ledger at exit 0, and the off build is identical to that main's. Trees there: SV-3-1 `0964ee39d35707de5c150630f1fd7aa8e54ec986`, SV-3-2 `3fb4198a956d9b0c20c05bc90c3a4d8b93f00ec4`, SV-3-3 `de195f5b376a3580bc16251352d36d640c36e83c`.

## The gate, on the tree after the second patch

- `npm run lint`: exit 0. `node scripts/switch-ledger.mjs --base c874fbe1d87f --head HEAD`: **exit 0**.
- **Off build against main's exact build: identical, 783 files** (`diff -r`).
- `npm run test:platform`: **22,107 pass, 0 fail, 2 skipped** of 22,109 (exit 0). The two skipped are in `tests/platform/retroactiveAccommodationEmulator.test.mjs`, which this patch does not touch: they need a Firestore emulator.
- `tests/browser/newStudentViewScreens.mjs`: exit 0, **45 checks**: nine cases (laptop, tablet, phone, small phone, 200% text, dark, six accommodations), the keyboard and a Late Pass. The accessibility audit finds nothing.
- Mutations: 13 of 13 caught.
- `npm run budget:exact`: within baseline.

First load, exact bytes (as written / as downloaded, gzip 9):

| Path | main, and this patch (off) | main, switch on | this patch, switch on |
| --- | --- | --- | --- |
| signIn | 431,525 / 136,885 | 431,932 / 137,062 | 432,062 / 137,115 |
| studentHome | 2,173,768 / 707,522 | 2,176,600 / 708,732 | 2,179,220 / 709,919 |
| teacherHome | 2,520,360 / 821,217 | 2,523,192 / 822,431 | 2,525,813 / 823,615 |

Off, nothing is added. On, the screens themselves load when opened; the added bytes are the mount and small shared files.

## Reads with the switch on

Two, both already allowed to a student: the student's own Late Pass uses, and the class's Late Pass policy. Both are made once when Assignments opens. The assignment page makes the same two, once, only when the assignment is closed. Each is made again after a pass is used.

## Departures from the approved design, all known ones

1. "Ask my teacher" is not on the assignment page: no question is open there (the integrator's ruling).
2. A hidden grade is not hidden here yet: the choice is the frame lane's (slice 2b), and nothing hands it to these screens. Grades show until then (the integrator's ruling). The masking itself is built and tested.
3. "Can reopen" with no pass in hand still lists the work, with "See results", and says the student does not have a pass right now. Work already at 100% is listed too, because the list is the one the Late Pass step itself offers.
4. "Review" on a section shows only once the assignment is closed.
5. The Weekly Math Path row is on Assignments only when this visit has already loaded the week's progress (Home loads it).
6. A number pressed on Home (late, due today, second chances) opens Assignments filtered across all tabs, not one tab.

## Not checked

The deployed rules or functions (the harness's stand-ins only); a real Chromebook or phone; a real screen reader; Playwright here is 1.63.0, CI's is 1.55.0. The browser harness has no answers service, so solutions after a Late Pass are proven in node with the real `ReviewMyWork`, not in the browser. Held grades are proven in node, not in the browser.

Pictures: `slice-patches/pictures/SV-3/`, laptop and phone, light and dark.
