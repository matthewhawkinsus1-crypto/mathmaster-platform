# Platform AI: a proposal

**Date:** 2026-12-17
**Status:** proposal only. **Nothing here is built.** Nothing gets built until district separation is finished and the owner approves this design, part by part. No server function, rules file, index or screen changed for this page.
**Asked for by:** the owner, 2026-12-17, about 16:15 UTC ("Additions to think through and figure out when and if do develop. These are suggestions and you are free to think outside above and beyond the box and propose better solutions"), through the district platform lead. Recorded on `docs/commercial/owner-decisions.md` in the entry for that time.
**Reads with:** `docs/commercial/subprocessors-and-data-flows.md` (section 3, AI today), `docs/commercial/owner-decisions.md` question 46 (which AI provider), `functions/shared/districtFeatures.mjs` (the switches), `functions/shared/questionRuntimePolicy.mjs` (what help is allowed in which mode), `docs/plans/2026-12-11-report-a-bad-question-design.md` (counts that leave a district, words that do not).
**Pictures:** `docs/design/platform-ai-2026-12/pictures/`, made from the HTML in `mockups/`. Every name, class and number in them is invented.

In this page, **"the AI provider"** is the outside company whose service writes text, and **"the model"** is the program at that company that does it. Which provider and which model is the owner's, and is kept in the marked section at the end ("For the owner only: the provider and the model").

---

## The short version

1. **Create from my lesson (A).** A teacher uploads a PDF or PowerPoint they already teach from. The platform reads it on its own server, the model drafts the assignment **in the platform's own question types**, and **the platform's own code checks every question**: it must fit the question schema, and its answer key must pass the math engine. Anything the code cannot check is shown as **"needs your look"**, never passed silently. The teacher reviews it beside the slide it came from and can ask for changes in plain words; each change is shown as a proposal to keep or undo. The AI never publishes, assigns or grades. This becomes the first, recommended choice on the Create screen. The plan form, the paste route, Preflight, the question editor and the whole V5 format stay.
2. **Help (B).** A Help button on teacher screens. Answers come only from MathMaster's own help pages. Those pages are written from the real screens and **checked against the platform at every release**, so an answer cannot describe a button that no longer exists. If the pages do not cover the question, Help says so and offers to pass it on. Students get Help by buttons only at first, so no student-typed text goes to the model.
3. **The student helper (C), the part the owner is most concerned about.** I recommend **not starting with a chat box.** Start with **version 1**: buttons only ("Where do I start?", "What does this word mean?", "Check my step", "Next hint"), showing **hints the teacher approved for that question**, with "Check my step" answered by the math engine, not the AI. Version 1 sends **no student text to any outside provider**, so it needs no new agreement with a district. Typed questions (version 2) and a guided conversation (version 3) come later, each with its own switch, and only in a district that has signed a written agreement. In every version: **off during secure tests, retests, corrections and Live Challenge** (not even loaded), never sees the answer key, never sees a name, grade or accommodation, and every conversation is readable by the teacher. Section C lists honestly what can still go wrong.
4. **Suggestions (D).** Questions and suggestions from A, B and C are kept inside the district without names, grouped and counted within and across districts. A weekly "project manager" step writes what is asked, how it could work, whether it would help, and **for a popular idea it judges poor, why so many people ask**. It recommends. The owner decides. It starts no work.
5. **Usage and money (E).** One platform account with the AI provider, and MathMaster's own ledger meters **every request by district**. Each district has a monthly budget; past it, features slow down to cheaper forms rather than stop or overspend. Teacher and student limits, caching, and a cheaper model for simple jobs. Rough cost: **about $3.50 per teacher per month**, and **under $0.10 per student per month for version 1 of the helper** (about $0.20 for version 2). Assumptions are in section E.
6. **Order (F).** Import first, help second, the student helper last (the lead's view; I agree, with one step before them: move today's AI calls onto server-built requests and the metering ledger). The smallest first slice is a PDF-only import of up to 10 pages into the existing Preflight, in the demo district, behind its own switch.

---

## 0. What exists today (read 2026-12-17)

This matters because the platform **already has AI authoring**, and the proposal changes it rather than starting from nothing.

| What | Where | What it does today |
| --- | --- | --- |
| Create and Assign | `src/AssignmentIntakeBase.jsx` (4 steps: Lesson, Sections & rigor, Supports & outputs, Build & review); plan model `src/components/teacher/assignmentCreatorPlan.js` | The teacher fills in a plan. Then one of three routes: **build with MathMaster AI**, **copy the request to an outside AI tool** of their own, or **paste/upload a finished V5 JSON** (`.json` only, 5 MB). |
| One handler for all three routes | `src/app/teacher/workspaceAssignmentActions.js` (`handleAssignmentJsonReady`) | Parses V5 (`parseAssignmentBlueprintText`), compiles authoring intent (`compileAuthoringIntentV5`, `src/platform/contract/authoringIntentV5Core.js`), opens Preflight. |
| Preflight (Assignment Review) | `src/components/teacher/LessonPreflightModal.jsx`; about 40 checks in `src/platform/preflight/*` (answer keys, hints that give the answer away, impossible items, printability) | The gate before save. Per-question "Repair with MathMaster AI". |
| The AI calls | `authorAssignmentWithAI`, `repairAssignmentQuestionWithAI`, `assignmentAiSelfTest` (`functions/authoringFunctions.js`); a second provider for Honors depth (`functions/entry.js`) | Two outside providers today. The owner decided on 2026-12-11 (decision 46) to replace both with one; not built. |
| Limits and log | `assignmentAiUsage/{teacher}`, `assignmentAiAudit` | 50 builds per teacher per day, 12 seconds apart. Each call logged with outcome and size, **and the teacher's email address**. No money is counted anywhere. |
| District switch | `aiAssist` in `functions/shared/districtFeatures.mjs` | One switch for all AI authoring. On for the current district, off for any new one. The server refuses before anything is sent. |
| Student data on AI paths | `tests/platform/assignmentAiStudentDataBoundary.test.mjs` | No roster, grade, student work or accommodation is put into an AI request by the program. |
| Help for students | hint ladder (`src/platform/supports/hints/questionHints.js`) with a **leak guard** that drops a hint stating the answer (`hintLeakGuard.js`); worked examples (`src/platform/supports/workedExample/*`); Ask my teacher (`src/platform/supports/askTeacher.js`) | No AI anywhere a student can reach. |
| Where help is allowed | `functions/shared/questionRuntimePolicy.mjs` | Already has a capability named **`aiTutor`**: allowed in practice and review, refused in secure test, corrections and secure retest. Nothing reads it yet. An unknown mode is treated as a secure test. |
| In-app help for teachers | none | No help centre, tour or help button exists. Teacher guidance is markdown in the repository and words written into screens. |
| PDF or PowerPoint reading | none | The platform only *makes* PDFs. |

