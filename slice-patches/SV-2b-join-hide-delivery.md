# Delivery: the "Hide grade" join (SV-2b-join-hide)

A grade hidden once is hidden on Home, Assignments and the assignment page too, and a phone's Home has "Hide" beside the grade, as the design draws it. Behind `NEW_STUDENT_VIEW`, off.

**It must land together with the frame lane's slice 2b:** `SV-3-3-hide-guard` fails on 2b alone, by design, and passes with this.

| | |
| --- | --- |
| File | `slice-patches/SV-2b-join-hide.patch` |
| sha256 | `96080992f76fa1f6493951dc4fbadeba8b6c8bb35b061554f764aa3af86e0bd0` |
| Goes on | tree `4f773b67411a`: `main` `32a5b9bb4`, then rows 1 to 15 of the places lane's copy `b46c8e556` (SV-0, TV-1, T-1, my seven, `05-A`, `05-C`, 1c, 2a, 2b) |
| Tree after `git am` | `c231f248c63150493ebca3a978881ec8524eb0ca` |
| Then 2c, 2d on top | both apply; also after `SV-2f` on `main` `3c11bfcef` |
| Files | 12. No shared file (`App.jsx`, `lazyScreens.js`) and no frame file |

## Checks, on that tree

- Lint 0. Ledger exit 0 against `main` `32a5b9bb4`.
- Off build: with this and every later patch up to `SV-4-3`, 783 files, none differ from `main` `32a5b9bb4` with TV-1.
- `npm run test:platform`: 22,210 tests, **22,208 pass, 0 fail**, 2 skipped, exit 0.
- `tests/browser/newStudentViewScreens.mjs`: exit 0, **74 checks**. New: hidden with the keyboard on a phone's Home, then gone on Assignments and on an assignment's page, and Grades knows.
- Mutations, on the cut before: 4 of 4 caught (each screen not reading the choice; the button doing nothing).
- No new read. The choice is kept for the visit and by student; a reload shows grades again (the frame lane's file says why).

## A choice made here

A laptop's Home masks its numbers but has no button of its own: the design puts the laptop's on Grades.

Pictures: `slice-patches/pictures/SV-2b-join/`.
