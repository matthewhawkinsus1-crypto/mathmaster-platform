# The demo's own screens, cut again on the second settings release

> **HELD, 31 December 2026. Do not take the browser walk (07) or the CI change (10), nor the rehearsal that lands with them, below.** The audit found faults in them. They are mended, and will be cut again once the whole suite is clean on the mended tree.

**31 December 2026. Six patches, behind one switch that is off, and a seventh that is tests only. Then the switch (08), ready and held, and the two checks in CI (10), ready. NOT APPLIED anywhere.** Emulators and made-up people only.

With the switch off, the built site is the same as its base, file for file (830 files). With it on, a demo teacher and a demo student see no tool the demo does not have. The current district's people see what they saw.

## Order

| Order | Patch | sha256 | Tree after |
|---|---|---|---|
| base | main `06614a7ee2e2` merged with `a1962d8f28ff` (pull request 1041) | | `64c2a6711931` |
| base | the export's mend, `export-complete-beside-a-wrong-guess-4.patch` | `3563b7eaab0c5015fd76864999abdcd87078fd337e852c0b81108977e05783f8` | `7c44656eaaad` |
| 1 | `01-the-demos-own-screens.patch` | `f079f62eb11a3628eabedb06e427f68c13e617c154d2a0f2d737da6e09e6eced` | `e94f73c2c31e` |
| 2 | `02-no-word-of-a-tool-the-demo-lacks.patch` | `24b329cb05f124bb4c6db46bbebe55b2f5be509ff5548bec234b81a14378e1a0` | `b182ee9f2569` |
| 3 | `03-no-word-of-them-on-a-teachers-screen.patch` | `b26e02a2990e3175e8ca65f97ef9cad5ebbe853de51b483098735f951c96d539` | `7a9e8ea68334` |
| 4 | `04-the-last-three-sentences.patch` | `94e6ef56e8e83df4c69cbd0ef447c1cad0bd2d5cf0c6b3a9d5a0b6b5fd169af6` | `8c046a369b61` |
| 5 | `05-a-limit-on-the-students-wait.patch` | `9ca3a263da23e295462df3930010fb0d358117e802e3a45bc28560cb333404bd` | `dd781dbce9ea` |
| 6 | `06-the-second-student-keeps-the-page.patch` | `2196b4c5ee6815e6d2b09390a5e7a7b3ad1f4a214fbb40a2fe7e571f95d7aa77` | `db55d10eeaa33b080e758a59008a90ad4b281774` |
| tests | `slice-patches/demo-rehearsal-on-main/01-the-rehearsal-on-main.patch` | `961284656d286d91c945446acf5c40a24239eb37d8b3d4587bf76825b874388c` | `0fc21e5a85cf` |
| tests | `07-the-browser-walk.patch` | `08f2c1abd2a175efa73bcdc86212c994d38a249143416b780e86e1d7c3bbeb12` | `633df342c11da89451ea3a1d16b8ec3e8fb6aee5` |

Take 01 to 06 together: the switch ledger is clean after 06, not after each one. The old patch 07 (a mistyped ID) is dropped, because the export's mend does its work.

### After those

| What | Patch | sha256 | Tree after |
|---|---|---|---|
| **the switch**, held | `08-turn-the-screens-on.patch` | `9e098ac10dbd52955baaf982a0bd916fc6e8b5fb974838dfc1fa93c6eb0ff486` | on the tree after 06: `4e349d3b3a50`; after 07 and 10: `bf5d380e291a` |
| **the two checks in CI** | `10-the-two-checks-in-ci.patch`, after 07 | `2a2d420893ff6d9a6968061a21381193fd56d14b1ff028600b28e5a845b980b7` | `0ac3811740425b952974640f39b94068855813a5` |

