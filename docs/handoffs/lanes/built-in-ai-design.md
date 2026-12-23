# Lane: built-in AI design

Branch `claude/lane-built-in-ai-design`, cut from `main` `d542afea7b2f`. Reports to the integrator lead. Updated 2026-12-22.
The design is done and the owner has answered it (their words are at the top of the design page). Building has begun, as patches in `slice-patches/`. Nothing was merged, deployed, switched on or read from production, and no AI provider was called.

## What this lane made

`docs/plans/2026-12-22-built-in-ai-design.md`: A, the AI stays current by itself; B, a help assistant for teachers; C, help for students; one page on the company account; twelve open questions (AI-3 to AI-14; AI-1 and AI-2 moved to the lane below); polish notes.

It builds on `docs/plans/2026-12-17-platform-ai-proposal.md` (district branch), whose first slices the owner approved on 2026-12-19. It does not reopen that approval. The map of today's AI is the audit lane's page, `docs/handoffs/lanes/built-in-ai-audit.md` on `claude/lane-built-in-ai-audit`. It is not repeated here.

## What the next person must know

- **The most important item is a fault, not a design:** some tools fall back to a built-in sample problem when their data is missing or misnamed, and grade that. The audit lane found it; this lane ran its `wrong-problem.mjs` again and got the same three wrong grades (factoring, logarithm, parabola). **The lane `claude/lane-tool-sample-never-graded` is building the fix and the read-only count.** Do not design it here. This page keeps only the general rule, "nothing lost", for that fix to satisfy.
- **An answer-key check cannot see that fault.** It would read the sample's key and pass it. A3 therefore has a separate step, "Nothing lost", which must come first.
- The lead's answer ("do not train; feed it the current lists") holds, with four corrections written on the page.
- Do not demand that every question type is named in the contract. `aiAuthoringTextCurrency.test.mjs` forbids that on purpose. Ask whether each type is reached by an action.

## Measured here

| What | Result | How |
| --- | --- | --- |
| Contract size | 101,716 characters (Algebra I); 102,837 (Algebra II); 109,791 (grade 6) | `buildAuthoringContract` run in Node |
| Student actions | 93 named, 63 of them only in the list | Text of the built contract |
| Lesson files | 57 files, 1,729 questions; all compile | `teacher-import-jsons/` |
| Keyed answers put through `gradeServerResponse` | 934 tried: 625 right, 0 wrong, 309 not graded (numbers not drawn yet) | Throwaway script, not committed. All 934 are `multiAnswer`. |
| No answer writer yet | 795 questions | Same |
| Written hints | 1,431 of 1,574 Warm-Up, Classwork and Practice questions | Same files |
| Find | "exit ticket" and "reopen" return nothing | `findScreens` |

## Not done, not known

- Cost of a lesson: not measured. The page gives a planning figure only, from prices in the code.
- Whether the AI keys are set in production: not checked.
- Whether the 57 lesson files, or any lesson given to students, hold the sample-problem fault: not checked.
- The provider's extra guidelines for products serving minors: not read, here or in the legal research.
- The word mock-ups were not drawn as pictures. The help steps for reopening a DOL come from the code, not from the live screen.

## Checks

The repository's document tests (171 files that name `docs/handoffs` or `docs/plans`): 2,000 of 2,000 pass. They need `npm ci` in both the root and `functions/`; without the second, 61 fail for missing packages.

## Build order

1. HONORS-BUILDER-OFF (AI-12). 2. PROVIDER-MOVE (AI-13), off. 3. LESSON-LINKS, off: a web link in an AI's answer waits for the teacher. 4. A2 (INSTRUCTION-ALARMS) and TEST-NETWORK-GUARD: tests only. 5. A3 to A6; the parts of A3 and A5 that touch the tool-sample lane's files wait for its next gated cut. 6. C1 and C2.

**Who edits what,** agreed with `claude/lane-tool-sample-never-graded`. Theirs: `toolSchemas.js`, `authoringIntentV5.js`, `authoringIntentV5Core.js`, `questionToolContract.js`, `functions/shared/toolQuestionData*.mjs`, the grading refusals, `QuestionEngine.jsx`. This lane's: `authoringContract.js`, the cards and their tests, the whole-lesson answer-key check. Holes are sent, not edited.

## New sentences a teacher will read (for the owner to see)

Both come from decisions of 23 December 2026. Neither is on `main` yet.

1. **A secure Test on hold** (`slice-patches/secure-test-on-hold/`): "This Test is on hold until its questions have new numbers, so that no student can have seen them before. No student can start it or its Retest, even on a Test day already set. Please use another Test for now." A **student** reads: "This Test is on hold, so you cannot start it or its Retest right now. Your teacher will tell you what to do next. All the work you have done is saved."
2. **A question MathMaster cannot mark, in a Test** (Q262, `slice-patches/test-server-marked-only/`): "Question 3 (Test Q3) cannot be in a Test: MathMaster cannot check its answer, so the score would come from the student's device. Use another question type, or move this question to Classwork or Practice." For a question written in the student's browser it ends: "Use a Question Family, write one question with its answer, or move this question to Classwork or Practice." An Exit Ticket and a Quiz say the same, by the blank-submit lane's patch.

**What goes on:** a student who has already started finishes, results stay open, and Corrections go on. An archived Test can be restored. **When the hold ends,** a Test day that passed counts as missed, so the teacher sets a new day for a class that should take the Test itself.

## Waiting on the owner

Each patch says at its top which yes it needs. See `slice-patches/README.md`.
