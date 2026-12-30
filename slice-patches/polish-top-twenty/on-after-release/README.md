# On the after-release line, `claude/lane-after-release-set` at `7e54fc738c6c`, 30 December, 07:41 UTC

In order (`git am`). **These replace the cuts in `../on-fourth-set/`.** No switch, server function, rule or index in any.

| # | Patch | sha256 | Tree after | On the line's next tip `6d31bab280fc` | Owner |
| --- | --- | --- | --- | --- | --- |
| 1 | `1-contacts-and-follow-ups.patch` | `4b257c42c3ba80fbec179b28a8608713cabd26621da653660085e10673b5ec7b` | `b3b212f8e73d3acb5962c8f8a4bdacfa13535523` | `15dc5626b9a9` | yes to build, 25 December, group 3; the launch release is being asked |
| 2 | `2-rows-34-35-36-projector-and-medal.patch` | `02546d80aa50e05606d1e6fd3846e2d2b45b4f843d52180a493a4a052f718af1` | `223b130f040abf32da6c91e59e6bf988a17623ba` | `51e58eabcb92` | yes, 23 December, group 8 |
| 3 | `3-row-330-progress-brief.patch` | `422f993be340631338183661a2a4ed1f941d624858f02d7653b847f9e43ee492` | `7d5c936f27d8590a37317805b3b4742042662696` | `61a0667f7196` | **OWNER-GATED**; stands on 1 |

**Audit two, 30 December, 07:49 UTC: all three CONFIRMED on both tips. TAKE once their browser jobs are green; 3 also needs the owner's yes.**

**What moved.** The ledger's records and the lines' places. Every added and removed line of source and test is the audited cut's (`b4cd2cf86389`, `c384ed976a26`, `6a176efab6a8`).

**The fourth set is NOT under them.** They were cut and run without it. Where the two meet, by file:

- `src/app/teacher/gradebookTabView.jsx` and its ledger record: patch 1.
- `src/components/teacher/ParentContactCenter.jsx` and its ledger record: patches 1 and 3.
- Patch 2 shares no file with it.
- Audit two, on track 3's whole end `fb27995c347f`: patch 1 is refused at the imports of `src/components/teacher/StudentSupportDashboard.jsx` and in four ledger records, so it needs a new cut there; 2 applies; 3 waits on 1.

The same lines did stand on the fourth set before (`../on-fourth-set/`), with seven browser jobs green there.

**Ran on `7e54fc738c6c`.**

- Ledger exit 0 for each and in one step from the tip; the same on `6d31bab280fc`.
- Whole unit suite on the tree after 3, own and near tests in it: 25,631 platform tests, 25,629 pass, 0 fail, 2 skipped; `tests/tools` 2,165 of 2,165.
- With this set's changes to existing source taken out, all twelve of its test files go red.
- First load, by content, names still: sign-in 0, student Home 0, teacher Home -10 bytes, after each patch.
- **Browser jobs, 07:51 to 09:11 UTC,** all three patches on `6fcc301dc36a`, tree `a530048c4bd1`, CI's fonts: 10 asked, 10 ran, 9 passed, 1 failed. CI would run 75; 65 are left to it.
  - Passed: live-challenge-option-b/browser, pass3-live-challenge-shell, teacher, teacher-case-review, polish-screens, polish-screens-2, app-urls, teacher-new-view, pass3-student-journeys.
  - Failed: real-rules-browser, one of its eight commands. The new-class journey waits for a student ID box by a pattern that is in no source file of that base. The mend is on the line since `430f229e60`.
- **Not run:** emulator suites, and the suite on `6d31bab280fc` or later.

**On the whole trial folder:** `../on-trial-folder/README.md`.
