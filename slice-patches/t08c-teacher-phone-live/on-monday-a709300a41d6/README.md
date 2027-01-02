# Lane C on Monday's end tree `a709300a41d6`

For after Monday. Every layout is OFF (`TEACHER_PHONE_LAYOUT` is false). `git am`, in this order.

**First, lane A's five:** `slice-patches/t08-teacher-phone/on-monday-a709300a41d6/` on `claude/lane-t08-teacher-phone`, end tree `a95d77f4fdf6`. Then:

| File | sha256 | Tree after | What | The owner's label |
| --- | --- | --- | --- | --- |
| `C1-FILES` | `4b9ea133e7cc` | `aa5e4c5378c1` | Files (CSV), shorter | LC3 |
| `C3-CLASS-PAGE` | `3c0651375133` | `f93720bfb8f1` | the Class page | LC4 |
| `C4-ATTENDANCE-CONDUCT` | `2f832ba6a444` | `b412b004f1e9` | Attendance and Conduct | LC4 |
| `C5-LIVE-CHALLENGE` | `239da8357fdb` | `6e3b6fc00e28` | Live Challenge, the teacher's side | LC4 |
| `C6-TEAMS` | `73ef632b43b7` | `8d94f19c21b6` | the other five TEAMS tabs | LC4 |
| `C7-SETUP-AND-FAMILIES` | `4d7b17ddaf94` | `aedfdff278bd` | Schedule's courses, Class settings, Accounts; Families | LC4 |
| `C7B-CHECKS-TESTS-ONLY` | `2741c7c077e9` | `e3e70179e0d2` | tests only | none |
| `C7C-ONE-CLOCK-TESTS-ONLY` | `d9926d2483cf` | `cebe1e85fc70` | tests only | none |
| `C8-LIVE-ROOM` | `f6ed1e7528b3` | `747d24db72bb` | the Live room, the class first. Changes `src/TeacherHome.jsx`: **the integrator's word** | LC1 |
| `C9-FILES-FOLDED` | `e43a425cd8c7` | `80be88c2dca6` | NEW. Files with "All classes": each class one line, opened by a tap. **On a recommendation, not yet the owner's** | LC2 |

Apart, each on `a709300a41d6` itself, **no switch**; the same files and sums as in the folder above:

| File | sha256 | Tree after | The owner |
| --- | --- | --- | --- |
| `CONDUCT-CLASS` | `75bf83ade041` | `130372fa030f` | CF1: yes |
| `RESTORE-CLASS` | `841f023182ea` | `77d793deb09e`; after Conduct's `f5a9ed8f551f` | CF2: yes |
| `LC5-TWO-FAULTS-NOT-APPLIED` | `1f00bab474c1` | `79d30a00be9d` | LC5: not yet asked |

In any order with the rest: all of it together is `17282b94501b`.

## What changed in the cut

- C1, C3 to C6, C7B, C7C: the same lines as on the launch line.
- **C7:** on this tree Accounts would have had no phone layout at all. Its stylesheet knew a student's line by a mark that only the launch line has (`data-sign-in-row`, from the set-up codes). It now knows it by the line about the district ID, which both have. Seen by its own browser check.
- **C8:** the same code; only the line of imports differs, because `TEACHER_FIRST_DAY` is not on this tree.
- Two tests of lane A's read a part of the build's settings that this tree does not have; cured in lane A's own files.

## Run on this base

| Check | Result |
| --- | --- |
| Off: the build of C8's tree and of C9's | the base's, byte for byte; first load 138,086 / 669,577 / 760,636, change 0 / 0 / 0 |
| LC5, Conduct, Restore: first load | 0 / -1 / -1; 0 / 0 / 0; 0 / -1 / -1 |
| Switch ledger, after each file and in one step (also with LC5, Conduct and Restore) | 0 |
| Near unit tests on the tree of C9 | 1,014 of 1,014; lint 0 |
| Browser, sealed rig, on the tree of C9 | Files 39, Files folded 37, Class page 23, Attendance and Conduct 54, Live Challenge 59, TEAMS 37, Setup and Families 85, the Live room 68, pages keeping their own layout 33: all pass |
| Browser, each on its own tree | LC5 22, Conduct 10, Restore 6: all pass |
| Breaks by hand of what is new (C9 eight, C7 one) | nine, all red |
| The whole suites | running: see `docs/handoffs/lanes/t08c-teacher-phone-live.md` |

Not run: CI's other browser jobs, the emulator suites, any engine but Chromium, a real phone. C9's browser check is in no CI job yet.

Pictures: `../pictures/`. LC1 `live-before-after.jpg`, LC2 `files-folded.jpg`, LC3 `files-before-after.jpg`, LC4 `live-day-new.jpg` and `teams-setup-families-new.jpg`, LC5 `two-faults-before-after.jpg`. All but LC2's were taken on the launch line.
