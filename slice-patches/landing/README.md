# Landing set: polish groups 1 to 5 and 7 to 9

The owner said yes to these eight groups on 23 December 2026 ([the page they answered](https://github.com/matthewhawkinsus1-crypto/mathmaster-platform/blob/claude/lane-polish-walk/docs/commercial/owner-polish-yes-2026-12-23.md)). Groups 6, 10 and 11 are not here.

**How to land:** one file per group, in the order below, on main `e9327740c` with the first-load cut of pull request #937 (tree `a22517f78a15`). Apply with `git am`. Each file is one commit. They also apply in this order on main without #937.

**Do not land this cut.** It is cut again in `../landing-fourth/`. The reasons:

1. It is to be cut again on the main that holds pull requests #901, #925, #926 and #928 and finding 57, which change the same lines as files 01, 02, 03 and 04.
2. File 04 holds the patch "The keyboard link is not printed" (`987266f006db`, row 153). It moves "Skip to main content" off the left edge, and the large-text walk that CI runs fails on it. The next cut hides the link only when printing and leaves the screen alone.

**State:** audits eight and nine confirmed the files are what they took, before the fault in file 04 was found. The rows for batch three (1, 2, 25, 141) are taken since and join the next cut.

| Order | File | sha256 | Tree after it |
| --- | --- | --- | --- |
| 01 | `01-GROUP-1-teks-analytics-students.patch` | `af16b8459680b7c4c59d7f76f729fc81648dd6b0deec231f6d5e7c01ef417ead` | `e5eb1bdb0da6437ea11d091c0a9288f5c5f8403f` |
| 02 | `02-GROUP-2-grades.patch` | `c3549cfc34b22d95d6333c806e215f87e8b72d2503b3e786806e542b4d20dde4` | `c802b547fea69d66b837cea901fd6ecc739f1d59` |
| 03 | `03-GROUP-3-assignments-review.patch` | `32c2baafe4a00b6ce0612aeeeaccf8c6281a0facc4ad0a8b484ddc3bf2c9f894` | `790d057a117d73f29ddab12940f7a484dfc5c30b` |
| 04 | `04-GROUP-4-action-center-contacts-exams-print.patch` | `c5adfb2ff9f40254a2fc4b47b60d6df9f10fc97afdb900a7957f92e21e86af33` | `5230a726273192c6ff8684fbde152af35f983b50` |
| 05 | `05-GROUP-5-administration-demo-ai.patch` | `6c37642d3ab727ffd97835aa5302a3b85531d6b6485cb20810416f6e97cef391` | `94f10731afbf405969a34ad82b0e31cf6c0c2880` |
| 06 | `06-GROUP-7-question-screens.patch` | `e519ee45f1395fdc13dcf6ef5655765e1ed383db31da38402762ab525871bdd0` | `e3455078a864b762c9b2843143e59acaf10f5496` |
| 07 | `07-GROUP-8-challenge-grades-worksheets.patch` | `8cb7f0d6f1e1f25a6d5507a6087206e7e903a175f3bdabe6465d91af1953d4ac` | `b78ac473ba7eb756f797d16cf5db434319bc7c48` |
| 08 | `08-GROUP-9-two-lesson-files.patch` | `1491e1a5cb5ae52044b18eba912729ed4fc379b8505abaa88cc3357d1a1c24dd` | `f412fa9b2ff1f0b21811a4fa2343aa16c10eaf7c` |

## What each file holds

| File | Rows | Patches, by the first letters of their sha256 |
| --- | --- | --- |
| 01 | 4, 372, 38, 154, 47, 155, 321 | `3b7352689032` `2224b5674932` `37d4340a88d4` `88a3fce2bf8c` `f58546d7bf9d` |
| 02 | 9, 42, 97 (part), 320 | `633aae768acb` `f5eba2b77e3d` `991bfbd534cf` `19031e4bf3ac` |
| 03 | 32, 12 (part), 28, 340, 44, 156, 392 | `c6cbdd515e64` `fe26a2397e74` `2fc0674915e5` `f613ec960deb` `c8b54a4b7a7f` `e367349e2095` `e3ec1512ebf3` `dcaa79376df0` `864c9a38683a` |
| 04 | 169, 379, 158, 147, 150, 153 | `5cc2b7d3df14` `56d91d4abcc1` `2e02a29506c3` `cb89ecb98c02` `a0b95c2dde23` `7dee2ee6295e` `987266f006db` |
| 05 | 143, 160, 152, 144 | `f189fbb909dc` `8be2387f0bda` `f1264da670ec` |
| 06 | 337, 24 (part), 39, 84, 345, 87 (part) | `77bd7081931b` (the combined seven) |
| 07 | 34, 35, 36, 339, 335, 359 | `985dda6bace6` `c691bf14dc09` `b64f3f00d937` `6c08c163a3b5` `2852ebe6b9d3` |
| 08 | 8, 107 | `33f5b29051bc` `968f4b89dca5` |

Every patch was found by its sha256 on its own lane's branch, not by name.

**Left out, as ordered:** rows 1, 2, 25 and 141, until audit eight's own full run on them is clean.

## What was joined

- **By hand, one product line:** the Action Center's table (`src/components/teacher/TeacherActionCenter.jsx`). Two patches change the same rows. The joined row keeps the first one's spacing and the second one's lesson name. Its two ledger records are new.
- **By script:** ledger records (every record of both kept, sorted by key), and the lists of browser checks in the workflow and in `pass3BrowserDriversInCi.test.mjs`.
- Nothing else met. Each file alone also applies on the base, except 05, which needs an earlier one for a ledger record.

## Before landing

- **File 05 needs a deploy of server functions** for row 144's words. By the repository's own graph, seven: `assignmentAiSelfTest`, `authorAssignmentWithAI`, `authorHonorsAssignmentWithGemini`, `draftAssignmentFromLesson`, `previewAssignmentContentUpgrade`, `previewTeacherQuestionRepair`, `repairAssignmentQuestionWithAI`.
- **File 08 changes nothing a class sees** until the two lesson files are brought in again. The files that held the district's name are binary changes in the patch, so the name is not printed there.
- **Rows 12 and 340 (file 03)** were cut again after their audit. Compared line for line with the audited cuts (`1aeaba4d5d9b`, `3876bcf5b039`): the same but for ledger records.
- No rules, indexes or packages change.

## First load

| Page | Base, as written | After all eight | Downloaded, base | Downloaded, after |
| --- | --- | --- | --- | --- |
| Sign-in | 431,451 | 431,453 (+2) | 136,842 | 136,848 |
| Student home | 2,157,352 | 2,157,314 (-38) | 701,728 | 701,736 |
| Teacher home | 2,504,796 | 2,504,758 (-38) | 815,893 | 815,907 |

As written, file 03 takes 40 off both homes and file 04 adds 2 to all three pages. The other six change nothing. Downloaded sizes move by up to about 30 bytes when nothing changes.

## Checks

| Check | Result |
| --- | --- |
| Switch ledger | Exit 0 after each file, against the file before it and against the base |
| Lint, build | Clean after each file; built after each file |
| The 49 platform test files these patches change | 327 tests, all pass |
| Browser checks the patches bring or change | Pass: `actionCenterReopenJourneys`, `aiNotSetUpJourneys`, `gradebookTableJourneys`, `numberBoxWords`, `assignmentChromeJourneys` |
| Platform tests, whole suite, tree `f412fa9b2ff1` | Running |
