# On the whole trial folder, 30 December, 09:16 UTC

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
