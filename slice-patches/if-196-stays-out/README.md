# The files to land after the twelve: row 196 stays out

The owner answered on 24 December 2026: the other lane's Weekly Path words win, so row 196 is not here (Q399); and a right answer says "Correct" when a student comes back to it (Q384). **These files take the place of `../landing-third/13` and `../landing-fourth/15`.** It is no release.

**To land:** after `../landing-approved/` and `../landing-waiting/`, in this order, with `git am`, once their full run is clean and audit nine has taken them.

| File | sha256 | Tree after it |
| --- | --- | --- |
| `13-SEVENTEEN-APPROVED-PATCHES.patch` | `63a0d48ad3d6c279622aa3867e9d76d3bfde81fc67068e205a7643f1c879eae0` | `b382c548a8ede9a3370e2dd8ecdf6dee5abba41d` |
| `15-OLDER-GROUPS.patch` | `b7ee1ea53685d6b403415658fd5181cd502d70d00bbf02d998909ea7ee2a30dd` | `0039f157f1c968a8cc74358ef39decb1eb3f5576` |
| `16-RIGHT-ANSWER-NO-STAMP.patch` | `1c8fae4228cdc1f730391f5fae71c3a313d55304d8489c06947e7162bcba270b` | `1cca690d1291d796ce207822d4cb3d2c4ec72232` |
| `17-DELETION-IN-THE-CHECK.patch` | `49963a7b368d1afc7d42a018b8fffe2c98b10e9bd097987d83438cd6dd576dc4` | `1cd5b9dff69b5b4a74f2773cbf1c54cc15abfe5c` |
| `18-REFUSED-CONTROLS-IN-WORDS.patch` | `61b7c7da6907ba8c86b338eb41078ca0a9f1e6d5116e3a9593a7fb24b8651a12` | `f81d3d09795a5a7490ad7ef854861ec8f0619b25` |
| `19-TEACHER-ACCOUNTS-WORDS.patch` | `4e0b914f4023f9ad5d1eeb57fb6237035719cb49056188e4430e0a46fb9b6433` | `48d89e105e524eea5c8f4df6ac682583a741b7e3`, or `013d58ef38bee7b5fc156abc2680eec57647c016` without file 18 |
| `20-TEACHER-REVIEW-CLEARS-SUBMIT.patch` | `737d3970b0e339258277bad1b94ef4af605d9f23f897aa9c3df31cc2a22cc56a` | `f0509149af1f1eb66cc421b7d0b910d04ec9df2c`, or `c425f8d51dc5ac1123d647039acebbaa7e50bfa8` with file 18 in |

The base is tree `aee02a257dd3b645286c8ee3c0d2ba28f37d7177`.

- **File 13** holds what `../landing-third/README.md` lists, less row 196. Its joins are described there.
- **File 15** holds what `../landing-fourth/README.md` lists.
- **File 16** is row 23. The large tilted "CORRECT" is no longer drawn over a right answer. When the student comes back to that question, a small green "Correct" stands where a missed question says "Incorrect". It shows on every kind of question, on a laptop and a phone. It is not shown right after answering, when the page already says "Correct! This question is complete.", nor where results are held.
- **File 17** is tests only; nothing a person sees changes. The check that Administration's answers are seen now also deletes a student. With main's page it fails at all three widths: the words land about 5,000 pixels above a laptop's window. With `ADMIN-ANSWER-IN-SIGHT` (in `../landing-approved/04-BATCH-EIGHT.patch`) it passes.
- **File 18** is part of row 241, and **the owner said yes** (Q430, 24 December). It goes into the set once its full run is clean. When a class control does not save, the pop-up says so in the app's own words. See batch nineteen in `../README.md`.
- **File 19** is row 576. Under Teacher accounts, the owner's own words (Q421, Q425) say what a listed teacher sees. Words only. Its merge is a later yes. It goes on after file 17, or after file 18 with `git am -3`.

