# On the third set, #1015's head `1d0c8fcc1c88` (tree `8ef06aa10ad9`), 25 December

Two commits, in order (`git am`). **These replace every earlier cut.** What the first holds, its new code and why: `../on-second-set/README.md`.

| # | Patch | sha256 | Tree after | Owner's yes | Audit |
| --- | --- | --- | --- | --- | --- |
| 1 | `1-contacts-and-follow-ups.patch`, the same file as on the second set | `acd0b7073d8a1a189f4cf7e5ce5eb9294c7aae967c05904528c2654ff05703c9` | `c251cd24074965a106b83f4f99f6caebb0d54e9f` | to build: 25 December, 16:00 UTC, group 3: O62, O63, O65, O76, O82 | two: CONFIRMED, TAKE |
| 2 | `2-rows-34-35-36-projector-and-medal.patch`, ledger records written anew, code lines the same (was `a9a4302e2e0c`) | `c384ed976a263ea7fcba03dd57dab86b821b681e1f5165ff7086c207c60f51e0` | `46e1514648155d9df1f1f57dc4b3301be08c4e75` | 23 December, group 8 | three: to confirm on this cut |

- Ledger exit 0 for each and for both from the base in one step; 2,161 platform tests that read these files pass on the end tree; no test lost; no server function, rule or index.

## CI's browser jobs on the third set, both patches together: all green

| Job | Ran on | Result |
| --- | --- | --- |
| `app-urls` | `1d0c8fcc1c88`, end tree `46e151464815` | PASS |
| `live-challenge-option-b/browser` | the same | PASS |
| `polish-screens` | the same | PASS |
| `pass3-live-challenge-shell` | the same | FAIL in one line of `liveChallengeShellQa.mjs`, whose expected words were out of date; #1015 mended that line |
| `pass3-live-challenge-shell` | #1015's head `07714767a9ef`, end tree `b3028163ced8` | **PASS** |

`07714767a9ef` changes two browser checks and no app line, so the others were not run again. Trees there: patch 1 `7f0996f14d38dad883356ea59e65e353f11bf2bf`, both `b3028163ced8f63826b71fda5b83982cbcad4449`; ledger exit 0 in one step. First load, names still: 0, 0, -14. `teacher` and `teacher-new-view` were run on the second set only (next section).

## CI's browser jobs, on the second set's head `692792e8d1e6`, end tree `6758b274e758`: six asked, six ran, five pass

`live-challenge-option-b/browser`, `pass3-live-challenge-shell`, `teacher`, `polish-screens`, `teacher-new-view`: PASS. This lane's own checks, both views: 0 wrong.

**`app-urls`: FAIL, one command of it, `testInClassJourneys.mjs`,** three lines, phone, usual view, "the six still read as they did". Not these patches': the second set's own next commit, `a76f6c2ec`, mends that journey for the one-line tiles on a phone. It is in this base, and the job passes here.
