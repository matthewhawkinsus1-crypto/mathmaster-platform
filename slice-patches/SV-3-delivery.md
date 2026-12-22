# Delivery: slice 3 of the student view build (SV-3)

The Assignments list and the assignment page. Behind `NEW_STUDENT_VIEW`, which stays **off**.

## Lines in shared files (for the integrator to sequence)

- `src/App.jsx`: 2 folded prop spreads, on `<AssignmentsCenter>` and on the assignment result.
- `src/app/lazyScreens.js`: one import and one folded `if`.
- `tests/platform/appShellSplit.test.mjs`: one exact row, naming that import (the list of eager imports is exact, not loosened).
- `scripts/lib/ciAreas.mjs`: one row for the browser driver. **`.github/workflows/student-runtime-browser-gates.yml` needs a step beside line 666:** `node tests/browser/newStudentViewScreens.mjs`. Not in this patch.
- No frame file is touched.

## The patch

| | |
| --- | --- |
| File | `slice-patches/SV-3-on-c874fbe1d.patch` |
| sha256 | `7d338abf75b65ffbd178b8cba56ecb8d12785c2a5e98d550fd52f7308c583132` |
| Base | `main` `c874fbe1d87f` |
| Tree after `git am` | `f9032a41085f3c52c5bc90a6d01b8d18c70e1cba` (checked in a fresh worktree) |
| Files | 29 |
| New server functions, rules changes | none |

## The gate, on that tree

- `npm run lint`: exit 0. `node scripts/switch-ledger.mjs --base c874fbe1d87f --head HEAD`: **exit 0**.
- **Off build against main's exact build: identical, 783 files** (`diff -r`).
- `npm run test:platform`: **still running**; this line will be filled in with its real result.
- `tests/browser/newStudentViewScreens.mjs`: exit 0, **45 checks**: nine cases (laptop, tablet, phone, small phone, 200% text, dark, six accommodations), the keyboard and a Late Pass. The accessibility audit finds nothing.
- Mutations: 13 of 13 caught.
- `npm run budget:exact`: within baseline.

First load, exact bytes (as written / as downloaded, gzip 9):

| Path | main, and this patch (off) | main, switch on | this patch, switch on |
| --- | --- | --- | --- |
| signIn | 431,525 / 136,885 | 431,932 / 137,062 | 432,062 / 137,116 |
| studentHome | 2,173,768 / 707,522 | 2,176,600 / 708,732 | 2,179,220 / 709,930 |
| teacherHome | 2,520,360 / 821,217 | 2,523,192 / 822,431 | 2,525,813 / 823,636 |

Off, nothing is added. On, the screens themselves load when opened; the added bytes are the mount and small shared files. The switch-on figures were measured before the last fix (one rule in a stylesheet that is not in the first load, and its test).

## Reads with the switch on

The student's own Late Pass uses and the class's Late Pass policy, both already allowed to a student: when Assignments opens, and on a closed assignment's page.

## Not checked

The deployed rules or functions (the harness's stand-ins only); a real Chromebook or phone; a real screen reader; Playwright here is 1.63.0, CI's is 1.55.0. The browser harness has no answers service, so solutions after a Late Pass are proven in node with the real `ReviewMyWork`, not in the browser. Held grades are proven in node, not in the browser.

Pictures: `slice-patches/pictures/SV-3/`, laptop and phone, light and dark.
