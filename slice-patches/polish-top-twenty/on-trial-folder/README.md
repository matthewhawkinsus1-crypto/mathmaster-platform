# Contacts, nothing added to the first load and no contacts module fetched by every teacher, 30 December

**Take `1c-contacts-nothing-more-fetched.patch`, in place of `1b` and `1`,** which stay here beside it. Only one of the three, ever.

Under it: `claude/lane-after-release-set` at `55d8256278`, the trial folder's first step, 02 to 33b, applied. Last patch: `33b-WORDS-THE-DISTRICT-DOES-NOT-HAVE`. Tree: `0843f23d9c94`.

| # | Patch | sha256 | Tree after | Owner |
| --- | --- | --- | --- | --- |
| 1 | `1c-contacts-nothing-more-fetched.patch` | `0377d93df2eb68221d3a344232cb3df77272fff6c188a846ecb39e86ee8aabd2` | `fdffdbf18a89` | yes to build, 25 December, group 3; the launch release is being asked |
| 2 | `../on-after-release/2-rows-34-35-36-projector-and-medal.patch`, unchanged | `02546d80aa50` | `3062b61d13a8` | yes, 23 December, group 8 |
| 3 | `3c-row-330-progress-brief.patch`, cut again, records only | `6e55f503cf4275b47e9a55c4cb41611207b7c0c8ecb3642cb05c3b9f46ce1f05` | `20714e5a2195` | **OWNER-GATED**; stands on 1c |

**What moved from `1b` (`b0ef3841748b`):**

- `src/app/teacher/storedCopy.js`, which every teacher's page fetches about five seconds in, no longer imports the contacts' module to ask whether an unsaved contact is kept. The module sets `globalThis.mathmasterUnsavedContacts` and `storedCopy.js` reads it.
- `StudentSupportDashboard.jsx`: one comment back over the lines it is about. No code.
- New test, `storedCopyBringsNoContacts.test.mjs`. Four faults, one at a time, each turn it or `contactRefusedElsewhere.test.mjs` (unchanged) red.
- A file of its own for that question was tried first: every new file the contact form needs is named in both Homes' first load, so it cost +17 student Home and +14 teacher Home.

**First load** (sign-in / student Home / teacher Home), `measure.mjs`, against the folder's tree: **0 / 0 / -27** after 1, the same after all three.

**Really fetched,** gzip, the harness built as production, sealed rig "proved", `count/count.mjs`:

| | Before (folder) | `1b` | `1c` with rows 34 to 36 | Files more than before |
| --- | --- | --- | --- | --- |
| Sign-in, 30 s | 1,221,310 | 1,221,146 | 1,221,310 | none |
| Student Home, 30 s | 2,383,589 | 2,383,345 | 2,383,584 | none |
| Teacher Home, usual view, 1.5 s after its heading | 2,380,631 | 2,381,433 | 2,381,622 | `ParentFollowUpRows.js` |
| Teacher Home, usual view, 30 s | 2,382,451 | 2,386,146 | 2,383,472 (+1,021) | `ParentFollowUpRows.js` |
| Teacher Home, new view, 1.5 s after its heading | 2,374,213 | 2,375,092 | 2,375,286 | `ParentFollowUpRows.js` |
| Teacher Home, new view, 30 s | 2,376,033 | 2,379,805 | 2,377,136 (+1,103) | `ParentFollowUpRows.js` |

File names are not held still here, so a figure moves by up to about 250 bytes with no change of content (sign-in on `1b`). `1b` also fetched `parentContactCenter.js`. What is left is the follow-up list's own file, about 955 bytes, fetched while the page is idle.

