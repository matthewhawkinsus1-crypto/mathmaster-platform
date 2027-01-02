# The five demo and calendar groups, on the Monday candidate

**1 and 2 are on main since 2 January 2027, 05:54 UTC** (pull request 1047, main `17db22045680`, tree `c54a79ac1c45`). The switch is off. CI was green: the rehearsal took 2.4 minutes of its 10, the walk 8.5 of its 20. **3, 4 and 5 are NOT on main.** They apply on the closed list's end tree `261cd45ad920` in the order 3, 4, 5, same patches, ledger clean: `e9a9ff653190`, `fb2eab748795`, `11b3e1ce4fb6`. No run was made there. 5 waits for the owner's own yes.

What follows was written before that.

**31 December 2026. A trial. NOT APPLIED anywhere, and every run is clean on `ff3247690ee7`, with the older 2. With the 1 before this one and the new 2 they are clean on `6c4f70ce365e`. **With 1 and 2 as they are now they are clean on `9ad985cba5cf`** (1 January). With all five, the new 5 included, they are clean there too. **With 1 and 2 they are clean on the list as it stands now, `d2be595a9ad9`.** With all five they are not run there. Audit four (31 December): TAKE for all five, with the older 2, read on `67103424fd19`, if the whole run, the rehearsal and the walk come out clean. The new 2: TAKE too, read on `6c4f70ce365e`, if the whole suite is clean. The owner said yes to 1 and 2 riding Monday, if their runs on the last tree are clean in time (Q943). 5 waits for a yes of its own.** One patch for each pull request. Each merge and each turning on is the owner's.

**The list is closed (1 January, 22:02 UTC).** `slice-patches/monday-candidate/FINAL-LIST.tsv` on `claude/lane-support-records`: 1 and 2 are pull request 5, on `6ecee9686ed9`, and give `6e79e55da89c`. **Every run is clean there.** What the list gained after `d2be595a9ad9` is in test files only. Pull request 1 must be on main first: without its `main-9` the walk fails at its first page with the Playwright version CI uses (1.55).

**One browser script changed after that (`main-11`, 22:14 UTC):** 1 and 2 now go on `479508cc1cf6` and give `974a2b95316f` and `84612a4ee9f8`, same patches, ledger clean. On `84612a4ee9f8` the walk is clean again at both sizes and with Playwright 1.55, 54 checks each, and so are the 3,407 platform tests in the files that read the browser scripts. The whole suite was not run again there, as the integrator asked. The table below is for the tree before it.

**One more browser script after that (`19c`, 2 January):** 1 and 2 now go on `3198cd74be39` and give `260d1ba97f53` and `63ade0af969a`, same patches, ledger clean. The walk does not open that script and was not run again. Pull request 1 is on main, with the tree the list names.

**Then `19d` (2 January), a workflow file and its test:** 1 and 2 go on `e4135329d192`, and 2 gives `c54a79ac1c45`, same patches, ledger clean. Not walked again; the tests that read the workflows were run there.

**Which tree, before that.** The candidate's provisional last list (`slice-patches/monday-candidate/PROVISIONAL-LIST.tsv` on `claude/lane-support-records`) ends at `7f01064137d2`, which is `d2be595a9ad9` with 1 and 2 on it (1 January: a keypad patch and a look-alike set joined, Q947 and Q948; all five here apply unchanged). Its last word comes on Friday 1 January after 18:00 UTC, and the runs are made there again. On that list the new student view's patch 19 mends the same test page as 2 did, another way, so **2 is cut again on top of it** (31 December, evening). 3, 4 and 5 apply unchanged. **1 is cut again too (1 January):** a teacher signs in though the question of their screens fails; audit four: TAKE, read on `9ad985cba5cf`, if the runs there are clean. 3 and 4 still apply unchanged. **5 is cut again** (1 January, below) audit four: TAKE, on the owner's yes, if its own runs are clean; it is not for Monday. The table below is for that tree. If 19 is left out, use the 2 in `if-the-views-19-is-left-out/`, the one that was audited (`8956f9d5b009`).

**The trees before it**, with that older 2, all with no clash and a clean ledger:

First cut on tree `5f558bb623485f91f6c65d768fe6d37de14cbbbc` (its order: `slice-patches/monday-candidate/README.md` on `claude/lane-support-records`). They apply unchanged on `306c72450330` too, which is that tree plus its own mend 0012.

**On the candidate's second pass, tree `67103424fd19` (31 December): the same five patches, the same sums, no clash.** No file of theirs is one the second pass changed, and the switch ledger is clean after each. Trees after 1 to 5: `64ce6e1fd9d6`, `34d10c29d3b1`, `1e2d621f261e`, `a2c1d60644ef`, `7ba389e80c41`. 5 can also go straight after 2 (`23948ff89857`), with 3 and 4 after it to the same last tree.