![Teacher accounts, before and after](../pictures/teacher-accounts-words.jpg)
- **File 20** is row 577, and **the owner has not answered it yet: do not land it.** In View as Student, "Teacher review" no longer lies on Submit: where it would cover the bar or the number keypad, it stands above it. The panel it opens no longer loses its left 20 pixels below about 1,060 pixels wide. No words change, and nothing on a student's screen.

![Teacher review on Submit, before and after](../pictures/teacher-review-clears-submit.jpg)

## Checks

| Check | Result |
| --- | --- |
| 21 plain checks (builds, first load, lint, ledger and the audits) | Exit 0 on the tree after file 15 |
| File 16: ledger, lint, build, color check | Clean |
| File 16: related platform tests | 86 of 86 |
| File 16: browser checks (finishing a section, the verdict chip, one Next button), in GitHub's fonts | 3 pass |
| Full platform run on the tree after file 15 | 22,866 of 22,868 pass, 0 fail, 2 skipped; tool tests 2,047 of 2,047 |
| File 17: ledger, browser check at three widths, the 40 tests that read the pretend server | Pass |
| File 18: ledger, lint, color check, 102 related tests, its browser check (14 of 14) | Pass |
| File 19: ledger, lint, 242 related tests, its browser check (fails on the old words) | Pass; first load unchanged |
| File 20: ledger, lint, color check, build, 175 related tests, its browser check at eight sizes (14 findings on the old code) | Pass; first load unchanged |
| Plain checks with files 16 to 19, file 18 at its first cut (tree `dada1564dfa0`) | 20 of 21 exit 0. The ledger, run against the end of the twelve, is exit 1: see below |
| Full platform run with files 16 to 19, what lands (tree `48d89e105e52`) | Waiting its turn |
| Full platform run with files 16 to 20 (tree `c425f8d51dc5`) | After that |
| Full platform run with file 16 (tree `1cca690d1291`) | 22,866 of 22,868 pass, 0 fail, 2 skipped; tool tests 2,047 of 2,047 |

First load for file 16, against file 15: no change as written on any page.

## The audit

Audit nine, 24 December: **take** files 13 and 16; **take** file 15 (`studentShellLargeText.mjs` passed there, on the tree after file 16). All of them also wait for a full run with 0 failures: files 13 and 15 have theirs, and so has file 16; the run with 17 to 19 in is to come. **Take** files 17 and 19. **Take** file 18 at its second cut. **Take** file 20, with the owner's yes; nothing owed.

**Raised on file 20, for a later cut:** no check goes red if the scroll listener is taken out; if the text grows with nothing else on the page changing, the button lies on Submit until the next scroll or resize; with the keypad open on a phone on its side, it lies partly on the control that opens Work View.

**How it lands (the lead, 24 December):** the files go in as **one pull request** after the twelve, cut on the main of the day, with a ledger-only commit at the end. **File 18 is in** (Q430). **File 20 stays out until the owner answers it.** The set with 13 and 15 to 19 ends at tree `48d89e105e524eea5c8f4df6ac682583a741b7e3`.

**The ledger when several files land as one pull request.** Each file's ledger is exit 0 against the file before it. Against the end of the twelve, files 13 to 15 together give **exit 1**: both change one line in `DistrictAnalyticsView.jsx` and one in `StudentResponseInspector.jsx`, so two joined changes have no record and four old records are gone. The product code is right as it is. The landing cut must end with one ledger-only commit (`--write-pending --prune`, then box (a) for the joined lines) made against the main of the day. Tried on the side, it gives exit 0, both after the twelve and with the twelve in the same pull request.

**At landing:** main now holds #966, and #958 is waiting. The product code joins by itself with both. Three ledger records need a join (`SignInAccess.jsx`, `TeacherHome.jsx`, `saveStatusModel.js`), so the set is cut again on the main of the day, and audit nine reads the joins.
