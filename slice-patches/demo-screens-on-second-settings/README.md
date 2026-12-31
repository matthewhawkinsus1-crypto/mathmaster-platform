# The demo's own screens, cut again on the second settings release

**31 December 2026. Six patches, behind one switch that is off, and a seventh that is tests only. NOT APPLIED anywhere.** Emulators and made-up people only.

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
| tests | `07-the-browser-walk.patch` | `ec918b88880b8586162228ebb37ce5885359d4a27d24837b95b4025a68f5db3b` | `bb152b6fdfb060506d38c794ff41a3ba43f9ccd0` |

Take 01 to 06 together: the switch ledger is clean after 06, not after each one. The old patch 07 (a mistyped ID) is dropped, because the export's mend does its work.

## What changed in the cutting

- **The code of the six did not change.** The clashes were in `vite.config.js` (two lists that both grew: both kept), in one table of switches, and in ledger records.
- **`07-the-browser-walk.patch` is new here.** The walk was never on main. It teaches main's harness the third switch and a sign-in by token, and adds the command `test:demo-district-browser:emulator`. The walk now runs with every other district switch as shipped.

## The switch

`SCREENS_FOLLOW_DISTRICT` in `src/platform/district/browserCarriesDistrict.js`, off. It must be on before the demo's first visitor. Turning it on is a change of its own, on the owner's yes. Nothing here does it.

## The runs

| What was run | Result |
|---|---|
| The whole platform suite, on the tree after 06 | Running when this page was pushed; the figure follows |
| The tools' tests, same tree | The same |
| **The demo's browser walk**, switch on, two-district rules | 54 checks, 0 findings: the student's screens, every place of the teacher's classic and new views, a Practice Pass, a bell changed and saved |
| The rehearsal, on the tree after 07 | 13 of 13 |
| The two districts' walk that main already has | Passes with the changed harness |
| Bytes, switch off, `measure.mjs` (sign-in / student Home / teacher Home) | 137,746 / 667,382 / 788,058, change 0 / 0 / 0. 830 files, every one the same |
| Bytes, switch on | +308 / +918 / +1,107. Within the first-load budget |
| The switch ledger after 06 | Clean |

Main's new sentences since the old cut were also searched for the names of the tools the demo lacks. There is one, on the Google Classroom screen itself, which the demo does not have.

## Not run

- Safari, Firefox and a phone's size. The walk is Chromium at 1280 by 800.
- The sweep of the callables on this tree.
- A real sign-in with Google. The walk hands the teacher a token.
- Anything on a real project.