**After it, end tree `ff3247690ee7`** (two browser checks of its own differ, no file of these five). If its 0009 is left out it is `04376e83b934`. The same five apply on both with no clash, and the ledger is clean after each:

| Trees after | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| on `ff3247690ee7` | `c34bab70b762` | `bba8cb069317` | `9e6a4a106ec9` | `202ab4577c5f` | `a1b4d98a352b` |
| on `04376e83b934` | `e6a2ed888b82` | `b07ea5491b27` | `e37a65c87873` | `1ec993fe8c51` | `7ca1626fe313` |

**With 1 and 2 on `ff3247690ee7` every run is finished and clean** (the table below). With all five they are too. Nothing more is run on `04376e83b934`.

## The patches, on `6ecee9686ed9`

| Order | Patch | sha256 | Tree after |
|---|---|---|---|
| 1 | `1-the-demos-own-screens.patch`, switch off | `90023b582ba53e8a03dd801b1372303572ec4fb3c21d311c8653c7555f09060d` | `666f975b301b1b71ddf7181ca0e3470bc8a1f6e3` |
| 2 | `2-the-rehearsal-the-walk-and-ci.patch` (tests and the workflow, Q904) | `ec4b8d92ce1a51ba3cf5305ff9536c16447641318e2eb617c61bc1436485c69f` | `6e79e55da89c4dcd9fe5fbbe939e58d179ec2c04` |
| 3 | `3-the-built-in-calendar.patch`, switch pair off (Q907) | `840c070604a6578e49969073ff735e31d8cc474a23a2fcf467ade5932482bef5` | `cbb20811e80b5f55d1f8f0c7dc0be3f367caafd1` |
| 4 | `4-a-districts-own-calendar.patch`, switch off (Q908) | `e4ceeb6a98e932953dff98923e181b616fc38790e1cdfdb3fad651e9f1a30272` | `a0bbf3f96aa98b0a656e754d05d0dc9a8e1aa5b1` |
| 5 | `5-turn-the-screens-on.patch`, its own yes | `0f123f748f8b19bc583fa09930aadc9c0c8cfd90f5c6d83be0239eea01bf4727` | `eeb706ac80902d2617b2d02d9c6a2fff12fddc68` |

Each is one change with its ledger records joined: the switch ledger is clean for each against the tree before it.

**Live with every switch off:** in 1, the sign-in asks one more question on the server; for the current district its answer is the same. In 4, the nightly answer-history job reads every page, and if it stops at its limit it logs a warning and says so in the run's record. Each pull request must say so.

## What is new against the audited patches