**Two things found while reading that should be fixed on today's code** (confirmed by the third audit, which found the first wider than first written; section 0.1 gives the smallest fix for each):
1. **The server forwards whatever request text the browser sends.** Both callables (`authorAssignmentWithAI` and `repairAssignmentQuestionWithAI`) send `request.data.prompt` to the provider, up to 240,000 characters (`functions/lib/assignmentAi.js:8`), asking for up to 30,000 output tokens (:9), with an output schema that is not strict (`strict: false`, :149) and open objects. The browser builds the request. So any signed-in teacher in a district with `aiAssist` on can send any text, of any kind, at MathMaster's cost. The 50 a day is **one counter**, `assignmentAiUsage/{teacher}`, shared with the Honors callable (`functions/entry.js:187-194`), so it is 50 across all three, not 50 each.
2. **The AI audit record stores the teacher's email** (`functions/authoringFunctions.js:284`, `:308`; `functions/entry.js:256`, `:317`). The new ledger stores the account id and the district; a name is looked up only when a district administrator opens their own district's report.

*Withdrawn:* the first version of this page said the two copies of the question-type catalogue differ. **That was wrong**: they are identical apart from their import lines, and `tests/platform/questionTypeCatalogParity.test.mjs` holds them equal (third audit).

### 0.1 Fixes owed on today's code (each a small slice for the owner, before and apart from anything in this proposal)

