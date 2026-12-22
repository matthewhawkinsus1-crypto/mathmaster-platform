# Patches from the teacher-view lane

Cut on main `c874fbe1d87fd1da27a9a654b16f88f609092950` (tree
`1fb6268768d277e16d63d7d7aa2ba56172a9791b`). Nothing here is merged or
deployed. P1 to P11 and the held flip are one stack: apply in order. X1 stands
alone on main. Checksums: `SHA256SUMS`.

| Patch | What a teacher in the new view sees | Applies on | Tree after |
|---|---|---|---|
| `P1-parity` | Home names students on no roster; To review reads real sessions and lists completed actions; the account menu shows the build | main | `fdad2ea54664` |
| `P2-attendance` | Class → Attendance: one screen, one vocabulary, Resolve check-in | P1 | `712e56764835` |
| `P3-class-settings` | Setup → Class settings: every per-class setting, and where it is | P2 | `e7d6aa968abc` |
| `P4-plan` | Assignments and Library share one filter; Repair Center is a button; no internal badges | P3 | `480aaccc1e35` |
| `P5-phone` | A compact lesson strip; controls big enough to tap on a phone | P4 | `1d344e0a6df6` |
| `P6-routes` | TEAMS → Routes & make-ups: one short line a lesson, with a search and a filter | P5 | `c98a00fa5114` |
| `P7-files` | TEAMS → Files (CSV): a lesson the sync has in TEAMS says so, and is counted apart | P6 | `32bf934d5303` |
| `P8-held-recoveries` | Grading → To review lists held Recoveries by name, with the reason | P7 | `67bdde94d6d7` |
| `P9-who-and-why` | Home: "See who" opens who needs a check, and why, under its line | P8 | `e5e5840e8bac` |
| `P10-tidy` | Shorter gradebook rows; Tests and Mastery read from the left with their controls drawn | P9 | `e4197aeae14b` |
| `P11-full-load` | Nothing: the test harness at 8 classes, 170 students, 110 lessons | P10 | `3d861d2f8bf4` |
| `HELD-default-flip` | **HELD. Needs the owner's yes; visible to every teacher.** The new view is the default; Classic is a saved choice | P11 | `1db2efd24f0e` |
| `T1-tablet` | **Goes first.** An upright iPad: every screen starts at the top (it began 558px down), and the tabs are all in sight | main | `dbe91dc17490` |
| `X1-extension-names` | The browser extension names each screen as both views do | main | `d62f34e7ea2d` |

Every hunk that changes what a teacher already in the new view sees is boxed
(a) in the switch ledger and needs the owner's yes. No patch before the flip
changes a screen in Classic.

P3, P4, P5 and the held flip were cut again on 2026-12-22 (a Find word, and two
lines a test reads); checksums from before that are void. The held flip was cut once more to sit on P11
(`4967fa9c…`, `69f918d4…` and `cb0bf96e…` are void).

`T1-tablet` also applies on main `53cb8403c`. Its code applies under the stack
as it is; the ledger file for `teacherNext.css` is made by both T1 and P1, so
whichever lands second is cut again.
