# Delivery: slice 4 of the student view build (SV-4)

Home. Behind `NEW_STUDENT_VIEW`, which stays **off**. Goes on top of SV-3.

## Lines in shared files (for the integrator to sequence)

- `src/App.jsx`: 1 folded prop spread on `<StudentDashboardView>`.
- `src/components/student/StudentDashboardView.jsx`: 1 folded `if` before today's `return`. It must import nothing: an import there, even off, moves every file name in the build (tried).
- `src/app/lazyScreens.js`: lines inside slice 3's folded `if`.
- No frame file is touched. The CI step is the one SV-3 names.

## The patches

On `main` `c874fbe1d87f` (or `7410a50b0`) with both SV-3 patches applied.

| Patch, in this order | sha256 | Tree after `git am` | Files |
| --- | --- | --- | --- |
| `slice-patches/SV-4-1-screen.patch` | `ed701600c5a654c9881f599489897a5ec7f26bb7c2ccf2574d8e2f9bb7707e5e` | `9ae37ab6455e616395de3ec4306155c005245fd4` | 8 |
| `slice-patches/SV-4-2-mount.patch` | `7cb3a1df4bc791323abdb5208fff8aa1a954f0a340b6ea4fe763f50c9135668d` | `c45b2b5c9448baef2e0a610d7b4f56adeb376181` | 10 |

No new server function and no rules change. After each patch, not only the last: ledger exit 0, lint 0, off build identical to main's, and this lane's own tests pass.

Ledger records are keyed from main without SV-3. Once SV-3 is on main, the changed files' records need re-keying, as SV-1b's did.

## The gate, on that tree

- `npm run lint`: exit 0. Ledger against `c874fbe1d87f`: **exit 0**.
- **Off build against main's exact build: identical, 783 files** (`diff -r`).
- `npm run test:platform`: **still running**; this line will be filled in with its real result.
- `tests/browser/newStudentViewScreens.mjs`: exit 0, **67 checks** (Home added to the nine cases, and Home by keyboard). The accessibility audit finds nothing.
- Mutations: 14 of 14 caught. One (a countdown on a second open Warm-Up) got through at first and showed a loose test, since tightened.
- Forced colours: looked at, laptop and phone, Home, the list and the page.

First load, exact bytes (as written / as downloaded): off, the same as main's (SV-3's table). Switch on: signIn 432,146 / 137,151; studentHome 2,180,214 / 711,087; teacherHome 2,526,807 / 824,780. Home's own screen (18.9 KB as written) is loaded after, on demand.

## Reads with the switch on

None of its own (tested). The TEAMS answer is the one the page already asks for.

**So one thing in the design is missing:** its Home lists an open Late Pass under "Ways to raise my grade", and that needs the student's own uses. It is on Assignments instead. If it should be on Home, the choice is one read of the student's own uses after Home is drawn.

## Not checked

As SV-3. Also: a live challenge and an open exit ticket on Home are proven in node or by the model, not in the browser; the goal slot is empty.

Pictures: `slice-patches/pictures/SV-4/`.