| Finding | Smallest fix | What it changes |
| --- | --- | --- |
| 1. Request text from the browser, large and unbounded in kind | **Step 1 (smallest):** bound it on the server: a much lower character cap per callable (the size of a real request today, measured from the audit's `promptCharacters`, with margin), a lower output cap, the request must begin with the platform's own fixed heading (as the Honors callable already requires, `functions/entry.js`), and **one counter per callable** instead of one shared. **Step 2 (proper):** the server builds the request from structured fields (assignment id, question id, the Preflight findings, the teacher's short note capped at about 500 characters); the browser sends no request text. Make the output schema strict where the provider allows it. | `authorAssignmentWithAI`, `repairAssignmentQuestionWithAI`, the Honors callable; `functions/lib/assignmentAi.js`; the browser's request builders for step 2 |
| 2. Teacher's email in `assignmentAiAudit` | Stop writing `teacherEmail` (the account id `teacherUid` is already there); a district administrator's view looks the name up when it reads. Existing records keep theirs until the retention decision (F7) removes or blanks them. | the four write sites named above |

---

## A. Create from my lesson

### A1. What the teacher sees

![Upload screen: drop a PDF or PowerPoint, choose course and kind of assignment, optional note, then Draft my assignment](../design/platform-ai-2026-12/pictures/01-import-upload.png)

1. **Assignments › Create** opens on **"Create from my lesson"** (the recommended tab). The other tabs stay: *From the question bank*, *Start blank*, *Paste a finished assignment*.
2. The teacher drops a PDF or PowerPoint (up to 40 pages or slides in the full version; 10 in the first slice), chooses the course and the kind of assignment (classwork, practice, DOL, quiz), and may add a note ("keep the 3 word problems").
3. The screen says, before anything is sent, what happens to the file (read on MathMaster's server, kept 30 days with the draft, student names removed, sent only to the district's approved provider, not kept or learned from by the provider: that last one is a **contract condition the owner must secure**, section F7).
4. About a minute later, the review opens.

![Review screen: the slide on the left, the drafted question with its checked answer key in the middle, a conversation on the right](../design/platform-ai-2026-12/pictures/02-import-review.png)

- **Left:** the slide or page each question came from. Slides that are pictures only are shown, not guessed at.
- **Middle:** the drafted question in the platform's own type (step solver, graph, table, multiple choice…), its answer key, and **how the key was checked**. Green: the math engine verified it. Amber: **"needs your look"**, with the reason and, where possible, a one-click choice ("whole number or any number?").
- **Right:** "Ask about this draft". The teacher asks for changes in plain words ("make Q4 harder like slide 12", "add a graphing version"). **Every change comes back as a proposal**, checked again by the same code, to keep or undo. The AI cannot save, publish, assign or grade.
- **Save to Library** goes through today's Preflight unchanged. Nothing reaches a student until the teacher publishes, as today.

### A2. How a draft is made (one pass, on the server)

```mermaid
flowchart LR
  F[Teacher's file] --> X[Read on the server:\ntext, math, slide pictures]
  X --> R[Remove names and\nanything that looks like a student]
  R --> M[The model drafts\nauthoring intent V5]
  M --> C[Compile with the\nplatform's compiler]
  C --> V[Schema and type checks]
  V --> E[Math engine checks\nevery answer key]
  E -->|fails| P[Repair round:\nthe failure is sent back, at most 2 rounds]
  P --> C
  E -->|still fails| N[Needs your look]
  E -->|passes| OK[Checked]
  OK --> PF[Today's Preflight]
  N --> PF
```

1. **Read the file on the server.** PDF text with its math; PowerPoint slide text and notes; a picture of each page or slide for the parts that are drawings or handwriting. Nothing runs in the teacher's browser except the upload.
2. **Remove what should not leave.** Names that look like people (from a class list on a slide), email addresses, ID numbers. This is a code step with a fixed list of patterns, and it is imperfect (section A6).
3. **The model drafts authoring intent, not raw questions.** The platform already has a compiler (`compileAuthoringIntentV5`) that turns a short statement of intent ("solve this system", "graph this line", "find the vertex") into a full V5 question with its tools and grading. The model writes that intent, constrained to a strict schema per action. This is the biggest quality lever: the model does not have to get forty fields right, only say what the question is.
4. **Compile and validate** with the code that already exists: the V5 validator, the question-type catalogue, the grading contract, the interaction contract, figure checks.
5. **Check every answer key with the math engine** (section A3).
6. **Repair rounds.** A question that fails a check goes back to the model with the exact failure ("x = 5 does not satisfy 2x + y = 11 when y = 3"), at most twice. If it still fails, it is kept and marked **"needs your look"** with the reason. **A question is never dropped silently**: the left column shows every problem the file contained and what became of it.
7. **Into Preflight.** The same 40 checks run as for any assignment today.

### A3. What code checks, and what the AI is trusted with

| Job | Done by | Notes |
| --- | --- | --- |
| Reading the file | code | Text and math from the file; pictures only for drawn parts. |
| Removing names | code | Patterns; imperfect. |
| Deciding what each problem is and which question type fits | **the model** | The one thing it is for. Shown to the teacher with the source slide. |
| Question text and wording | the model, checked by code | Length, reading level warning, no answer stated in the stem. |
| Fitting the platform's schema | **code** | Strict schema per action, then the V5 validator. A draft that does not fit is not shown as finished. |
| **The answer key** | **code: the math engine** | The model proposes a key; the engine decides whether it is right. Equations and systems: the key is substituted back into every equation, and a linear system is checked to have exactly one solution. Expressions: equivalence with the engine's own simplifier (`functions/shared/equivalentExpression.mjs`, `answerEquivalence.mjs`). Graphs: the engine checks the plotted line or curve passes through the required points and that intersections lie inside the grid. Accepted forms are generated by code from the key, not by the model. |
| Questions the engine cannot judge | **the teacher** | Interpretation, short written answers, "explain why", modelling a word problem where the setup itself is the question. Marked "needs your look". The page says plainly which types are checked by the engine and which are not. |
| Hints | the model drafts, code checks, **the teacher approves** | The existing leak guard drops a hint that states the answer. Hints are shown to students **only after the teacher approves them** (they feed section C). |
| Grading students | **code**, as today | The AI never grades. |
| Saving, publishing, assigning | **the teacher** | The AI has no function that writes an assignment. |

**An honest limit of the math engine.** It is MathMaster's own code on top of a general maths library, not a full algebra system. It verifies well what the platform grades today (linear and quadratic equations, systems, expressions, intervals, points, lines). For anything outside that, the honest answer is "not checked by the engine", and the screen says so.

### A4. "Trained": what that means in practice

The owner used the word "trained". To be straight about it: **we would not train a model.** We would make a general model reliable at one job with five things that are ours, that we control, and that we can change in a day:

1. **Instructions.** A fixed set of directions, written once and kept in the repository: what MathMaster's question types are, when to use which, what never to do. The platform already has most of this as the authoring contract (`src/platform/contract/authoringContract.js`).
2. **The platform's schema.** The model must answer in the exact shape of authoring intent for each action. An answer in any other shape is refused by code.
3. **Worked examples.** 40 to 60 pairs, each "this slide" → "this correct question", covering every question type and the hard cases (word problems, graphs from pictures, multi-part problems). Chosen and checked by a person. Kept in the repository.
4. **Checks.** Everything in A3. The checks are what make the result trustworthy, not the model.
5. **An evaluation set.** About 100 real lesson files, used with the teachers' permission and stripped of anything personal, each with the assignment a person says is right. Every change to the instructions, examples or model is run against it and scored: share of questions valid, share of keys verified by the engine, share marked "needs your look", and (later) how much teachers edited. **A change ships only if the score does not drop.**

**What actual training (fine-tuning) would be, and why not now:** feeding a model thousands of examples so it changes itself. It costs more, needs far more examples than we have, ties us to one model version, may not be offered for the model we choose, and does not remove the need for the checks. Revisit in a year, when there are thousands of teacher-approved drafts and the teacher's edits (logged as differences, no student data) show where the model goes wrong. Until then, those edits are what **a person** reads to add worked examples and evaluation cases.

### A5. What is revamped, what is retired, what stays

| | What | Why |
| --- | --- | --- |
| **Stays** | The V5 format, the intent compiler, Preflight and its checks, the question editor, Library, Duplicate, content upgrades, question repair with its preview and commit, question families, the My Path bank, Test Cycle blueprints, the graders, the hint ladder and its leak guard | They are the platform's quality. The import feeds them; it does not replace them. |
| **Stays, labelled** | Copy the request to an outside AI tool; paste or upload a finished assignment | Teachers who use their own tool keep working. The label says the platform sends nothing on that route and the district may have rules about outside tools (it already says so in the data-flows page). Whether it stays is the owner's (F7). |
| **Revamped** | Create and Assign | "Create from my lesson" becomes the first, recommended tab. The 4-step plan form becomes the optional "anything the draft should know" plus the existing section and support choices. "Build with AI from my plan" becomes the same pipeline with no file. |
| **Revamped** | `authorAssignmentWithAI`, `repairAssignmentQuestionWithAI` | The server builds the request from structured choices; the browser no longer sends request text (finding 1 in section 0). Metered by district. One provider. |
| **Revamped** | Preflight | Gains the "from your file" column and the conversation panel, for drafts that came from a file. |
| **Revamped** | `assignmentAiUsage`, `assignmentAiAudit` | Replaced by one ledger metered by district, money as well as counts, no email (finding 2). Old records kept until the retention period ends, then removed. |
| **Retired** | The second provider's Honors-depth callable (`functions/entry.js`; its name is in the owner's section at the end) | Decision 46: one provider. Honors depth becomes a request type of the one pipeline. |

### A6. What can go wrong with import, honestly

- **A wrong reading of the slide** that still passes the checks: the model reads "2x" as "2^x" and drafts a correct question about the wrong problem. The engine checks the key against the question, not against the slide. That is why the slide sits beside every question. The teacher is the check here.
- **Names slip through.** A name in a picture, or an unusual name, is not caught by patterns. The screen tells the teacher not to upload files with student information; the file is kept 30 days and then deleted.
- **Quality of question choice.** A valid question can still be a poor one for the lesson. The teacher decides.
- **Copyright.** A teacher may upload a publisher's material. The platform turns it into questions for that teacher's own class, as the teacher would by hand. Whether the terms of use need a line about this is a question for counsel (F7).
- **Time and cost** of a 40-slide deck with many pictures: the first slice caps at 10 pages, and the budget in section E applies.

---

## B. Help: step-by-step answers about the platform

![Help panel beside the gradebook: a three-step answer with a Take me there button and the help page it came from](../design/platform-ai-2026-12/pictures/03-help.png)

**What the teacher sees.** A **Help** button on teacher screens. Help knows which screen the teacher is on. The teacher types a question; the answer is numbered steps, with **"Take me there"** buttons that open the right screen, and the name and date of the help page it came from. Under the answer: *That worked*, *Not what I see*, *Suggest a feature* (these feed section D).

**Where the answers come from (grounding).** Only from **MathMaster's own help pages**, a new set of short pages, one per task ("Give one student a retake", "Turn on read-aloud for a student"). The model is given the pages that match the question and told to answer only from them. If no page matches, it says "I do not have a help page for that", offers to pass the question on, and logs it as a gap. It does not invent steps.

**How the pages stay current as the platform changes.** This is the hard part, and it is solved with code, not with the AI:
1. Each help page names the **screens and buttons** it uses, by the same names the screens use (the platform's accessible names, which tests already read: `tests/platform/accessibilityNamedControls.test.mjs`).
2. A test (in `tests/platform/`, so CI runs it) fails when a help page names a button or screen that no longer exists. A screen change that breaks a help page cannot merge until the page is fixed.
3. Pictures in help pages are taken by the existing browser drivers at each release, so they show today's screens.
4. A "Not what I see" press on an answer is logged with the page and screen, and the weekly report (D) lists pages people say are wrong.
5. Help pages are written by a person, from the screens, as part of building any new screen. Drafting them with the AI is fine; a person checks each one against the real screen.

**Cost control.** A small, cheap model; the same question on the same help version is answered from a cache with no AI call; answers are short.

**Students.** Students get Help for "how do I use this" questions (where are my grades, how do I submit), from student help pages, separate from the math helper in C. **At first, student Help is buttons only**: the student picks from a short list of topics for the screen they are on, and the help page is shown as written. **No student-typed text goes to the model**, so it needs no signed agreement. Letting students *type* a Help question sends student text to the provider, exactly like the helper's version 2: it is the owner's decision (F7) and, if yes, it needs the same district agreement and the same `recordStudentAiAgreement` check.

---

## C. The student helper

The owner is most concerned about this, rightly. A helper that hands out answers would damage learning and trust in grades; one that says something harmful to a child, or sends a child's words somewhere it should not, would damage the district's trust in MathMaster. So the design is **layers**, each able to stop a problem the others miss, and a **first version that removes most of the risk** by not using free conversation at all.

![The student helper on a classwork question: refuses to give x, asks what to do to both sides](../design/platform-ai-2026-12/pictures/04-student-assistant.png)

### C1. Three versions; recommend starting with the first

| | Version 1: approved hints, buttons only (**recommended first**) | Version 2: typed questions, answered with approved hints | Version 3: guided conversation |
| --- | --- | --- | --- |
| What the student does | Presses *Where do I start?*, *What does this word mean?*, *Check my step*, *Next hint* | Types a question; the helper picks the approved hint that fits and may reword it | Types freely; the helper asks questions back, as in the picture above |
| What writes the words | **The teacher-approved hints**, shown as written. Vocabulary from a platform glossary. | Approved hints, chosen (and optionally reworded) by the model | The model, inside the rules below |
| *Check my step* | **The math engine** says whether the new line is equivalent to the last one (the platform already checks steps in the step solver). **Offered only where there is a previous line to check against:** a question with the step solver open, or, if it is built, the "Solve it my way" work panel the audit points to on the learning page (not on this branch, so not checked here). On an ordinary typed-answer question there is no earlier line, so the button is not shown there (offering it would need a new work-lines input, which this proposal does not add). | the engine, same places | the engine, same places |
| Student text to the AI provider | **None** | Yes | Yes |
| Needs the district's written agreement for student text | **No** | Yes | Yes |
| Risk of giving the answer | Very low: hints are checked by the leak guard and approved by the teacher | Low: the model only chooses; rewording is checked | Real: see C3 |
| Risk of saying something harmful | None: no free text is written | Low | Real: see C3 |
| Cost per student | about $0 (no AI at the student's end) | under $0.10 a month | about $0.20 a month |

![Version 1: four buttons, a step checked by the math engine, and a hint the teacher approved; no typing box](../design/platform-ai-2026-12/pictures/04b-student-helper-v1.png)

**Why version 1 first.** It gives most of what a student needs on a stuck question (a way in, a word explained, "is this step right?") with no new privacy exposure, no free text written by a model, and no agreement to sign. The AI's work is moved to **authoring time**, where a teacher sees and approves every hint (from the import in A, or added in the question editor; shared-bank questions carry platform-approved hints). A question with no approved hint shows "Ask your teacher" (which already exists). It can be measured for a term before anything riskier is switched on. Versions 2 and 3 each need their own switch, their own evaluation results, and the owner's yes.

### C2. The guardrails, as layers

These apply to versions 2 and 3. Version 1 needs only layers 1 to 3 and 8.

1. **Who can have it.** A per-district switch, **off by default**, that cannot be turned on until the root administrator records the district's signed written agreement for student text going to the provider (date and document). Then the teacher's switch per class, and a switch per student (a teacher can turn it off for one student). **Ages:** grade 6 and 7 students are often under 13; I recommend versions 2 and 3 start with grades 9 to 12 only, and the district's agreement must cover younger students before they get it (owner and counsel, F7).
2. **Where it exists.** Only where the runtime policy allows **`aiTutor`** (practice and review today). **Off in secure tests, retests, corrections and Live Challenge, and in My Path checks**: the helper is **not loaded** on those screens, and the server refuses a request for them by reading the mode from the stored assignment, never from the browser. An unknown mode is a secure test (already the rule). Off on DOL, quiz and test sections, where hints are already off (`functions/shared/activityPolicies.mjs`).

   ![Secure test: the helper panel replaced by a notice that it is off during tests and Live Challenge](../design/platform-ai-2026-12/pictures/05-student-assistant-off.png)

3. **What it is allowed to see.** The question's text and figure description, the student's current work on **that question only**, the approved hints, the skill name and grade level. **Never:** the answer key, the student's name or ID, grades, other questions, accommodations or plans, the class roster. The server builds the request; the browser sends only the question's id and the student's message.
   - Because it never has the key, it cannot leak the key. It can still *solve the problem itself*, which is why layer 5 exists.
4. **What it is told.** Fixed instructions: help the student think; never state a final answer or the next full step; ask a question back; stay on this question, math, and how to use MathMaster; refuse anything else with a fixed sentence. Instructions alone are **not** a guardrail anyone should rely on; they are the first of several.
5. **Checks on every reply, by code, before the student sees it.**
   - **The answer check.** The server holds the key (the model does not). Code looks for the final answer, or an equivalent form of it, in the reply, using the math engine, and for the next full step of the solution. If found, the reply is thrown away and replaced by the next approved hint.
   - **The existing leak guard** (`hintLeakGuard.js`).
   - A length cap and a reading-level check.
   - **A safety check on the reply** (a second, small model asked one question: "is this reply off-topic, unkind, or unsafe for a child?"). A "yes" replaces the reply with a fixed sentence.
6. **Checks on every student message, before the model sees it.** A small classifier for: distress or danger (self-harm, abuse, threats), personal details (a phone number, an address), attempts to change the helper's rules ("ignore your instructions"), and clearly off-topic requests. Distress gets **fixed words chosen by the district** (counsellor, trusted adult) and an **immediate flag to the teacher**; the helper does not counsel. Who else is told is the district's own policy, not MathMaster's.
7. **Limits.** Messages per student per day (30) and per question (10); 300 characters a message; a pause after repeated refusals; the district's budget (E).
8. **Logging for the teacher.** Every conversation is kept 90 days, readable by the class's teachers and the district's administrators, and the student is told so in the panel. The teacher's weekly view counts questions per student and flags "asked for answers many times" and "stopped by the safety check".

   ![Teacher view: conversations this week, a flag for repeated answer requests, a conversation stopped by the safety check](../design/platform-ai-2026-12/pictures/06-teacher-log.png)

9. **Abuse.** Repeated off-topic or abusive messages pause the helper for that student for the day and tell the teacher. A teacher can turn it off for a student. Attempts to change its rules are counted in the evaluation (layer 10).
10. **An evaluation set before any switch-on, and at every change.** About 300 test messages written to break it: answer-extraction tricks ("just check if x is 4", "what would a wrong answer be"), step-by-step leading until the answer falls out, role-play, other languages, off-topic, distress phrased indirectly, personal details. A version is switched on only if it passes agreed thresholds (for example: no final answer given in any case; every distress case flagged). Re-run on every change of instructions or model.

### C3. What can still go wrong (versions 2 and 3)

- **Leading too closely.** A string of small nudges can walk a student to the answer without ever stating it, which trivialises the question. The answer check only catches the answer and the next full step. Mitigation: a cap of questions per item, the teacher's log, and version 1 as the default.
- **Wrong math in a nudge.** A model can be wrong and sound sure. The engine checks the student's steps, but it cannot check the model's own reasoning in a sentence. A wrong nudge on classwork is possible.
- **A missed distress message.** Indirect wording can get past a classifier. The teacher's log is the backstop, and it is after the fact.
- **False alarms.** A student writing "this problem is killing me" may be flagged. Better a flag than a miss, but it costs teacher time.
- **Personal details** typed by a student reach the provider before the classifier removes them, if the classifier runs at the provider. Mitigation: the personal-details check runs in MathMaster's own code first.
- **It does not prevent cheating.** A student can use another AI on another device. The helper makes honest help easy; it does not police dishonest help.
- **Provider outage or slowness.** The helper falls back to version 1 behaviour.
- **Over-trust.** Teachers may assume the log means everything is safe. The log is a record, not a guarantee.

---

## D. The suggestions pipeline

![Weekly report for the owner: themes with counts, districts, how it could work, and a recommendation including one popular idea judged poor, with why so many ask](../design/platform-ai-2026-12/pictures/07-suggestions.png)

1. **What is collected.** Questions asked in Help, *Not what I see* and *Suggest a feature* presses, the teacher's requests in the import conversation that the platform could not do ("can it make a matching question?"), and suggestions from students (a *Suggest* button on student Help only, not in the math helper). **Student suggestions are kept out of the model:** a student picks a category ("something is hard to find", "I wish I could…", "something is broken") and may type a line that stays inside the district for the teacher and district administrator to read; only the **category counts** reach the grouping and the weekly report. Sending student-typed suggestions to the model is the owner's decision (F7) and needs a district's signed agreement.
2. **Kept inside the district, without names.** Each item is stored with its **district**, the role (teacher or student), the screen and the time. **No name and no account id.** Text is passed through the same name-removal as A before it is stored. Raw text stays inside the district, kept 180 days.
3. **Grouped and counted.** Weekly, similar items are grouped into themes. Counts within each district, and across districts (how many districts ask). **Across districts, only counts and theme titles leave a district** (as in the report-a-bad-question design). Example words go into the owner's report only from districts whose administrator has chosen to share them.
4. **The "project manager" step.** For each theme, the larger model writes: what is being asked, how it might work in MathMaster (with the screens it would touch), whether it would improve the platform and for whom, a rough size, and **for an idea it judges poor but that many ask for, why so many ask** (what need lies under it, and a better way to meet it). It is given the help pages and this repository's plan list so it can say "this already exists" when it does.
5. **It recommends; the owner decides.** The report is a page for the owner. It opens no issue, writes no code, changes no setting and starts no lane. Each theme links to example items so the owner can check the model's reading; the model can be confidently wrong about what people mean.
6. **District administrators** see their own district's themes and counts (not other districts'), which tells them what their teachers struggle with.

---

## E. Usage and money

![District administrator's AI usage page: spend against budget, cost per part, switches and limits](../design/platform-ai-2026-12/pictures/08-district-usage.png)

### E1. One account with a pool, metered by district (recommended)

| | **One platform account, MathMaster's own meter per district (recommended)** | A separate provider account per district |
| --- | --- | --- |
| Contract with the provider (no keeping, no training, where data is processed) | Negotiated once | Once per district, or the district signs its own |
| Spend control | MathMaster's meter enforces each district's budget before each request | The provider's limits per account; MathMaster still needs a meter for teachers and students |
| Volume prices and rate limits | Pooled, better | Each district starts small |
| A district's runaway use | Could slow others; prevented by per-district throttles | Contained by design |
| Billing | MathMaster bills or includes it; the meter is the record | The district pays the provider directly |
| Operations | One key, one set of secrets | One key per district, rotated and kept per district |

**Recommendation:** one account, MathMaster's own ledger, and, if the provider lets one account carry several keys with their own spending caps, **one key per district under the one account** as a second fence. Offer a separate account only to a district whose contract requires it.

### E2. How metering works

- **Every request goes through one server helper** that **reserves, then settles**: it reads the caller's district (never from the browser), checks the district's switch for that part, then **in one transaction reserves** the request's maximum possible cost (its input size plus its output cap, at the model's price) against the district's monthly budget and the person's limit, refusing if the reservation does not fit; only then sends the request; and afterwards **settles** the reservation to the real cost from the provider's usage figures (refunding the difference, or the whole of it for a failure that never reached the model). Check-then-send would let many requests that each fit pass at once and overspend together; reserving first cannot. It writes **one ledger line** with district, part (import, help, helper, report), model tier, tokens in and out, cached tokens, cost, outcome, and the account id (teachers) or nothing (students: counted per class, never per student in the cost view).
- **Budgets and throttles, per district**, set by the root administrator, visible to the district administrator:
  - at 80% of the monthly budget, the district administrator is emailed;
  - at 100%: drafting slows to 5 a day per teacher, the helper drops to version 1 (no AI), Help keeps working on the cheap model; **nothing is spent past the budget** without the root administrator raising it.
  - a platform-wide cap and a **platform kill switch** (root administrator) stop all AI at once.
- **Per teacher:** 20 drafts a week, 60 conversation edits a day. **Per student:** 30 helper messages a day, 10 per question.
- **No waste:** the fixed instructions and examples are sent with the provider's prompt caching (charged at a fraction); a file that was already read (same file fingerprint) is not read again; Help answers for the same question and help version come from a cache; the **cheap model** does Help, classification and the student checks, and the **larger model** only drafts assignments and writes the weekly report; overnight work (the weekly report, drafting hints for bank questions) uses the provider's discounted batch service if it has one; every request has a maximum reply length; an abandoned draft is not finished.
- **What the district administrator sees:** spend against budget this month, by part, by school and by teacher; requests and refusals; the switches and limits. **Never per student**, and never the text of a conversation from this page (conversations are read from the class view, C2 layer 8).

- **Ledger retention:** recommended two years for the money lines (district, part, tokens, cost, outcome, account id for teachers), which hold no request text; the owner decides (F7).

### E3. Rough cost per month (assumptions stated)

**Price assumptions** (to be replaced by the chosen provider's price list): larger model about $3 per million tokens read and $15 per million written; small model about $1 read and $5 written; cached instructions at a tenth of the read price. A token is about three quarters of a word.

| Part | Assumed use | Per use | **Per month** |
| --- | --- | --- | --- |
| Create from my lesson | 8 drafts per teacher: 15,000 tokens read (6,000 of them cached instructions), 8,000 written, one repair round in three; 6 conversation edits each | about $0.40 a draft with its edits | **about $3.20 per teacher** (range $1.50 to $6) |
| Help | 20 questions per teacher, small model, 3,000 read, 400 written; a third answered from the cache | about $0.005 | **about $0.10 per teacher** |
| Student helper, version 1 | No AI at the student's end; hints drafted at authoring time (counted under import) | $0 | **about $0 per student** |
| Student helper, version 2 | 40 messages per student: small model plus the two checks | about $0.0025 | **about $0.10 per student** |
| Student helper, version 3 | 40 messages, longer context, the two checks | about $0.005 | **about $0.20 per student** (a heavy user: 150 messages, about $0.75, capped by the daily limit) |
| Suggestions report | weekly, batch | | **under $10 a month for the whole platform** |

**For a district of 100 teachers and 3,000 students:** about $330 a month for teachers; students $0 with version 1, about $300 with version 2, about $600 with version 3. These are estimates for planning, to be checked against the first month of the demo district's ledger.

**The full-version case** (the third audit asked for it; the planning figure above is typical use, this is the ceiling the budget must be set against):

| Part | Full-version assumption | Per month |
| --- | --- | --- |
| Import with slide pictures | 40-slide decks, 15 picture slides at about 1,500 tokens each (about 22,000 more tokens read), two repair rounds, 6 edits: about $0.80 a draft; at the cap of 20 drafts a week | **about $65 per teacher at the cap** (about $6.50 at 8 drafts) |
| Student helper v2 at its daily cap | 30 messages a day on 20 school days; **three calls a message** (the message check, the reply, the reply check), about $0.003 together | **about $1.80 per student at the cap** |
| Student helper v3 at its daily cap | same, longer context, about $0.006 a message | **about $3.60 per student at the cap** |
| Evaluation runs | import set of 100 files on the larger model, about $40 a run; helper set of 300 messages, about $1 a run; run on every change of instructions or model, say 4 a month | **about $165 a month for the platform**, not per district |

So a district of 3,000 students all at version 3's daily cap would be about $10,800 a month: the reason the per-student daily cap, the district budget and reserve-then-settle exist. Real use is a small fraction of the cap; the budget, not the cap, is what limits spend.

---

## F. How it is built, and what the owner decides

### F1. Every record carries its district from its first write

Every new collection is written only by the server, through the same district stamp every backend writer uses (`stamp(place, record)` in `functions/shared/districtTenancy.mjs`), and goes into the tenancy inventory with its scope **before** its first writer exists, so the inventory's fail-closed tests refuse an unclassified collection. The rules give browsers no write access to any of them. Reads: a teacher reads their own imports; a teacher reads their class's helper conversations; a district administrator reads their district's usage and themes; the root administrator reads the cross-district report. Each gets emulator cases in `tests/rules/`. Because the build waits for district separation to finish, stamping is on by then; the design does not depend on a backfill (every record is new).

New collections: `aiLessonImports` (the file's metadata, status and the draft; the file itself in storage under the district's path, deleted after 30 days), `aiUsageLedger` (one line per request), `aiUsageBudgets` (per district, root administrator only), `helperConversations` (90 days), `studentHelperUsage/{student}` (the per-student daily counter), `helperFlags` (distress and abuse flags, for the teacher), `helpPages` (or a file shipped with the release), `aiSuggestions` (180 days, no names), `aiSuggestionThemes` (counts), `aiSuggestionReports` (the owner's weekly page), and a platform settings document for the kill switch.

**Every path that handles a student's records must cover the new student collections** (`helperConversations`, `studentHelperUsage`, `helperFlags`): per-student deletion (`STUDENT_QUERY_COLLECTIONS` or `STUDENT_DIRECT_COLLECTIONS` in `functions/lib/admin.js`, and a seed in `tests/integration/studentDeletion/studentDeletionSeed.json`); combining two accounts (`combineStudentAccounts`, `functions/accountsFunctions.js:3741`); moving a student between classes (`reauthorizeStudentRecords`, `functions/accountsFunctions.js:120`, so a teacher who loses the student loses the conversations); the pre-production reset (`preproductionResetPreview` and its control, `functions/accountsFunctions.js:2248-2341`); the district export and purge (automatic from the tenancy inventory); and the data map.

**The upload.** The repository has **no Storage rules file and no storage target in `firebase.json`**, so nothing checked in says who may write to Storage from a browser; the bucket's live rules are whatever the console holds (the owner should look). Recommended: **signed upload URLs** issued by `startLessonImport` (one file, one path under the district and the import id, a size and type limit, valid for 10 minutes), so no browser Storage rule is needed; **and** a `storage.rules` file that refuses every browser read and write, added as a deploy target, so the bucket is closed by a checked-in rule. Both are part of the first slice.

### F2. Every new server function, as a named list

Shown to the owner before any is built (his standing rule). Every one checks the caller, the platform kill switch and the district's switch, then reserves against the budget (E2), before reading anything.

**New**
1. `startLessonImport`: a teacher starts an import; returns a **signed upload URL** for one file in the district's storage path; creates the `aiLessonImports` record. Switch `aiLessonImport`.
2. `draftAssignmentFromLesson`: reads the uploaded file, removes names, asks the model, compiles, validates, checks keys with the engine, runs at most two repair rounds, stores the draft. Switch `aiLessonImport`.
3. `reviseLessonDraft`: one conversation edit; returns a checked proposal; never saves the assignment. Switch `aiLessonImport`.
4. `discardLessonImport`: the teacher deletes a draft and its file now.
5. `purgeExpiredLessonImports` (scheduled, daily): deletes files and drafts older than 30 days, per district.
6. `askPlatformHelp`: one Help question, answered from help pages; cached. Switch `aiHelp`.
7. `askStudentHelper`: one student message (versions 2 and 3); reads the mode from the stored assignment; runs layers 3 to 7. Switch `aiStudentHelper` at level 2 or 3. **Version 1 needs no new function**: approved hints travel with the question as hints do today, and *Check my step* uses the engine already in the browser and on the server.
8. `setStudentHelperForStudent`: a teacher turns the helper off or on for one student.
9. `markHelperConversationSeen`: a teacher marks a flagged conversation as seen.
10. `purgeExpiredHelperConversations` (scheduled, daily).
11. `recordSuggestion`: a *Suggest a feature* or *Not what I see* press, stored without a name.
12. `summariseSuggestions` (scheduled, weekly): groups, counts, writes the report. Starts no work.
13. `readDistrictAiUsage`: the district administrator's usage page.
14. `setDistrictAiBudget`: the root administrator sets a district's budget and limits.
15. `recordStudentAiAgreement`: the root administrator records a district's signed agreement (date, document reference); without it, `aiStudentHelper` cannot go above level 1, and student-typed Help cannot be turned on.
16. `setDistrictStudentHelperLevel`: the root administrator sets a district's helper level (off, 1, 2, 3); **refuses 2 or 3 unless an agreement is recorded** for that district; `askStudentHelper` reads the level again on every message, so a withdrawn agreement takes effect at once.
17. `setPlatformAiKillSwitch`: the root administrator turns all platform AI off or on; writes the platform settings document with an audit entry; every AI function reads it first.
18. `notifyTeacherOfHelperFlag` (trigger on a new `helperFlags` record): puts the flag in the class teacher's To Review list at once and sends the district's chosen notice (email to the teacher by default; a district may add its counsellor contact). A distress flag does not wait for the teacher to happen to open the log.
19. `approveQuestionHints`: the teacher approves the hints of one question or a whole assignment; the server records the approval and only then copies the hints into what students can read (below).

**Changed**
20. `authorAssignmentWithAI`: builds its request on the server from structured choices; metered; one provider. Becomes the no-file case of `draftAssignmentFromLesson` and is then retired.
21. `repairAssignmentQuestionWithAI`: request built on the server from the question's id and the Preflight findings; metered.
22. `assignmentAiSelfTest`: checks the one provider. (It writes no audit record today, so the email point does not apply to it.)

23. `combineStudentAccounts`, `reauthorizeStudentRecords` (a helper inside class moves) and the pre-production reset: cover the new student collections (F1).

**Retired**
24. The second provider's Honors-depth callable in `functions/entry.js` (named in the owner's section at the end): folded into the one pipeline (decision 46).

**Hint approval is enforced on the server, not by the screen.** Drafted hints are stored in a teacher-only part of the assignment that students' reads never return. Only `approveQuestionHints` copies a hint into the student-readable question, with the approver and time. The helper (every version) serves only approved hints, read on the server. A test holds that an unapproved hint is absent from every student read and every helper reply.

### F3. Switches and their levels

| Switch | Level | Default | Who turns it on | Notes |
| --- | --- | --- | --- | --- |
| Platform AI kill switch | platform | on (AI allowed) | root administrator | Off stops every AI request in every district at once. A setting, not a code change. |
| `aiAssist` (existing) | district | off for new districts | root administrator | Keeps today's meaning: repair and plan-based building. |
| `aiLessonImport` (new) | district | **off, including the current district** | root administrator | A new capability ships off even where `aiAssist` is on. |
| `aiHelp` (new) | district | off | root administrator | Teacher Help, and student Help by buttons only. Student-typed Help is a further setting, possible only after `recordStudentAiAgreement`. |
| `aiStudentHelper` (new) | district, with a **level**: off, 1, 2, 3 | **off** | root administrator; the level by `setDistrictStudentHelperLevel`, which refuses 2 or 3 without a recorded agreement | Levels are a district setting; the switch is on/off as every switch is. |
| Helper for a class | class | off | the teacher | Within the district's level. |
| Helper for a student | student | on when the class is on | the teacher | To turn one student off. |
| Budget | district | set at switch-on | root administrator | Section E2. |

New switches follow the district-record rule in AGENTS.md: a stored record that lacks them reads them as off and stays valid, and no existing setting requires them.

### F4. Nothing on the first load

Every screen in this proposal loads on demand. The first-load budget (`npm run check:first-load`, `npm run budget:exact`) must show **zero** added bytes for sign-in, student Home and teacher Home. The Help button and the helper's buttons are placed in parts already loaded on demand (the teacher's top-bar menu that opens later, the question's support tray), or, if a button must sit in a first-load screen, it is measured, and moved if it costs anything beyond a few bytes. The screen gates for the new switches go in `src/platform/district/districtLaterScreens.js`, as `aiAssist`'s do today.

### F5. Build order and the smallest first slice

**Before anything: district separation is finished, and the owner approves this page** (or the parts he picks).

0. **Foundation:** one provider (decision 46); every request built on the server (section 0.1, step 2); the metering ledger and budgets; the audit stops storing email. Changes no screen.
1. **Create from my lesson** (A). First slice below; then PowerPoint, pictures, the conversation, then making it the recommended tab.
2. **Help** (B): the help pages and their test first (useful without any AI), then `askPlatformHelp`.
3. **Suggestions** (D): collected from the start of 1 and 2; the weekly report once there is enough to group.
4. **Student helper version 1** (C): approved hints and buttons; no student text leaves.
5. **Student helper version 2**, then 3: each only with a signed agreement, its evaluation results, and the owner's yes.

This is the lead's order (import, help, student helper last), with step 0 put first and version 1 of the helper separated from the riskier versions.

**The smallest first slice:** in the **demo district only**, behind `aiLessonImport` (off elsewhere): upload **one PDF with a text layer, up to 10 pages** (no PowerPoint, no pictures); the model drafts authoring intent; the existing compiler and validators run; the engine checks keys for **two actions it checks best (solve an equation, solve a linear system)**; every other question is marked "needs your look"; the draft opens in **today's Preflight** with the source page shown beside each question; no conversation yet. Functions: `startLessonImport`, `draftAssignmentFromLesson`, `discardLessonImport`, `purgeExpiredLessonImports`, with the foundation's ledger. Measured against the first 20 files of the evaluation set before a teacher sees it.

### F6. Tests that will hold it (when built)

- No student record, name or accommodation reaches any AI request (extending `assignmentAiStudentDataBoundary.test.mjs` to every new function), and no student-typed text reaches one from Help or suggestions unless the district's agreement is recorded.
- Reserve-then-settle: many requests at once cannot together pass the district's budget (a concurrency test in the emulator).
- An unapproved hint is never in a student read or a helper reply.
- A distress flag reaches the teacher's To Review list and notice without the teacher opening the log.
- Storage refuses every browser read and write; only a signed URL uploads.
- Deletion, combining, class moves and the pre-production reset cover every new student collection.
- `askStudentHelper` refuses every secure mode, an unknown mode, and Live Challenge, reading the mode from the stored assignment; the helper's screen code is absent from the secure exam and Live Challenge bundles.
- The answer check: a reply containing the key, or an equivalent form, never reaches the student.
- Every new collection is in the tenancy inventory, stamped, with rules cases.
- Every new function is listed in `DISTRICT_FEATURE_FUNCTIONS` under its switch (`districtFeatureGate.test.mjs`).
- Help pages name only buttons and screens that exist.
- The first-load budget shows zero added bytes.
- Each failing test is broken on purpose once to confirm it goes red (AGENTS.md).

### F7. What the owner alone decides

1. **Whether to approve this design**, and which parts.
2. **Whether student text may go to an outside AI provider at all**, and on what contract terms (his decision, already reserved: owner-decisions entry of 2026-12-17). Version 1 of the helper does not need it.
3. **The contract terms with the provider** for teacher files and for student text: no keeping, no training on our data, where it is processed, and a copy kept on file (data-flows page, section 3).
4. **The wording of the district's written agreement** for student AI, with counsel, including students under 13.
5. **Which grades** may have versions 2 and 3 (recommended: 9 to 12 first).
6. **Who pays:** included in the price, passed through, or capped per district; the default budget.
7. **Retention:** files 30 days, helper conversations 90 days, suggestions 180 days (recommended).
8. **Whether the copy-to-an-outside-tool route stays**, and whether uploaded publisher material needs a line in the terms of use (counsel).
9. **One account or one per district** (recommended: one, with a key per district if possible).
10. **Whether distress flags go beyond the teacher** (district policy; MathMaster only carries it out).
11. **Whether district administrators see their district's suggestion themes** (recommended: yes).
12. **Whether students may type in Help** (recommended: not at first; buttons only). Typed Help sends student text to the provider.
13. **Whether student suggestions may go to the model** (recommended: no; categories only).
14. **Whether district administrators may read students' helper conversations**, or only class teachers (recommended: teachers, and administrators only for a flagged conversation; a district may ask for more by its own policy).
15. **How long the usage ledger is kept** (recommended: two years; it holds no request text).
16. **The provider and the model**, below.

### For the owner only: the provider and the model

- **The provider** was decided by the owner on 2026-12-11 (`docs/commercial/owner-decisions.md`, question 46); this page does not repeat or change it. The code today still calls the two earlier providers (section 0).
- **The callable retired in F2 item 19** is `authorHonorsAssignmentWithGemini` (`functions/entry.js`); its name carries the earlier provider's name, which is why it is given only here.
- **The models:** two tiers are assumed: a **larger model** for drafting assignments and the weekly report, and a **small, cheap model** for Help, the student checks and the helper. Which models, from the chosen provider, is the owner's choice at build time, made from the evaluation sets in A4 and C2 (the cheapest model that passes them, for each job). The model name lives in server configuration, not in code, so it can change without a release of the screens.

---

## The pictures

| Picture | Shows |
| --- | --- |
| `01-import-upload.png` | Create from my lesson: upload, choices, what happens to the file |
| `02-import-review.png` | Review: source slide, checked question, conversation |
| `03-help.png` | Help: step-by-step answer grounded in a help page |
| `04-student-assistant.png` | The helper on a classwork question (version 3 shown, for comparison) |
| `04b-student-helper-v1.png` | Version 1 of the helper (recommended first): buttons, an engine-checked step, an approved hint |
| `05-student-assistant-off.png` | Secure test: the helper is off, and version 1 explained |
| `06-teacher-log.png` | Teacher's view of helper conversations and flags |
| `07-suggestions.png` | The owner's weekly suggestions report |
| `08-district-usage.png` | The district administrator's AI usage page |

To redraw a picture, open its HTML in `docs/design/platform-ai-2026-12/mockups/` in a browser at 1366 pixels wide and take a full-page screenshot.
