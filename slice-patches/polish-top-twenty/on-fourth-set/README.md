# On the fourth set as it stands now: end tree `f80367512598`, on main `e621c17f0d0d`, 28 December, 01:20 UTC

Every file **unchanged**, `git am` in order. Ledger exit 0 for each and in one step from main. Own and near platform tests on the tree after 3: 1,667 of 1,667. No browser job, full suite or first-load measure on these trees.

| # | Patch | sha256 | Tree after | State |
| --- | --- | --- | --- | --- |
| 1 | `1-contacts-and-follow-ups.patch` | `b4cd2cf86389` | `e938d05e01cd1fbd25f206637f65d2e9e19873e0` | audited; owner's yes to build |
| 2 | `2-rows-34-35-36-projector-and-medal.patch` | `c384ed976a26` | `04f5548b7d9f21b78829ca645f3c08dec7d00d3d` | audited; owner's yes |
| 3 | `3-row-330-progress-brief.patch` | `6a176efab6a8` | `55254b35837b727de8d710fd1d913dee3ee6d5b3` | audited; **OWNER-GATED** |

After 3, each alone, ledger exit 0 from main, both waiting for the owner: row 374 (`ed79b8c9c809`) gives `cfd2e15abdad`, row 471 (`e592740dbfb2`, cut again) gives `da49a2935881`.

Below: the same files on the set as it stood on the old main.

## On the fourth set's end tree `a03ea60b50c3` (on main `f92c3c2183ee`), 26 December

In order (`git am`). **These are the cuts to take:** the fourth set lands first, and it changes two files of the first patch. Cuts for bare main, code lines the same: `../on-main-26-dec/`.

| # | Patch | sha256 | Tree after | Owner's yes | Audit |
| --- | --- | --- | --- | --- | --- |
| 1 | `1-contacts-and-follow-ups.patch` | `b4cd2cf86389fdac5d7f62b46ad53b976584c71ade4643d91a45b253651b9986` | `c411e26c92060beff2096a3ef40a2955808cee19` | to build: 25 December, 16:00 UTC, group 3: O62, O63, O65, O76, O82 | two: this cut CONFIRMED, TAKE; the jobs are green |
| 2 | `2-rows-34-35-36-projector-and-medal.patch`, unchanged | `c384ed976a263ea7fcba03dd57dab86b821b681e1f5165ff7086c207c60f51e0` | `d4d6e19bb5ba2333f6588d6a82e24fbaf67d647f` | 23 December, group 8 | three: CONFIRMED |
| 3 | `3-row-330-progress-brief.patch` | `6a176efab6a882d5595149a632833dcc8bef7ba5d898b40bda2b316fa0439b0e` | `4bf9478cab6233cef5ff94117930a2b382685975` | **OWNER-GATED** | two: this cut CONFIRMED, TAKE once the owner says yes |

- **1 is cut again for its words only:** notes, comments, test headers and ledger lines. Read as the parser reads them, without comments, its source and tests are the same as in `3c9606b080e6`, but for one test's name. So the browser runs and first-load bytes on `7d911fa4c3a9` stand for it. On this tree: own tests and the order test 77 of 77; seven fixes taken out one at a time, each red.
- **CI's jobs, 1 and 2 together, 26 December, 16:01 UTC: 7 asked, 7 ran, 7 passed,** with CI's fonts, one at a time: `live-challenge-option-b/browser`, `pass3-live-challenge-shell`, `teacher`, `polish-screens`, `polish-screens-2`, `app-urls`, `teacher-new-view`. Tree `7d911fa4c3a9`, on the set's earlier end tree; the set has since changed one line of `assignmentChromeJourneys.mjs`, which runs in `pass3-student-journeys`, not in these seven. First load there: 0, 0, -14 bytes. Not run: the full suite on the fourth set with these; row 330's jobs.
- On the set's earlier end tree `25d7b23ae8eb` the same patches give `24027d752639`, `50595c7f9d3f`, `505b4583ef5d`.
- Ledger exit 0 for each, and for 1 and 2 from that tree in one step. 2,169 platform tests that read these files passed on 3 in the cut before. No test lost. No server function, rule or index.
- Rows 374 and 471 (`../on-main/`) apply there unchanged and wait for the owner.

**3, every new word.** Above the brief: "For you, not for the family: it can hold integrity actions and support history. Copy only what the family should read." In the brief, second line, so in what is copied: "For the teacher only, not for the family: it can hold integrity actions and support history." The line "Neutral class context: not shown…" is gone where there is none. Pictures: `../first-hour/pictures/progress-brief-*-patch.png`. Browser, both views, on the third set: 0 wrong of 12. First load 0 bytes.
