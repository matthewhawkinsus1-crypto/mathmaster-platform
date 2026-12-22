# Delivery: the "Hide grade" join (SV-2b-join-hide)

A grade hidden once is hidden on Home, Assignments and the assignment page too, and a phone's Home has "Hide" beside the grade, as the design draws it. Behind `NEW_STUDENT_VIEW`, off.

**It must land together with the frame lane's slice 2b:** `SV-3-3-hide-guard` fails on 2b alone, by design, and passes with this.

| | |
| --- | --- |
| File | `slice-patches/SV-2b-join-hide.patch` |
| sha256 | `7dcd9c134b97562ac73f98722be5deeae9ac85eb8dc0bdb733a614c0b4c5d8bd` |
| Goes on | tree `c83f8674ba3c6ba7e4dc530e43817e76c5b5901d` on `main` `53cb8403c`: my seven patches (SV-3-1 to SV-4-2b), then `05-A-on-SV-4` (83cf6c71) and `05-C` from the question frame lane at `34b83401a`, then 1c, 2a, 2b from the frame lane at `776ada462` |
| Tree after `git am` | `ac4629415f4063ce73bcf798b74c05546aab27a5` |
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
