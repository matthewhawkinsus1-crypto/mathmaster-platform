# Delivery: today's Home on demand (SV-4-3-home-on-demand)

With `NEW_STUDENT_VIEW` on, a student downloads only the Home they are shown, not both. Off, the build does not change.

**It goes last, after the places lane's slice 6.** Cut straight after slice 4 it made the frame lane's 2b clash on neighbouring lines; cut last, no other patch has to be cut again.

| | |
| --- | --- |
| File | `slice-patches/SV-4-3-home-on-demand.patch` |
| sha256 | `3049886fa1c198fbd0afaaed371e0ef223c6cd01d2a7c8cc880fb06f9ce71cdc` |
| Goes on | the whole stack: tree `abe1797c3e67cf348fabec4b1a5cb06f1f901d0c` (the places lane's combined copy, on `main` `53cb8403c`) |
| Tree after | `877dba8e213e9c04ae7661a4e5261dd2fb7b91e1` |
| Shared files | `vite.config.js` (an import, and one alias that exists only with the switch on), `src/App.jsx` (one folded statement added, one spread shortened), `src/app/lazyScreens.js` (Home's lines in the folded block; one folded test) |

**The places lane's newer slice 6 needs `base-SV-4-3-on-SV-6.patch` from their branch (`e5db656de`)** in place of this file: the same patch without the old Rewards line. This lane cuts the final one once the new `05-A` is up.

## How it works

App.jsx keeps its import of today's Home. With the switch on, `vite.config.js` resolves that one import to a small file that hands over both Homes, each loaded when drawn. A plain fold in App.jsx does not work: today's Home stayed in the first load, and 11 bytes were left behind with the switch off. Both were tried.

The places lane's three points:

1. **The handover leaves `StudentDashboardView.jsx`.** That file is `main`'s again.
2. **A device not opted in** still gets today's Home. Its code is asked for the moment sign-in names the student, before their record, class and work are read.
3. **Switch off,** the build is identical with and without this patch (`diff -r`), and identical to `main`'s when the patch is put straight after slice 4. On the whole stack it differs from `main`'s only as slice 2a already does.

## Student Home's first load, switch on, whole stack

| | Before | After | Limit |
| --- | --- | --- | --- |
| Downloaded (gzip) | 712,476, over by 2,849 | **697,452, under by 12,175** | 709,627 |
| As written | | 2,138,939 | |

With the switch off, before and after: 707,529 downloaded, 2,173,760 as written.

## Checks, on that tree

- Lint 0. Ledger exit 0 against `main` `53cb8403c`.
- `npm run test:platform`: **22,195 pass, 4 fail, 2 skipped**, exit 1. None of the four comes from this patch; each fails without it. `staarShell` and `workViewOpenerCover` start at the old `05-A` (fixed in the question frame lane's next cut). `pathHorizontalViewportLock` and `studentOpenPaths` start at the places lane's `SV-6-2-mount`; that lane has been told. **To be run again on the final stack.**
- Browser: `newStudentViewScreens.mjs` 75 checks. New: an opted-in page fetches the new Home and not today's; a page not opted in, the reverse. Other lanes' on this tree: BarText 12, Frame 70, Grades 87, Places 302, no failure in any. Question: 161 pass, 1 fails: "Tips, in Notes" (Tab never reaches "Next note"). It fails 3 of 3 with this patch and 3 of 3 without, and from `05-A` on, so it is not this patch's: `main` renamed that button "Next tip" and the old `05-A` check looks for the old name. The question frame lane has corrected it in their next cut.
- `tests/platform/studentHomeOnDemand.test.mjs` holds both sides: off, today's file in the first load and no alias; on, nothing in the first load reaches it; every test config that turns the switch on makes the same swap; which Home is asked for; and a frame that never arrives still ends on today's Home. Mutations: 6 of 6 caught.

## To know

- **Anything that turns the switch on by defining `globalThis.__NEW_STUDENT_VIEW__` itself must add the alias too** (one line; the harness shows it). Changing the constant in `newStudentViewSwitch.js` does both.
- "Back to Home" no longer shows in Home's own "could not load" message: it led nowhere.
- **Not measured:** the time to today's Home on a device not opted in, on a real network. It is now a second download, started early.
