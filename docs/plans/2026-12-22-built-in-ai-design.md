# Built-in AI: a design in three parts

**Design only. Nothing here is built, switched on, merged or released.** Written 22 December 2026 on `main` `d542afea7b2f`.
The owner approves by number (part A, B or C, and the questions AI-1 to AI-12). Nothing is built before that.

This page adds to `docs/plans/2026-12-17-platform-ai-proposal.md` on the district branch (`claude/district-platform-phase2`). Below it is called "the 17 December design". The owner approved its first slices on 19 December. This page does not reopen that approval. It fills the gaps that design left. What exists today is mapped in `docs/handoffs/lanes/built-in-ai-audit.md` (branch `claude/lane-built-in-ai-audit`), called "the audit" below.

## Look at this first: a right answer can be marked wrong

The audit found this. We ran its test again and saw the same.

If a lesson gives a question's numbers under a name the platform does not know, the numbers are dropped. No one is told. The platform puts in its own **sample problem** and grades that instead.

> The student reads: *Factor x² + 7x + 12.*
> The student answers 3 and 4. That is right. **It is marked wrong.**
> The answer to the hidden sample problem, x² − 5x + 6, is marked right.

Preflight shows no warning. The same happened with a logarithm question and a parabola question. Lessons pasted in from outside take the same path, so this is not only an AI fault. Nobody has checked whether a lesson already given to students has it: that needs a read of real data, and the owner's yes.

**We recommend fixing this before anything else on this page.** It is slice A1, and question AI-1.

## The short answer to your two questions

**"Is the training under way?"** No, and we recommend that you do not train one. A trained AI remembers the platform as it was on the day of training. Every new tool would make it out of date. Instead, each request carries the platform's own current lists. The AI reads them fresh every time.

**"So is it knowledgeable about the platform when creating assignments?"** Partly. This is what we measured:

| What the AI should know | Today |
| --- | --- |
| The standards, courses, section roles and the *names* of all 93 things a student can be asked to do | Current by itself. The code writes these lists. |
| *How* to write a question for each of those 93 | **30 are explained. 63 are only a name in a list.** |
| How to write hints, worked examples, reference cards and Spanish text | **Not mentioned at all**, though the platform can play them. |
| The lesson import you approved (built, switched off) | Has its own hand-written instructions. They name 2 of the 93. |

**"And providing help?"** No. There is no help assistant, and no help page a teacher can open. Part B designs one.

**"It will run on the MathMaster account."** Yes. That is the plan on file: one company account, with a meter for each district. See "What the company account must cover".

## Does "do not train, feed it the current lists" hold up?

Yes for all three parts, with four corrections.

1. **It is not true enough yet.** The lists flow by themselves. The how-to does not. Part A fixes that.
2. **There are two sets of instructions.** The lesson import does not read the lists. Part A gives both the same source.
3. **The lists are put together in the teacher's browser.** The server passes on the text it is sent. The 17 December design already says the server should build the request. Part A depends on that.
4. **Knowing the lists does not make a lesson right.** Checks do. Part A adds the two that are missing. Did the platform use everything it was given? Does its own grader accept each answer key?

| Other way | Where it would help | Verdict |
| --- | --- | --- |
| **Look up only the pages that fit** (people call this "retrieval") | Help. A question needs one or two guides, not all of them. | **Yes for part B.** The guides will be few and short. A plain word search finds the page. No special database is needed. |
| The same, for lesson building | The full instructions are about 102,000 characters for Algebra I. Sending only the parts a lesson needs would cost less. | **Later, by fixed rules.** Pick parts by course and chosen activity. Never let a search guess, because a missed rule gives a wrong lesson. |
| **Train a model on our lessons** ("fine-tuning") | It might copy our style with shorter instructions. | **Not now.** It goes stale with each release and ties us to one version of one model. We hold 57 lesson files in the repository; that is few. Every check would still be needed. Cost: not measured. Look again when there are thousands of lessons that teachers approved. |

---

## A. The AI stays current by itself

### A1. The idea: one card for each thing the AI may use

You asked that no one should have to remember to tell the AI about a new tool.

Each thing the AI may use gets one **card**. The card is kept with the feature's own code. It says:

- its name, and what the student does;
- what the author must supply;
- one small, correct example;
- which courses and sections it suits, and any limit;
- or: **"not for the AI"**, with the reason.

The AI's instructions are then built from the cards. Nobody edits the instructions.

**To be straight about it:** a person still writes the card, once, when they build the feature. No code can explain a new tool to an AI by itself. What changes is that a feature **cannot be merged without its card**, and the card's example is run to prove it works.

How the features you named would arrive:

| Feature | Its card says |
| --- | --- |
| A new tool, mode or answer format | What to supply, and an example that is built and graded |
| Moving explanations | What a worked example must supply so that it can be played |
| Classwork Notes | What a notes card holds, and its limits: 25 words, 4 blanks |
| Tips steps | How to write the steps, and the word limits |
| Hints and worked examples | How many, how long, and never the answer |
| Goal setting | **Not for the AI.** The goals are the student's own. |
| Calculator rule, grades 6 and 7 | No question or solution may count on a calculator. **The instructions do not say this today.** |

### A2. The tests that keep it true

Each one fails the build. Each is broken on purpose once, to prove that it can fail.

1. **Nothing is missing.** Every action the platform can build has a card. (Nine that it can build are not even in today's list, such as "find the zeros" and "read a table".) Every question type, tool and mode is reached by some card, or is on a short "not for the AI" list with a reason.
2. **No sample problems.** For every action: leave out what it needs, or misname it. The lesson must be refused with a plain reason. A sample problem must never appear.
3. **Every example works.** Each card's example is built by the real builder, becomes the question type the card says, and its answer is marked right by the real grader. A wrong answer is marked wrong.
4. **Nothing is left over.** Every feature name in a hand-written sentence must exist in the platform. Every screen word must be a word the screens use today.
5. **One source.** The server's copy, used by the lesson import, is the same as the original.
6. **It fits.** The instructions for each course stay under a set size, so that cards cannot quietly push up the cost.

Test 4 would catch a real case today. The instructions still say "Guided Notes". The screens now say "Tips".

One trap, so that it is not repeated. The test must **not** demand that every question type is named to the AI. 26 of the 49 types are not named, mostly on purpose: the AI says what the student does, and MathMaster picks the tool. An existing test protects that. So test 1 asks whether a type is *reached*.

### A3. How a generated lesson is checked before a teacher sees it

These run in order. Step 8 is the only one that uses the AI again.

| Step | The question it answers | Today |
| --- | --- | --- |
| 1. Shape | Is it a lesson the platform can read? | Built |
| 2. Build | Can every question be built with a real tool? | Built |
| 3. **Nothing lost** | **Did the platform use every number it was given, and add none of its own?** | **Built for graphing a system only** |
| 4. Preflight | Are there missing answers, impossible questions, answers given away in a hint? | Built, more than 20 checks |
| 5. **Answer key** | **If a student gave the keyed answer, would the grader mark it right?** | **Only for questions that come in several versions** |
| 6. Math | Is the key the true answer to the question? Solved a second way by the math engine. | Built for 2 kinds, in the import only |
| 7. Writing | Are hints, steps and tips short and plain? No answer in a hint? | Leak guard built. The writing standard is on its way to `main`. |
| 8. Repair | Send back only the failed questions, with the reason. Two tries at most. | Built in the import only |

**Steps 3, 5 and 6 are all needed.** Step 5 proves only that the key and the grader agree. They can agree on a wrong answer. They also agree on the sample problem described at the top, so step 5 alone would pass that fault. Step 3 stops it. Step 6 catches a wrong key where the engine can solve the question. Where it cannot, the question says "Needs your look". It never says "Checked".

So at first, **many questions will say "Needs your look"**, because the engine solves only a few kinds today. That number falls as step 6 grows. We would rather say so than call them checked.

**We tried step 5 on the 57 lesson files in the repository** (1,729 questions, with a throwaway script):

- 934 questions had an answer the script could write out as a student would.
- 625 of those were marked right. **None were marked wrong.**
- This does not rule out the sample-problem fault in those files. Step 5 cannot see it.
- 309 were not graded, because their numbers must be drawn first. The real check will draw them.
- 795 need a small "correct work" writer for their tool (step solver, systems, matrices, graphs and so on). That is most of the work in slice A5.

### A4. What the teacher sees

The build screens stay as they are. What is new is the result.

**Before starting (empty)**
> **Build with MathMaster AI**
> Choose the standard and the sections. MathMaster AI writes a draft. You check it and publish it.
> *Do not type student names or information.*
> [ Build draft ]

**Working (loading)**
> **Building your draft**
> ✓ Written  ✓ Built 14 questions  … Checking the answer keys
> You can leave this page. The draft will be here when you come back.
> [ Stop ]

("You can leave" holds only once the server builds the draft. Until then the line reads "Keep this page open.")

**Ready, all checks passed**
> **Your draft is ready. 14 questions.**
> **14 Checked.** We solved each one a second way, and the grader accepts each answer.
> Students see nothing until you publish.
> [ Open draft ]

**Ready, some checks failed**
> **Your draft is ready. 14 questions.**
> 11 Checked · 2 Need your look · 1 Could not be used
>
> **Question 6. Needs your look.** We could not check this answer: *x* = 4. Please solve it yourself.
> [ The answer is right ]  [ Edit ]  [ Ask AI to fix it ]
>
> **Question 9. Could not be used.** The grader did not accept the answer that came with it. It is left out of the lesson.
> [ See it ]  [ Ask AI to fix it ]  [ Remove ]

Rules for this screen:
- A question that failed is **always listed**. It is never dropped in silence.
- "Could not be used" blocks nothing else. The teacher can publish the rest.
- "Needs your look" must be answered before publishing. One press is enough.
- "The answer is right" is recorded as the teacher's decision. It never turns into "Checked".
- "Could not be used" has no "use it anyway". The grader would mark correct students wrong.

**Refused, limit reached**
> You have used today's 50 AI requests. You can start again tomorrow. Your plan is saved.

**Refused, budget or pause**
> MathMaster AI is paused for your district. Your plan is saved. Ask your district administrator.

**Failed**
> MathMaster AI did not finish. Nothing was lost. Your plan is saved.
> [ Try again ]

**Not configured, or switched off for the district**
> The AI button is not shown. Everything else on the page works.
> If the setup breaks while in use: "MathMaster AI is not available right now. Your plan is saved." The technical reason goes to the operator only.

### A5. What leaves the platform in a request

- The instructions built from the cards. They hold no school data.
- The teacher's choices: course, standards, sections, and the plan's text.
- For a repair: that one question, and the reason it failed.
- For the import: the lesson's text, after names, emails and numbers that look like IDs are removed. That filter is not perfect.

**Never sent:** a student's name, ID, grade, answer or accommodation; the class list; the teacher's email.
**Not yet held:** a teacher can type a name into a free-text box, and nothing checks that box today. Slice A6 runs the import's filter on it, and adds the line "Do not type student names or information."

### A6. What is stored

| Stored | Where | How long |
| --- | --- | --- |
| The draft, like any other draft | The teacher's assignments | As today |
| The check result for each question: Checked, Needs your look, Could not be used, and why | With the draft | As long as the draft |
| "The answer is right": which teacher, when | With the draft | As long as the draft |
| Which version of the instructions was used | With the draft | As long as the draft |
| Size and cost of the request, no text | The usage record already in place | Two years, recommended in the 17 December design (its F7, item 15) |

The text of requests is not stored by us.

### A7. Switches and the district setting

| Switch | Off means |
| --- | --- |
| `AUTHORING_CARDS` (new, in the code) | The AI gets today's instructions, letter for letter. The tests still run. |
| `AI_DRAFT_CHECKS` (new, in the code) | A draft opens in today's Preflight, with today's checks. |
| `aiAssist` (**district setting**, exists) | No AI buttons in that district. On for the current district, off for new ones. No change. |
| Pause for all AI (exists) | Every request that checks it is refused. **The Honors builder does not check it today.** See the polish notes. |

There is no new district setting. A district that has the AI has the checks. We do not offer AI drafts without them.

### A8. Slices, in build order

Small: a few files. Medium: up to about 15 files. Large: more, or touches grading.

| Slice | What it does | Size | Needs |
| --- | --- | --- | --- |
| **A1** | **Stop the sample problems.** A question whose numbers are missing or misnamed is refused, in plain words, for AI lessons and pasted lessons alike. With it, a read-only tool that lists affected questions in a lesson file. | Medium | AI-1. Not tied to any AI switch. |
| **A2** | The two alarms that need no new cards: names that no longer exist, and features missing from a list. It starts with a written list of today's gaps. The list may only get shorter. | Small | Approval of A |
| **A3** | Cards for every action, with examples that are built and graded. Instructions built from cards. Behind `AUTHORING_CARDS`. | Large; can be split by course | A1, A2 |
| **A4** | Cards for hints, worked examples, Tips, Classwork Notes, moving explanations and the calculator rule. | Medium | A3, and those features on `main` |
| **A5** | The answer-key check for the whole lesson: one "correct work" writer for each tool, most-used first. Then the result screen, behind `AI_DRAFT_CHECKS`. | Large; split by tool | A1 |
| **A6** | One source for the lesson import, and the server builds the request. | Medium | A3, and the provider change |

A1 and A5 are useful even if the AI is never used. They also check the lessons that teachers bring from outside.

**A1 needs care.** A lesson already given to students may hold such a question. Refusing it at the import does not change that lesson. Changing how it is graded would change real grades, so A1 does not do that.

### A9. Questions only the owner can answer

- **AI-1. May slice A1 (stop the sample problems) be built now, ahead of the rest?** *Recommend: yes.* Waits on it: A1, and through it A3 and A5.
- **AI-2. May someone check, read-only, whether lessons already given to students have this fault?** *Recommend: yes, once A1's tool is ready. You see the list first. Any grade change is a separate yes.* Waits on it: knowing whether any student was marked wrong.
- **AI-3. Do you approve the rest of part A?** *Recommend: yes. Start with A2.* Waits on it: A2 to A6.
- **AI-4. May a teacher publish a question we could not check, by pressing "The answer is right"?** *Recommend: yes, one press for each question.* Teachers know the math, and many good questions cannot be solved by an engine. Waits on it: the result screen in A5.
