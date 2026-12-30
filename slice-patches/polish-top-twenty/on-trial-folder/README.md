# Contacts with nothing added to the first load, 30 December, on the trial folder to 33

**`1b-contacts-first-load-kept.patch` is the one to take; it stands in place of `1-contacts-and-follow-ups.patch`, which is kept here beside it.** Never both.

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

**Ran:** ledger exit 0 for each patch from the one under it, and from `9c9f13f819e7`; own tests and those that name the file, 617 of 617. Whole suite on the tree after 3: 25,763 platform tests, 25,761 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165. The browser jobs that open contacts are running.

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