**The rehearsal, 07 and 10 land together or not at all.** Two of main's tests require that every rehearsal and every browser walk is run by CI. With the rehearsal or 07 and no 10, both tests fail, and they are right to. 10 changes the workflow. The owner said yes to the three together on 31 December 2026 (Q904). They wait for the audit and for his merge.

10 adds a step for the rehearsal (limit 10 minutes) and one for the walk (limit 20 minutes), and raises that job's limit from 60 to 80 minutes.

There is no 09 any more: the walk at other sizes is now inside 07.

## What changed in the cutting

- **The code of the six did not change.** The clashes were in `vite.config.js` (two lists that both grew: both kept), in one table of switches, and in ledger records.
- **`07-the-browser-walk.patch` is new here.** The walk was never on main. It teaches main's harness the third switch and a sign-in by token, and adds the command `test:demo-district-browser:emulator`. The walk now runs with every other district switch as shipped.
- **07 was cut a second time.** It now walks at any size (`DEMO_DISTRICT_VIEWPORT=390x844`), and it waits for a place to open before it reads that place's tabs. On a busy machine it had once read the tabs of the place before. One count in `tests/tools/runCiPlanLocally.test.mjs` goes from 6 walks to 7.

## The switch

`SCREENS_FOLLOW_DISTRICT` in `src/platform/district/browserCarriesDistrict.js`, off. It must be on before the demo's first visitor. **08 turns it on. HELD: the owner's yes is asked by number and not yet given.** One line of code changes; the rest is its test, the table of switches, four comments that said "off", and the ledger record (box a). The undo is a release with it off.

For the current district no screen, word or server answer changes. Its people download a little more on the first load: 308 bytes at sign-in, 918 on student Home, 1,107 on teacher Home.

## The walk at other sizes, switch on

| Size | Checks | Names a tool the demo lacks | Cut off sideways |
|---|---|---|---|
| 390 by 844, as a phone with touch | 54, 0 findings | nothing | nothing |
| 1366 by 768 | 54, 0 findings | nothing | nothing |

The first way of looking for cut-off content was blind: the app's page itself cuts what is too wide, so it never scrolls sideways. The way in 07 now finds what lies past the edge and boxes that cut their own contents, and was tried on planted faults of both kinds. Wide tables on a phone scroll inside their own box and are not counted. Pictures of every demo screen on the phone were also looked at.

## Found on the way, not mended

**Mended since in [demo-calendar](../demo-calendar/README.md), behind its own switch.** The Pacing screen tells a demo teacher "2026-27 district calendar is active". The calendar is the current district's, built in for everybody (`functions/shared/schoolYearCalendar.mjs`). It names no district. But it times the demo's lessons, and the demo's own saved pacing reads "saved, but not in use". This is main's behaviour for any second district, not something these patches do.

## The runs

| What was run | Result |
|---|---|
| The whole platform suite, on the tree after 06 | 25,107 tests: 25,105 pass, 0 fail, 2 skipped |
| The tools' tests, same tree | 2,165 of 2,165 |
| **The demo's browser walk**, switch on, two-district rules | 54 checks, 0 findings: the student's screens, every place of the teacher's classic and new views, a Practice Pass, a bell changed and saved |
| The rehearsal, on the tree after 07 | 13 of 13 |
| The two districts' walk that main already has | Passes with the changed harness |
| Bytes, switch off, `measure.mjs` (sign-in / student Home / teacher Home) | 137,746 / 667,382 / 788,058, change 0 / 0 / 0. 830 files, every one the same |
| Bytes, switch on | +308 / +918 / +1,107. Within the first-load budget |
| The switch ledger after 06 | Clean |

Main's new sentences since the old cut were also searched for the names of the tools the demo lacks. There is one, on the Google Classroom screen itself, which the demo does not have.

## Not run

- Safari and Firefox, and a real phone. The walks are Chromium at 1280 by 800, 1366 by 768 and 390 by 844.
- The sweep of the callables on this tree.
- A real sign-in with Google. The walk hands the teacher a token.
- Anything on a real project.
