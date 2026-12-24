# Files 8 and 9: two rows of the polish walk

24 December 2026. They go on top of `../land/B-FILES-5-TO-7.patch`, in order, with `git am`. **Each merge is the owner's own yes, by number.** The ledger also passes for the two as one pull request.

| File | sha256 | Tree after it | What a teacher sees |
|---|---|---|---|
| `8-GIVEN-QUESTIONS-COUNTED-ONCE.patch` | `48d28bc7f7505445d67ec055fed402d9f5da99293ea3105152b0876e61144292` | `ae4735062309f01ef62303bb365a5cedaf0bf566` | Row 647. Gradebook, Details, "What this student was given": "All 6 questions...", where it said 9 over six |
| `9-CASE-REVIEW-PAGES-SAY-WHOSE.patch` | `00efe44a4a0dd063fcc9663c8e2f23bd5cc8609048be2bb4795f9408eaced8e4` | `b8ef29eb7860ebeab97bd7229777e3f4506347db` | Row 668. Every printed page of a case review has the title, the student's name and ID, and "Page 2 of 5" |

**File 8.** The code moved out of `gradeEvidence.js`, which every student's first load carries, into `deliveredRigor.js`, which only the Gradebook reads.

**File 9.** The lines are CSS margin boxes: Chrome and Edge from version 131, Chromebooks included. Any other browser prints as before. It was read from a saved PDF; the browser's own print window was not seen.

**First load, both files against B:** as written, sign-in 0, student Home 573 fewer, teacher Home 573 fewer. As downloaded, student Home 199 fewer, teacher Home 182 fewer; sign-in is the same bytes as written.

| Check | Result |
|---|---|
| Ledger: 8 on B, 9 on 8, and both on B | Exit 0 |
| Lint; color check; build of each | No errors; pass, no baseline touched; builds |
| 1,435 related tests | Pass |
| `gradebookTableJourneys.mjs`, laptop and phone | Passes; 2 findings on the old code |
| `caseReviewPrintJourneys.mjs`, new, reads the PDF | Passes; 3 findings on the old code |
| `caseReviewJourneys.mjs`, laptop and phone; `supportReportPrintJourneys.mjs` | Pass |
| Full platform run | Not yet |

**Seen, not changed, for the owner's words.** File 8's line counts the questions a student has answered. With 4 of 6 answered it says "All 4 questions", over six. With one it says "All 1 question were".

![Gradebook, Details](../../pictures/given-questions-counted-once.jpg)
![Printed case review](../../pictures/case-review-pages-say-whose.jpg)
