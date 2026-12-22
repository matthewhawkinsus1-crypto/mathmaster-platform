# Delivery: the "Hide grade" join (SV-2b-join-hide)

A grade hidden once is hidden on Home, Assignments and the assignment page too, and a phone's Home has "Hide" beside the grade, as the design draws it. Behind `NEW_STUDENT_VIEW`, off.

**It must land together with the frame lane's slice 2b:** `SV-3-3-hide-guard` fails on 2b alone, by design, and passes with this.

| | |
| --- | --- |
| File | `slice-patches/SV-2b-join-hide.patch` |
| sha256 | `96080992f76fa1f6493951dc4fbadeba8b6c8bb35b061554f764aa3af86e0bd0` |
| Goes on | tree `4f773b67411a`: `main` `32a5b9bb4`, then rows 1 to 15 of the places lane's copy `b46c8e556` (SV-0, TV-1, T-1, my seven, `05-A`, `05-C`, 1c, 2a, 2b) |
| Tree after `git am` | `c231f248c63150493ebca3a978881ec8524eb0ca` |
| Then 2c, 2d on top | both apply; trees `cd5bf1ee1674deaaec42cbc80f2676ae3c1c561a`, `967c68fa85294ec589f76ed34e7f629aca091b15` |
| Files | 12. No shared file (`App.jsx`, `lazyScreens.js`) and no frame file |

## Checks, on that tree

- Lint 0. Ledger exit 0 against `main` `53cb8403c`.
- **Off build: identical to 2b's own.** 2b's is not identical to main's: slice 2a moves an existing part, as the frame lane's page says. This join adds nothing to that.
- `npm run test:platform`: **not run yet on this cut.** The cut before it had 2 failures, both from the old `05-A`; its lane says the new one passes them.
- `tests/browser/newStudentViewScreens.mjs`: exit 0, **74 checks**. New: hidden with the keyboard on a phone's Home, then gone on Assignments and on an assignment's page, and Grades knows.
- Mutations, on the cut before: 4 of 4 caught (each screen not reading the choice; the button doing nothing).
- No new read. The choice is kept for the visit and by student; a reload shows grades again (the frame lane's file says why).

## A choice made here

A laptop's Home masks its numbers but has no button of its own: the design puts the laptop's on Grades.

Pictures: `slice-patches/pictures/SV-2b-join/`.
