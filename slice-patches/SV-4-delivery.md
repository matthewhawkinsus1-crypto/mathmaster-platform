# Delivery: slice 4 of the student view build (SV-4)

Home. Behind `NEW_STUDENT_VIEW`, which stays **off**. Goes on top of SV-3.

**Do not turn the switch on for students yet.** A grade hidden on Grades still shows on these screens, until they read the frame lane's one choice (`useGradesHidden`, its slice 2b). `tests/platform/studentNextGradeHidden.test.mjs` (`SV-3-3-hide-guard`) holds this: it fails from the moment that file is on the tree, or the switch is on, until every new screen that draws a grade reads it.

## Lines in shared files (for the integrator to sequence)

- `src/App.jsx`: 1 folded prop spread on `<StudentDashboardView>`.
- `src/components/student/StudentDashboardView.jsx`: 1 folded `if` before today's `return`. It must import nothing: an import there, even off, moves every file name in the build (tried).
- `src/app/lazyScreens.js`: lines inside slice 3's folded `if`.
- No frame file is touched. The CI step is the one SV-3 names.

## The patches

On `main` `c874fbe1d87f` (or `7410a50b0`) with both SV-3 patches applied.

| Patch, in this order | sha256 | Tree after `git am` | Files |
| --- | --- | --- | --- |
| `slice-patches/SV-4-1-screen.patch` | `615ba8089487d1904e868878ed51106fb58e3ee5299eeed71a0ba127a76ef1ed` | `d23e8f2f494465f47996b83e571ddb73b9fe34a6` | 10 |
| `slice-patches/SV-4-2-mount.patch` | `d0ad905ecb474f10c79c2678110bb24ece909231b7d346adeff3471047db16ad` | `70a9745ef326308252c3d5ecfaa74eaa9973260b` | 10 |

No new server function and no rules change. After each patch, not only the last: ledger exit 0, lint 0, off build identical to main's, and this lane's own tests pass.

Ledger records are keyed from main without SV-3. Once SV-3 is on main, the changed files' records need re-keying, as SV-1b's did.

On `main` `53cb8403c` (#894, #895) all five patches apply in order, each with the ledger at exit 0, and the off build is identical to that main's. Trees there: SV-4-1 `7d2ebdfe321001371c54f62966573885a9ec1838`, SV-4-2 `9b299e3271659b449effa1b86c6161f94654d441`.

## The gate, on that tree

- `npm run lint`: exit 0. Ledger against `c874fbe1d87f`: **exit 0**.
- **Off build against main's exact build: identical, 783 files** (`diff -r`).
- `npm run test:platform`: **22,120 pass, 0 fail, 2 skipped** of 22,122 (exit 0). The two skipped are in `tests/platform/retroactiveAccommodationEmulator.test.mjs`, which this patch does not touch: they need a Firestore emulator.
- `tests/browser/newStudentViewScreens.mjs`: exit 0, **69 checks** (Home added to the nine cases, Home by keyboard, and its later read). The accessibility audit finds nothing.
- Mutations: 16 of 16 caught. Two got through at first (a countdown on a second open Warm-Up; leaving Home before its read) and showed loose tests, since tightened.
- Forced colours: looked at, laptop and phone, Home, the list and the page.

First load, exact bytes (as written / as downloaded): off, the same as main's (SV-3's table). Switch on: signIn 432,146 / 137,154; studentHome 2,180,190 / 711,063; teacherHome 2,526,783 / 824,763. Home's own screen (18.9 KB as written) is loaded after, on demand.

## Reads with the switch on

One: the student's own Late Pass uses, so that an open Late Pass is on Home as the design draws it. It is made **after Home has painted** (the first frame, then an idle moment; two seconds at the latest), once a visit, and not at all if the student leaves first. The class's Late Pass policy is not read: Home offers no pass. The TEAMS answer is the one the page already asks for.

Shown two ways: in node, nothing is asked before the first frame or before the idle moment; in the browser, with idle time held back, Home is all there without the pass, and once let go the pass comes. It loads no new file, so the first load is unchanged by it.

The Late Pass line arrives a moment after the rest, so the cards under it move down once.

## The integrator's ruling on the audit: `SV-4-2b-estimate.patch`

The audit took slice 4. The integrator then ruled that a phone's Home must say "estimate" wherever it shows the projected TEAMS grade. The label is now "Projected TEAMS · estimate", on every size. It goes straight after `SV-4-2-mount`.

| | |
| --- | --- |
| sha256 | `13806370ef9685dc36065020e9962df2b65860fbed3c5aa1917798a4046a0ead` |
| Tree, with `SV-3-4-audit` below it | `2ffeda1cbc448688bf62e7caff8e9c4a33eb994e` on `main` `53cb8403c`; `db8b3bdd9cfd4fc74ea5444f5db579ffa8c106f0` on `main` `4d3a1e29f` |

Checks on the second: off build identical to `main`'s; ledger 0; lint 0; browser 70 checks, exit 0, one of them this label at 390 wide, whole and on one line; `test:platform` **22,142 pass, 0 fail, 2 skipped**, exit 0.

## Departures from the approved design, all known ones

1. Missing work: the mock-up says it "counts as 0 until it is done". MathMaster's number leaves missing work out, so today's words are kept: "N missing — your Classroom grade may be lower".
2. The three attention numbers (today's `WorkAtAGlance`) are kept on Home; they draw nothing when all are none.
3. On a phone the projected TEAMS grade says "estimate" in its label. The full disclaimer sentence is on the laptop card and on Grades.
4. "Raise my grade", "Open in Grades" and "See all grades" all open today's Grades: its new tabs are a later slice.
5. "What changed" is an "N updates" button that opens in place.
6. When nothing is due in seven days, the table shows the next work under "Due later".
7. The Late Pass line arrives a moment after the rest (the integrator's ruling), and the cards under it move down once. Its height is not reserved: Home does not know who has an open pass until the read answers, so every student without one would keep an empty gap. No bytes either way.
8. The goal's place draws nothing: no goal is passed in yet.
9. Two header bars show, the frame's and today's identity bar, until slice 1c.
10. The phone design has "Hide" beside the grade. It is built, and draws only when handed the toggle; nothing hands it over yet, and a grade hidden on Grades still shows on Home until slice 2b is joined up.

## Not checked

As SV-3. Also: a live challenge and an open exit ticket on Home are proven in node or by the model, not in the browser; the goal slot is empty. The harness does not reopen the lesson itself when a pass is used, so its row moving to To do is not seen there.

Pictures: `slice-patches/pictures/SV-4/`.
