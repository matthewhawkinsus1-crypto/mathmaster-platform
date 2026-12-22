# Patches from the teacher-view lane

Cut on main `c874fbe1d87fd1da27a9a654b16f88f609092950` (tree
`1fb6268768d277e16d63d7d7aa2ba56172a9791b`). Nothing here is merged or
deployed. P1 to P25 and the held flip are one stack: apply in order. X1 stands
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
| `P12-no-teams` | A district without TEAMS: the grade files page opens, and nothing new names TEAMS | P11 | `446e371f3422` |
| `P13-both-sections` | A lesson is "in TEAMS" only when every linked section has it | P12 | `1c937ea129b5` |
| `P14-home-fetch` | Nothing new to see: Home downloads the classic Home only when it draws a part of it | P13 | `db57aa564086` |
| `P15-ci-journeys` | Nothing: the new view's journeys in a CI job of their own | P14 | `65b72e275f67` |
| `P16-first-hour` | First clicks: classes to choose on the page, a note when Home runs another class, whole grid titles, no menus on paper | P15 | `86f4fdfa2c5d` |
| `P17-no-classes` | Before a class exists, Home, the one-class screens and the TEAMS tabs say so; a class with no bell times is named on Home | P16 | `a6eb3d3ca357` |
| `P18-math-tools` | Setup → Math Tools opens on the list, not on a tool that covers the menu | P17 | `4510a9944955` |
| `P19-owed` | Four more class settings listed; honest Grading card; "not started" matches its labels; no red for work not due yet | P18 | `8d5a52e306d5` |
| `P20-titles` | Conduct, Tests, Readiness and Accounts are titled as their tabs | P19 | `9eb5fd59c429` |
| `P21-switch` | An open screen takes the words, and Math Tools its opening tool, of the view it is switched to | P20 | `0d8d4bcda074` |
| `P22-teks` | The lesson review lists each question's TEKS, and names it beside the question previewed | P21 | `2754c43625eb` |
| `P23-motion` | "Opening…" has no animation where the system asks for less motion. Goes in with P16: without it one platform test fails | P22 | `e51f5537d52a` |
| `P24-no-class-words` | With no classes in hand, Class grid, Attendance, Points & passes and the TEAMS tabs say to reload, not that none exist; four checks the audit asked for | P23 | `ebee07ce89b6` |
| `P25-no-vendor-names` | Five sentences every district reads name no other product (three said TEAMS, two Google Classroom), in both views, Classic too. The owner's yes; the owner sees the bytes before it merges | P24 | `571dfd83d050` |
| `HELD-default-flip` | **HELD. The owner said not yet.** Visible to every teacher: the new view is the default; Classic is a saved choice | P25 | `8567a216197f` |
| `T1-tablet` | **Goes first.** An upright iPad: every screen starts at the top (it began 558px down), and the tabs are all in sight | main | `dbe91dc17490` |
| `X1-extension-names` | The browser extension names each screen as both views do | main | `d62f34e7ea2d` |

Every hunk that changes what a teacher already in the new view sees is boxed
(a) in the switch ledger and needs the owner's yes. No patch before the flip
changes a screen in Classic.

P3, P4, P5 and the held flip were cut again on 2026-12-22 (a Find word, and two
lines a test reads); checksums from before that are void. The held flip is always cut on
the last patch (now P25); every earlier copy is void.

The 26 patches were applied in order with `git am` on a clean checkout: every
tree matches this table. P1 to P21 also merge into main `4d3a1e29f` with no
conflict. With the reads lane's `TEACHER-SEES-OWN-CLASSES` only the test file
`tests/browser/teacherWorkflow/fixture.js` overlaps.

`T1-tablet` also applies on main `53cb8403c`. Its code applies under the stack
as it is; the ledger file for `teacherNext.css` is made by both T1 and P1, so
whichever lands second is cut again.

`P22-teks` and main `4d3a1e29f` both record a change to
`LessonPreflightModal.jsx`, so its ledger file conflicts there and only there;
the code merges by itself. Keep the records of both sides, then run
`node scripts/switch-ledger.mjs` to check.

Full platform suite on the held flip as cut on P24 (tree `a17e6a22138b`, all 24 patches in
it): 22,118 tests, 22,116 pass, 0 fail, 2 skipped. On main `32a5b9bb4` the
stack still merges with that one ledger file to combine; T1 and X1 apply.

First load, by content, as written and as downloaded, `P25-no-vendor-names`:

| Path | Before (P24) | After (P25) | Change |
|---|---|---|---|
| Sign-in | 423,015 / 131,888 | 423,015 / 131,888 | 0 / 0 |
| Student Home | 2,070,696 / 670,278 | 2,070,696 / 670,278 | 0 / 0 |
| Teacher Home | 2,417,058 / 780,252 | 2,417,050 / 780,250 | -8 / -2 |

Full platform suite on `P25-no-vendor-names` without the flip: 22,117 tests,
22,115 pass, 0 fail, 2 skipped. On main `3c11bfcef` a second ledger file needs
the records of both sides kept, `LiveClassMonitor.jsx.json`; the code merges.

Tried on main `3c11bfcef`: `T1-tablet` applies as it is (tree `7f7738a01cb6`,
its records regenerated and identical). `T1-tablet` plus P1 to P25, with both
sides' records kept in `LessonPreflightModal.jsx.json`,
`LiveClassMonitor.jsx.json` and `teacherNext.css.json`, is tree `7e71440e6271`:
ledger, lint, build and first load exit 0; 2,077 related tests pass, 0 fail.