**Tried: that file only for a teacher who has a follow-up waiting. Not taken.** Asked for as soon as the support history on the page lists a student, it costs +27 student Home and +351 teacher Home in the first load, and two existing tests go red (one wants the fetch-ahead lines as they are, one the workspace's list of inputs). Asked for only when the list is drawn, it costs a wait the teacher sees when To Review opens, and offline a sentence in place of the list. So `1c` stands, with +1,021 (usual view) and +1,103 (new view) fetched after opening.

**Ran:** ledger exit 0 for each patch from the one under it, and from `9c9f13f819e7`; `switchLedger.test.mjs` 14 of 14; near tests 2,154 of 2,154. Whole suite on the tree after 3: 25,770 platform tests, 25,768 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165. `count/count.mjs` run as it stands here gives the table's figures again. Browser jobs on the tree after 2, `3062b61d13a8`, CI's fonts, sealed rig "proved", nothing outside reached: 7 asked, 7 ran, 7 passed, 13:38 UTC (`real-rules-browser`, `teacher`, `teacher-case-review`, `polish-screens`, `polish-screens-2`, `teacher-new-view`, `pass3-student-journeys`). Not run in a browser: the tree after 3.

**Audit two, 11:40 UTC: `1c` TAKE, once the suite and those jobs are green (both now are); `3c` CONFIRMED, still for the owner's yes.**

---

# The cut before it: `1b`, on the trial folder to 33

**`1b-contacts-first-load-kept.patch` stood in place of `1-contacts-and-follow-ups.patch`, which is kept here beside it.** Never both.

Under it: `claude/lane-after-release-set` at `c501c212b1`, the folder's 02 to 25 and 28 to 33 applied. Last patch: `33-THE-LAST-PLACES-FOLLOW-THE-DISTRICT`. Tree with the folder applied: `9335f250c7d3`.

| # | Patch | sha256 | Tree after | Owner |
| --- | --- | --- | --- | --- |
| 1 | `1b-contacts-first-load-kept.patch` | `b0ef3841748b26eefd6fd867d98c218662dc5c0d98a4921b092a149661b49902` | `bdc5e5ce8520` | yes to build, 25 December, group 3; the launch release is being asked |
| 2 | `../on-after-release/2-rows-34-35-36-projector-and-medal.patch`, unchanged | `02546d80aa50` | `09f36d064656` | yes, 23 December, group 8 |
| 3 | `../on-after-release/3-row-330-progress-brief.patch`, unchanged | `422f993be340` | `279a2679a234` | **OWNER-GATED**; stands on 1 |

**First load** (sign-in / student Home / teacher Home), by `slice-patches/first-load-bytes/measure.mjs`, against the folder's own tree: **0 / 0 / -4** after 1, the same after all three. The cut before it, `0e28786c3796`: 0 / 0 / +27.

**What moved from `0e28786c3796`:** one source file, `src/components/teacher/StudentSupportDashboard.jsx`, its ledger record and its note, and one new test. No word a person reads.

- Which of the events and which of the sessions are this class's was asked by two copies of the same lines. One function answers both.
- "Observed off-task" and "Dismiss / legitimate" looked up a name that was looked up already; `record` looks it up again in any case.
- `source` is a plain default. Of what this screen records, only a teacher's note names another.

**Old against new:** 3,000 made-up classes (names missing, last name first, an ID for a name, students gone), every button pressed: the same drawing and the same records each time. With a fault put in the new one, it goes red.

**New test,** `tests/platform/supportCardsKeepToTheClass.test.mjs`: the cards show the chosen class's events and sessions only, else the period's, else all. Five faults, one at a time, each turn it red; it is green on `0e28786c3796` too.

**A first try, `b478eb715a13`, is withdrawn:** audit two found one of the platform's own tests red on it. No existing test is changed here.

**Ran:** ledger exit 0 for each patch from the one under it, and from `9c9f13f819e7`; own tests and those that name the file, 617 of 617. Whole suite on the tree after 3: 25,763 platform tests, 25,761 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165. The browser jobs were stopped by this lane when `1c` took this cut's place: 2 of 7 done, both passed, not counted.

**Audit two, 09:54 UTC: TAKE, once the whole suite and these browser jobs are green.**

---

# The cut before it

**On the whole trial folder, 30 December, 09:16 UTC**

Under it: `claude/lane-after-release-set` at `d84b42b9a5`, with `slice-patches/launch-trial-other-side/` 02 to 25 and 28 to 32 applied (01 is on the line itself; 26 and 27 are kept off it). Last patch: `32-SUPPORT-STATUS-LABEL`. Tree with the folder applied: `57992107ffcf`.

| # | Patch | sha256 | Tree after | Owner |
| --- | --- | --- | --- | --- |
| 1 | `1-contacts-and-follow-ups.patch`, here | `0e28786c37964847ad89b7267418e337df51d7804497deb861c0f544d39a3ee1` | `5ddfb51f50fc` | yes to build, 25 December, group 3; the launch release is being asked |
| 2 | `../on-after-release/2-rows-34-35-36-projector-and-medal.patch`, unchanged | `02546d80aa50` | `87bda281b7d3` | yes, 23 December, group 8 |
| 3 | `../on-after-release/3-row-330-progress-brief.patch`, unchanged | `422f993be340` | `1735569a69d0` | **OWNER-GATED**; stands on 1 |

**Patch 1 against the bare-tip cut `4b257c42c3ba`: two ledger records, `TeacherWorkspace.jsx.json` and `gradebookTabView.jsx.json`.** Only the line numbers in them, and the neighbour a record stands beside, moved. Every added and removed line of source and test is the same. The second record is there because the folder's 22 has joined.

**On the bare tip `d84b42b9a5`** the three in `../on-after-release/` apply unchanged: trees `9bef71c7b55d`, `82679a8833c7`, `2e2eb9906f60`.

**Ran.**

- Ledger exit 0 for each patch from the one under it, and from `9c9f13f819e7`, the start the folder's own page names.
- Own and near tests on the tree after 3: 167 files, 1,894 of 1,894.
- Browser job `real-rules-browser` on the tree after 2, `87bda281b7d3`, CI's fonts: 1 asked, 1 ran, 1 passed, all eight commands. It was the one red of the ten on the bare tip.
- First load, by content, names still, against the folder's own tree: sign-in 0, student Home -2, **teacher Home +15 bytes**, all from patch 1; 2 and 3 add 0. On the bare line patch 1 took 10 bytes off teacher Home: the source lines are the same, but the folder's build packs the files otherwise. The budget check passes, teacher Home 0.7 KB under its baseline. **The rule is that nothing is added, so this waits for the lead's word.**
- **Not run on this tree:** the whole suite, emulator suites, and the other nine browser jobs (they passed on the bare tip `6fcc301dc36a`).

**Audit two, 30 December, 09:21 UTC: patch 1 CONFIRMED on this tree, records only; 3,644 near tests pass, 0 fail.**
