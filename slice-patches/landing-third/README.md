# The third part of the landing set: approved rows from older patches

**The yes:** Q347 (24 December 2026). Every row here is among its 117, and no row here is one of the held ones. It is no release.

**To land:** after `../landing-approved/` and `../landing-waiting/`, with `git am`.

| | |
| --- | --- |
| File | `13-EIGHTEEN-APPROVED-PATCHES.patch` |
| sha256 | `89cd3d6d4476ff753d6498283e5d5fc59793f19468e6ddb8ca65ba6acb1127e6` |
| Base | tree `aee02a257dd3b645286c8ee3c0d2ba28f37d7177` (the end of the twelve files) |
| Tree after it | `10ab14bc3741b462ff2b0fc7a7254d11b11abbbb` |

## What it holds

Seventeen rows, eighteen patches. The words are in `../FOR-THE-OWNER.md`, under the fix number.

| Fix | Row | Patch | Audited as |
| --- | --- | --- | --- |
| 42 | 415 | ONE-NEXT-BUTTON | `a9a29c5a2d55` |
| 43 | 498 | PATH-WRONG-CHOICE-NO-TICK | `5e6aa941a7da` |
| 44 | 477 | HOME-LEVEL-ONLY-WHEN-KNOWN | `54bafdab6622` |
| 45 | 439 | GRADES-OPENS-ON-WORK | `9ee8cc3736f6` |
| 46 | 157 | STUDENT-ACCESS-READS-LEFT | `8b946fdb0378` |
| 47 | 482 | REFERENCE-CLOSE-FITS | `f0fcf407095c` |
| 48 | 442 (the singular) | ONE-UNIQUE-STUDENT | `01c4016ec2df` |
| 49 | 462 | INSPECTOR-SAYS-WHO-GRADED | `17054a2bdcc6` |
| 54, 55 | 378 | CONDUCT-FORM-WORDS, GRADE-EXPORT-WORDS | `b98c4cab321e`, `883e2de72103` |
| 60 | 527 | PROJECTOR-LOBBY-START | `776ba2afe433` |
| 63 | 196 | WEEKLY-PATH-WEEK | `c0412f64e661` |
| 64 | 16 | REVIEW-FILLED-EXAMPLE | `dbdd30f679a1` |
| 65 | 349 | PRINT-FROM-DARK-THEME | `2b35d3573a92` |
| 67 | 26 | WEEKLY-PATH-READY | `073c3d9efe22` |
| 68 | 58 | GAME-OVER-PRIZE-LINE | `13d29cf32939` |
| 72 | 45 | PLAIN-HOME-WORDS | `97a2faaba1da` |
| 73 | 141 | TEACHER-NOT-ADDED-YET | `faa10d35b51c` |

## Joined by hand

Each keeps the queue's line and adds the patch's:

- `NeedsAttentionQueue.jsx`: the queue's "Show all" limit and the patch's sentence.
- `TeacherWorkspace.jsx`: two imports.
- `SignInAccess.jsx`: the queue's heading ("Accounts" in the new view) and the patch's left alignment.
- `GradeTransferCenter.jsx`, two places: where TEAMS sync is on, the approved words; where it is off, the queue's "Final grades as CSV files" stays.
- `WeeklyPathGoalPanel.jsx`: the queue's words for a teacher looking on, and the patch's rule for a skill that is not ready.
- `AdaptivePreview.jsx`: two imports.

`gradeExportDistrict.test.mjs` now requires both wordings, TEAMS and CSV, in full.

Three ledger records were written again for these joins. The CI lists and other ledger clashes keep both sides.

## Changed after the audit: one color

The first cut (`3b22f0cb602a`, tree `c3601852678e`) failed one plain check, `npm run audit:theme-colors`: row 349 wrote the PDF title's dark ink as a new hard-coded color. The title now takes the dark ink its page already sets (`color: 'inherit'` in `assignmentWorksheetPdf.js`). No baseline is raised. The browser check still finds every printed page the same from both themes. The one line and its ledger record are all that changed.

## Audit

Audit nine, on the first cut: **take**, once the full platform run and tool tests come back with 0 failures. Nothing owed in the file.

**Open question, with the lead:** row 196 (fix 63) and the last-three-switches lane's "On Track" patch (`bb2ff3a55dd3`) give different words for the same Weekly Path column. Nothing changes here until the lead says which words win.

## Checks on this tree

| Check | Result |
| --- | --- |
| Switch ledger from the base, workflow file, lint | Clean |
| The browser checks it adds or changes, in GitHub's fonts | All 19 pass. Three ran on this exact tree; the rest ran while it was being built (with the stamp fix in; before rows 527, 16 and 141 for 13 of them) |
| Related platform tests | The files the joins touch: 147 of 147 pass on this tree |
| Production build | Exit 0 |
| Full platform run, on `c3601852678e`: this tree but for the color below | 22,782 run, 22,780 pass, 0 fail, 2 skipped |
| Tool tests | 2,047 of 2,047 |
| Emulator suites | Not run by this lane |

**First load, against the base:**

| Page | As written | Downloaded |
| --- | --- | --- |
| Sign-in | +3 | −1 |
| Student Home | −429 | −69 |
| Teacher Home | −563 | −186 |

## Held: fix 66, the CORRECT stamp (row 23)

**Do not land** `HELD-14-NO-STAMP-OVER-ANSWER.patch` (sha256 `c48ef14f598c847d9523400951e3b876add985612b771262feb40c9319f48189`, on top of file 13, tree `6121f459a9e9efbf4d8cf82b3826466e975b84b5`) until the owner answers.

The row is approved, but it meets fix 42 (one Next button). When a student comes back later to a question they got right:

| | What says it was right |
| --- | --- |
| Before either fix | The stamp "CORRECT", "You got it — keep going", and "Question complete" |
| With file 13 (fix 42) | The stamp, and "Question complete" |
| With both | Only "Question complete". The word "Correct" is nowhere. A missed question still says "Incorrect" |

Straight after answering, "Correct! This question is complete." shows either way.
