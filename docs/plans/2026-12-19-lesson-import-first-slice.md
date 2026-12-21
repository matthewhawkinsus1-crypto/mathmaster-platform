# Create from my lesson: the first slice, as built

**Date:** 2026-12-19. **Status:** built behind `aiLessonImport`, off for every district. Source of the design: `docs/plans/2026-12-17-platform-ai-proposal.md` (on the spine), sections A, E2, F1 to F5.

## Where each step runs (a correction to that page's section A2, step 4)

The page says the platform's compiler (`compileAuthoringIntentV5`) runs on the server after the model answers. **In this slice it does not.** That compiler is browser code (`src/platform/contract/authoringIntentV5Core.js`, about 20 `src` modules) and the functions cannot import from `src`. Today's flow is the same: the server only proxies the model, and the browser compiles and runs Preflight (`handleAssignmentJsonReady`) before anything is saved.

| Step | Where | Code |
| --- | --- | --- |
| Read the PDF's text (up to 10 pages, 10 MB, a text layer) | server | `functions/lib/lessonPdfText.js` |
| Take names, emails and ID numbers out | server | `functions/shared/lessonRedaction.mjs` |
| Ask the model, through one injected function | server | `functions/lib/lessonModelClient.js` |
| Check the keys of "solve an equation" and "solve a linear system" with the math engine; repair at most twice | server | `functions/shared/lessonKeyChecks.mjs`, `lessonDraft.mjs` |
| Every other question: "needs your look" | server (stored as such) | `lessonDraft.mjs` |
| Compile the intent, run the validators and Preflight | **browser, when the teacher opens the draft** (a later patch with the screen) | the existing code, unchanged |
| Save, publish, assign | the teacher, through today's screens | unchanged |

**The stored draft is only ever a draft.** It holds question *intent fields* (`actions`, `prompt`, `equation`, `equations`, `answer`, `note`) and a status per question, on the import record. No server path turns it into an assignment: the lesson-import modules name no collection a student reads and no function that makes an assignment (`tests/platform/lessonDraftFunction.test.mjs`, "nothing made here becomes an assignment"). The one way a draft becomes an assignment is the existing browser compile, Preflight and the teacher's own save.

## What is and is not sent to the model

Sent: the fixed instructions and schema; the PDF's text after the fixed-pattern cleaning; the course and kind; the teacher's note (500 characters at most); on a repair round, the sentence the math check gave for the key it rejected. Never sent: any roster, grade, student work, accommodation or student id; the teacher's name, email or account id; the district; the import's id; page images. The cleaning is a fixed list of patterns and is imperfect (a name in a picture or an unusual name in running text is not caught; a six-digit number in a problem is read as an id and removed); the upload screen will say not to upload a file with student information.

## Limits

10 pages, 10 MB, a text layer; compressed streams may not expand past 24 MB each or 96 MB together (a file that does is refused before the library is loaded); 20 s to read; 5 open imports and 20 drafts a week per teacher; kept 30 days; a draft's cost is reserved first against the district's month and settled to the provider's own usage figures.

## How an operator sets what the functions read (no function sets them)

- Pause AI everywhere: Firestore `platformSettings/aiKillSwitch`, field `allowed` (boolean) `false`. `true`, or no document, allows. Anything else refuses as unavailable.
- A district's monthly budget: `aiUsageBudgets/{districtId}`, field `monthlyBudgetMicros`, a whole number of millionths of a dollar (25000000 is $25, the default when there is no document). Anything else refuses as unavailable.
- Turn the feature on for one district: `features.aiLessonImport: true` in that district's profile, written with `scripts/write-district-record.mjs` (dry run first).
- The model's name is server configuration (`OPENAI_LESSON_DRAFT_MODEL`, else the assignment model's), not code. The provider is today's.

## The new dependency

`pdfjs-dist` 4.10.38, Apache-2.0, pinned exactly in `functions/package.json`, no install scripts, optional native canvas omitted. Imported only inside `functions/lib/lessonPdfText.js`, only when a draft is made. 5.x needs a canvas or a `DOMMatrix` polyfill at import in Node; 4.10.38 loads without one (it prints three warnings about rendering, which this code never does).
