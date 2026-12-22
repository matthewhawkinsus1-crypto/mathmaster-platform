# Delivery: slice 4 of the student view build (SV-4)

Home. Behind `NEW_STUDENT_VIEW`, which stays **off**. Goes on top of SV-3.

## Lines in shared files (for the integrator to sequence)

- `src/App.jsx`: 1 folded prop spread on `<StudentDashboardView>`.
- `src/components/student/StudentDashboardView.jsx`: 1 folded `if` before today's `return`. It must import nothing: an import there, even off, moves every file name in the build (tried).
- `src/app/lazyScreens.js`: lines inside slice 3's folded `if`.
- No frame file is touched. The CI step is the one SV-3 names.

## The patch

| | |
| --- | --- |
| File | `slice-patches/SV-4-on-SV-3.patch` |
| sha256 | `508ab8af4cce6839bdfe3d2fd797f6e6864db1c09f66de9d9f9cba9cb70ae0e6` |
| Base | `main` `c874fbe1d87f` with SV-3 applied (tree `f9032a41085f3c52c5bc90a6d01b8d18c70e1cba`) |
| Tree after `git am` | `44ccf22d07279fd21900ce48066074d2045f58fa` (checked in a fresh worktree) |
| Files | 20 |
| New server functions, rules changes | none |

Its ledger records are keyed from `c874fbe1d87f`. Once SV-3 is on main, the changed files' records need re-keying, as SV-1b's did.

## The gate, on that tree

- `npm run lint`: exit 0. Ledger against `c874fbe1d87f`: **exit 0**.
- **Off build against main's exact build: identical, 783 files** (`diff -r`; only a browser driver changed after it).
- `npm run test:platform`: **still running**; this line will be filled in with its real result.
- `tests/browser/newStudentViewScreens.mjs`: exit 0, **67 checks** (Home added to the nine cases, and Home by keyboard). The accessibility audit finds nothing.
- Mutations: 13, of which 12 were caught at first; the thirteenth (a countdown on a second open Warm-Up) showed a loose test, now tightened, and is caught.
- Forced colours: looked at, laptop and phone, Home, the list and the page.

First load, exact bytes (as written / as downloaded): off, the same as main's (SV-3's table). Switch on: signIn 432,146 / 137,161; studentHome 2,180,190 / 711,093; teacherHome 2,526,783 / 824,788. Home's own screen (18.9 KB as written) is loaded after, on demand.

## Reads with the switch on

The student's own Late Pass uses, once each time Home opens. The TEAMS answer is the one the page already asks for: no second call (tested).

## Seen, not changed here

- The "Warm-Up is active" toast says "9m remains" to a student whose plan hides countdowns. It is today's toast.
- On a phone that toast slides under the identity bar (known, slice 1c).
- In the rail, "Assignments" is wider than its box with large text or high contrast (the frame lane's).

## Not checked

As SV-3. Also: an open Late Pass, a live challenge and an open exit ticket on Home are proven in node or by the model, not in the browser; the goal slot is empty.

Pictures: `slice-patches/pictures/SV-4/`.
