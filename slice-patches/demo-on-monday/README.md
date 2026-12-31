# The five demo and calendar groups, on the Monday candidate

**31 December 2026. A trial. NOT APPLIED anywhere, not audited in this form. The runs on 1 and 2 are finished; the whole suite with 3 and 4 is running.** One patch for each pull request. Each merge and each turning on is the owner's.

Cut on the candidate for 4 January, tree `5f558bb623485f91f6c65d768fe6d37de14cbbbc` (its order: `slice-patches/monday-candidate/README.md` on `claude/lane-support-records`). They apply unchanged on `306c72450330` too, which is that tree plus its own mend 0012.

**On the candidate's second pass, tree `67103424fd19` (31 December): the same five patches, the same sums, no clash.** No file of theirs is one the second pass changed, and the switch ledger is clean after each. Trees after 1 to 5: `64ce6e1fd9d6`, `34d10c29d3b1`, `1e2d621f261e`, `735cfcffd0e4`, `171a3831ed34`. The build, the rehearsal, the walk and the whole suite with 1 and 2 are queued there, not finished.

| Order | Patch | sha256 | Tree after |
|---|---|---|---|
| 1 | `1-the-demos-own-screens.patch`, switch off | `80c65e5e115dfd6cd66cefb20cb35b4af1fc7ab0bf7fcee4dabecbfe416a86d1` | `3cd716bbb3dfebea4f1a03a112d380c5b85834b1` |
| 2 | `2-the-rehearsal-the-walk-and-ci.patch` (tests and the workflow, Q904) | `8956f9d5b00989408eba44e8cb4ae5e4fea3ac350ba5c0ae3d79991e2eaf0f33` | `c6ca99a1837230959ab91d5fe21bf37093abb652` |
| 3 | `3-the-built-in-calendar.patch`, switch pair off (Q907) | `840c070604a6578e49969073ff735e31d8cc474a23a2fcf467ade5932482bef5` | `cc8f97ce524a26ba9182b125a609aa977468427f` |
| 4 | `4-a-districts-own-calendar.patch`, switch off (Q908) | `8ed0c839549fa53c29ef9f45beb5aa0199bea0c200618268ee4a8ca3ca820582` | `43cd4ae228be9f498ccdab72bba32372a55a68b2` |
| 5 | `5-turn-the-screens-on.patch`, its own yes | `ba47d32b6f256a1b6d2f4d713708cae6941b46d30d99adb025ea79a575ffe0b7` | `d9c60c0c9bb4ffaf9147bba51dc00832ec8c56e8` |

Each is one change with its ledger records joined: the switch ledger is clean for each against the tree before it.

**Live with every switch off:** in 1, the sign-in asks one more question on the server; for the current district its answer is the same. In 4, the nightly answer-history job reads every page, and logs a warning if it stops at its limit. Each pull request must say so.

## What is new against the audited patches

- **1: the new student view has a tab "Report card (TEAMS)".** Monday makes that view every student's start, and the demo has no TEAMS. With the screens' switch on, a student whose district has no gradebook sync no longer has the tab.
- **2: the walk now sees the screens that ship.** Its test page knew only the district switches, so it drew today's student view and passed. It now takes every other switch from the app's own build, opens each Grades tab, and uses the guarded browser that Monday's set asks for. Without the mend in 1 it fails on that tab.
- **Joined by hand:** the switch's comment in `lessonLinksPreflight.js`, the page of what changes with every switch off, and ledger records.
- Nothing else changed.

## Checks so far

| What | Result |
|---|---|
| Switches off: the built site after 2, and after 4, against Monday's | 916 files, every one the same, byte for byte |
| Bytes with 5 on: sign-in / student Home / teacher Home | +286 / +897 / +1,084 |
| The walk on the five together, 1280 by 800, and 390 by 844 with the demo's own dates | 63 checks each, 0 findings, before the groups were cut |
| The rehearsal, on the five without the two changes above | 14 of 14 |
| Near tests on the five | 127 of 129. The two red ones are the candidate's own: `lessonLinksJourneys.mjs` loads its browser without the guard |
| The rehearsal, on the tree after 2 | 13 of 13. The fourteenth step, the demo's own dates, comes with 3 |
| The walk, on the tree after 2, both sizes, with the demo's screens turned on by the walk itself | 54 checks each, 0 findings. The other 9 come with 3 |
| The whole platform suite, on the tree after 2 | 25,220 tests: 25,216 pass, 2 fail, 2 skipped (they need an emulator). The 2 that fail are the candidate's own, the same `lessonLinksJourneys.mjs` |
| Those tests on `306c72450330` with 1 and 2 on it | 9 of 9 |
| The tools suite, on the tree after 2 | 2,165 of 2,165 |
| The whole suite with 1 to 4 on `306c72450330` (tree `ee7626652dc9`) | running |

## Not run

- The whole suite on the trees after 3 and after 5, and on `306c72450330` with only 1 and 2.
- On the second pass: anything with 3, 4 or 5 on, but for the ledger and the build after 4.
- Safari, Firefox, a real phone, a real sign-in with Google, anything on a real project.