- **1: the new student view has a tab "Report card (TEAMS)".** Monday makes that view every student's start, and the demo has no TEAMS. With the screens' switch on, a student whose district has no gradebook sync no longer has the tab.
- **1: the question at sign-in never stops a teacher** (cut again, 1 January). Asked with the switch off too, it was guarded for a student and not for a teacher: a failure would have refused the sign-in. Now the teacher is answered as before. Two tests, both red without the guard. No failure was found for the current district: 36 sign-ins with and without the patch differ only in what a demo teacher is told.
- **2: the walk now sees the screens that ship.** Its test page knew only the district switches, so it drew today's student view and passed. It now takes every other switch from the app's own build, opens each Grades tab, and uses the guarded browser that Monday's set asks for. Without the mend in 1 it fails on that tab. **Cut again on the view's 19:** its helpers `signedInHere`, `STUDENT_HOME` and `logOutHere` stay as they are and the walk uses `signedInHere`; my own helper is gone; `REAL_RULES_AS_BUILT` stands on top of 19's lines in the test page's settings.
- **4: a test, and the job's record** (cut again after the audit). One test of `answerHistoryYearByDistrict.test.mjs` failed on the candidate, which now records each scheduled run: the test read that record's own warning. It now stands the record in as off, and still goes red without the job's warning. And when a night ends on its limit, the run's record says `more`.
- **5: Grades never asks for a TEAMS grade where the district has no gradebook sync** (cut again after the audit). Before, a dropped connection showed a demo student "Your TEAMS grade did not load", in today's Grades and the new one. One mend in `useMyTeamsGrades.js`, for both, and a test that goes red without it. **The demo's screens must not be turned on by an older cut of 5.**
- **5: a demo teacher whose question failed sees no connected tool** (1 January, the integrator's ruling), as a student already does. Before, they would have had the current district's screens, TEAMS included. One function, `screensFor`, decides for both; a test goes red without it. Walked in no browser: the walk does not make that question fail for a teacher.
- **Joined by hand:** the switch's comment in `lessonLinksPreflight.js`, the page of what changes with every switch off, and ledger records.
- Nothing else changed.

## Checks so far

| What | Result |
|---|---|
| Switches off: the built site after 2, and after 4, against Monday's | 916 files, every one the same, byte for byte |
| Bytes with 5 on: sign-in / student Home / teacher Home | +316 / +927 / +1,114, with the new 5 on `9ad985cba5cf` |
| The walk on the five together, 1280 by 800, and 390 by 844 with the demo's own dates | 63 checks each, 0 findings, before the groups were cut |
| The rehearsal, on the five without the two changes above | 14 of 14 |
| Near tests on the five | 127 of 129. The two red ones are the candidate's own: `lessonLinksJourneys.mjs` loads its browser without the guard |
| The rehearsal, on the tree after 2 | 13 of 13. The fourteenth step, the demo's own dates, comes with 3 |
| The walk, on the tree after 2, both sizes, with the demo's screens turned on by the walk itself | 54 checks each, 0 findings. The other 9 come with 3 |
| The whole platform suite, on the tree after 2 | 25,220 tests: 25,216 pass, 2 fail, 2 skipped (they need an emulator). The 2 that fail are the candidate's own, the same `lessonLinksJourneys.mjs` |
| Those tests on `306c72450330` with 1 and 2 on it | 9 of 9 |
| The tools suite, on the tree after 2 | 2,165 of 2,165 |
| The mended tests, with the student Grades and TEAMS tests beside them, on the second pass | 6 of 6, and 186 of 186 |
| **The rehearsal, with 1 and 2 on `ff3247690ee7`** | 13 of 13 |
| **The walk there, 1280 by 800 and 390 by 844** | 54 checks each, 0 findings |
| **The whole suite there** | platform 25,238 tests: 25,236 pass, 0 fail, 2 skipped (they need an emulator). Tools 2,165 of 2,165 |
| **The built site there, switches off, after 2 and after 4** | 916 files, every one the same as the candidate's |
| The whole suite with the older 4 on `306c72450330` | 25,247 tests, 1 fail: the test the audit had found, mended in the 4 here. Tools 2,165 of 2,165 |
| The rehearsal, the walk at both sizes and the whole suite with all five as they are now, on `ff3247690ee7` | rehearsal 14 of 14; walk 63 checks each, 0 findings; platform 25,266 tests: 25,264 pass, 0 fail, 2 skipped (they need an emulator); tools 2,165 of 2,165 |
| **With 1 and 2, FINAL, on `6ecee9686ed9` (tree `6e79e55da89c`)** | platform 25,260 tests: 25,258 pass, 0 fail, 2 skipped (they need an emulator); tools 2,165 of 2,165; walk 54 checks at both sizes, none failed, and 54 again with Playwright 1.55; the student's lesson under the real rules passes. The built site (the candidate's, 916 files) and the rehearsal (13 of 13) were run on `200a9a42db04`, which differs in five test files that neither uses |
| **With 1 and 2, on `d2be595a9ad9` (tree `7f01064137d2`)** | platform 25,256 tests: 25,254 pass, 0 fail, 2 skipped (they need an emulator); tools 2,165 of 2,165; rehearsal 13 of 13; walk 54 checks at both sizes, none failed; the student's lesson under the real rules passes; the built site is the candidate's, 916 files |
| **With 1 and 2, should the look-alike set be left out: on `c4f141c24c7c` (tree `8ffd3010dd50`)** | platform 25,251 tests: 25,249 pass, 0 fail, 2 skipped; everything else as in the row above |
| **With 1 and 2 as they are now, on `9ad985cba5cf` (tree `a247b5fbd31a`)** | platform 25,249 tests: 25,247 pass, 0 fail, 2 skipped (they need an emulator); tools 2,165 of 2,165; rehearsal 13 of 13; walk 54 checks at both sizes, 0 findings; the student's lesson under the real rules passes; the built site is the candidate's, 916 files |
| **With all five as they are now, on `9ad985cba5cf` (tree `c7ffb4e1c45f`)** | platform 25,278 tests: 25,276 pass, 0 fail, 2 skipped (they need an emulator); tools 2,165 of 2,165; rehearsal 14 of 14; walk 63 checks at both sizes, 0 findings; first load within its budget |
| With the 1 before this one and the new 2, on `6c4f70ce365e` | the built site is the candidate's, 916 files; rehearsal 13 of 13; walk 54 checks at both sizes, 0 findings; the student's lesson under the real rules passes; platform 25,246 tests: 25,244 pass, 0 fail, 2 skipped (they need an emulator); tools 2,165 of 2,165 |

## Not run

- The whole suite after 3 alone. Anything but the ledger on `04376e83b934`.
- Safari, Firefox, a real phone, a real sign-in with Google, anything on a real project.
