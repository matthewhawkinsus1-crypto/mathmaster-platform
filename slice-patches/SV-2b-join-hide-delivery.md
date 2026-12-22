# Delivery: the "Hide grade" join (SV-2b-join-hide)

A grade hidden once is hidden on Home, Assignments and the assignment page too, and a phone's Home has "Hide" beside the grade, as the design draws it. Behind `NEW_STUDENT_VIEW`, off.

**It must land together with the frame lane's slice 2b:** `SV-3-3-hide-guard` fails on 2b alone, by design, and passes with this.

| | |
| --- | --- |
| File | `slice-patches/SV-2b-join-hide.patch` |
| sha256 | `20f3a7acab87270962b2c58009e14e46a2118145a4cc3969b50a0122699df6b8` |
| Goes on | the frame lane's 2b tree `99732e7a9c2e93832d6a3fc8a606c2f6bbed75ef` (`claude/lane-student-view-frame` at `776ada462`, on `main` `53cb8403c`) |
| Tree after `git am` | `8ee4a975a10f8046962147fd5d744899da246480` |
| Then 2c, 2d on top | both apply; trees `e87fd5e88866dea9bc8da4fc757a57cf1e256767`, `51049540110f0b745573655fd613a6460c8dc31b`; ledger exit 0 after each |
| Files | 12. No shared file (`App.jsx`, `lazyScreens.js`) and no frame file |

## Checks, on that tree

- Lint 0. Ledger exit 0 against `main` `53cb8403c`.
- **Off build: identical to 2b's own.** 2b's is not identical to main's: slice 2a moves an existing part, as the frame lane's page says. This join adds nothing to that.
- `npm run test:platform`: **22,172 pass, 2 fail, 2 skipped**, exit 1. Neither failure comes from this patch: `staarShell.test.mjs` ("the workspace hands only a STAAR section to the screen") and `workViewOpenerCover.test.mjs` ("the sweep fails a phone question left without room") pass on slice 4 and fail from `05-A` on, with or without this. Both look for source text that `05-A` changed; the question frame lane has been told. **Not sent to the audit until this is green.**
- `tests/browser/newStudentViewScreens.mjs`: exit 0, **73 checks**. New: hidden with the keyboard on a phone's Home, then gone on Assignments and on an assignment's page, and Grades knows.
- Mutations: 4 of 4 caught (each screen not reading the choice; the button doing nothing).
- No new read. The choice is kept for the visit and by student; a reload shows grades again (the frame lane's file says why).

## A choice made here

A laptop's Home masks its numbers but has no button of its own: the design puts the laptop's on Grades.

Pictures: `slice-patches/pictures/SV-2b-join/`.
