# Built-in AI: a design in three parts

Written 22 December 2026 on `main` `d542afea7b2f`. **The owner has answered; building has begun. Nothing is merged, switched on or released.**

## The owner's answers, 22 December 2026

The integrator passed these on, in the owner's words:

> "I accept your recommendations on AI-1 to AI-14"

> "Let's use the lanes starting point fo AI10. The AI is Anthropic API and it is open."

| Question | Answer |
| --- | --- |
| AI-1, AI-2 | Yes. Built by the lane `claude/lane-tool-sample-never-graded`. The count runs once its tool is audited, in the owner's terminal |
| AI-3 | Yes: part A |
| AI-4 | Yes: a teacher may publish an unchecked question, one press for each question |
| AI-5, AI-6 | Yes: guides and plain search first. The owner checks the first 10 guides. Built by the lane `claude/lane-teacher-guides` |
| AI-7 | Decided after the 100-question test |
| AI-8 | Yes: help is written ahead only. Nothing a student types goes to an AI |
| AI-9 | Yes: one press may approve a lesson's help, but only help that passed every check |
| AI-10 | The starting point is the rule: whole numbers up to 4 digits; multiply or divide by at most 2 digits; decimals to 2 places; denominators up to 12. It will be one named constant |
| AI-11 | Yes: the live talk is left out |
| AI-12 | Yes: the Honors builder is turned off. A teacher sees it, so merging and releasing are two more yeses |
| AI-13 | The company account is with Anthropic, and it is open |
| AI-14 | $25 for each district a month, to start |

A yes to the design is not a yes to merge, to turn a switch on, or to release. Each of those is asked by itself. The rest of this page is as the owner read it.

This page adds to `docs/plans/2026-12-17-platform-ai-proposal.md` on the district branch (`claude/district-platform-phase2`). Below it is called "the 17 December design". The owner approved its first slices on 19 December. This page does not reopen that approval. It fills the gaps that design left. What exists today is mapped in `docs/handoffs/lanes/built-in-ai-audit.md` (branch `claude/lane-built-in-ai-audit`), called "the audit" below.

## Which Anthropic model: the owner's choice, in Anthropic's own words

Read on 22 December 2026. The switch is off, so nothing is waiting on this. **Either way, only a teacher's lesson request is sent. No student's name or work is sent.**

| | Option 1: Claude Opus 5.6 (set now) | Option 2: Claude Opus 5.5 |
| --- | --- | --- |
| **Price** for a million tokens (a token is about a word-piece) | "Input $4 / MTok Output $20 / MTok" [1] | The same: "Input $4 / MTok Output $20 / MTok", listed under "Legacy models" [1] |
| **Which one Anthropic suggests** | "Start with Claude Opus 5.6 for most workloads." [2] | Not the suggested start |
| **How long requests are kept** | "Prompts and model completions are retained for at least 30 days and then automatically deleted, unless they are subject to a safety investigation or we are legally required to maintain them." [3] | "All other Claude models continue to operate under your existing agreement and configured retention settings." [3] **For our account that is not settled: see below** |
| **Extra terms** | "Customer agrees that Anthropic may retain and perform safety reviews on Inputs, Outputs, and other data regarding Customer's use of the Covered Models." [4] | That clause does not apply |
| **If a district later asks that nothing be kept** | Only for "eligible enterprises", once Anthropic confirms it [3] | "keep any ZDR they have on Claude Opus 5.5 and earlier" [3]. ZDR means zero data retention, an agreement made with Anthropic |

**The same for both:** "Anthropic may not train models on Customer Content from Services." [5] And if Anthropic's safety system flags a request, it "may retain inputs and outputs for up to 2 years", even under a zero-retention agreement. [6]

**Not settled: what an ordinary account keeps with option 2.** Page [6] says two things. "Conversation content (your prompts and Claude's outputs) is not retained by default." It also names the ordinary setting "**Standard data retention** (30-day retention)". The page that should settle it is on privacy.claude.com, which this lane's network does not allow. **So do not choose option 2 believing that nothing is kept.** This lane first told the lead that; it was more than the pages show.

**Our recommendation:** keep option 1. It is the one Anthropic suggests, at the same price, and no student information is sent. Choose option 2 if you expect a district to ask for a zero-retention agreement. Changing later is one line of code and a release.

Sources, all Anthropic's own pages:

1. www.anthropic.com/pricing. No date on the page.
2. platform.claude.com/docs/en/about-claude/pricing. No date on the page.
3. support.claude.com/en/articles/15425695-covered-models. "Updated today" when read. It lists Claude Opus 5.6 as designated "December 21, 2026".
4. www.anthropic.com/legal/service-specific-terms, section F. "Effective Aug 31, 2026".
5. www.anthropic.com/legal/commercial-terms, section B. "Effective Jun 17, 2025".
6. platform.claude.com/docs/en/manage-claude/api-and-data-retention. No date on the page.

## Look at this first: a right answer can be marked wrong

The audit found this. We ran its test again and saw the same.

If a lesson gives a question's numbers under a name the platform does not know, the numbers are dropped. No one is told. The platform puts in its own **sample problem** and grades that instead.

> The student reads: *Factor x² + 7x + 12.*
> The student answers 3 and 4. That is right. **It is marked wrong.**
> The answer to the hidden sample problem, x² − 5x + 6, is marked right.

Preflight shows no warning. The same happened with a logarithm question and a parabola question. Lessons pasted in from outside take the same path, so this is not only an AI fault. Nobody has checked whether a lesson already given to students has it: that needs a read of real data, and the owner's yes.

**This comes before anything else on this page, and another lane is already building it:** `claude/lane-tool-sample-never-graded`. It builds the fix and a read-only tool that counts affected questions. That lane reports 17 of the 93 actions grading a fixed sample, and about 26 more filling in one missing number. Its page is the place to read about this fault. (The branch was not on GitHub yet when this was written.)

This page keeps one general rule, "nothing lost", which that fix should satisfy:

> **Every number and field that the author or the AI wrote is read by the tool that shows it. If one is not read, or one that the tool needs is missing, the lesson is refused with a plain reason. A tool never fills in a value of its own without saying so.**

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

The text of requests is not stored by us. The lesson import keeps the uploaded file and its draft for 30 days, as designed on 17 December.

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
| **A1** | **Stop the sample problems.** Not designed here. See the lane `claude/lane-tool-sample-never-graded`. Its fix should satisfy the "nothing lost" rule above. | That lane's | Being built there |
| **A2** | The two alarms that need no new cards: names that no longer exist, and features missing from a list. It starts with a written list of today's gaps. The list may only get shorter. | Small | Approval of A |
| **A3** | Cards for every action, with examples that are built and graded. Instructions built from cards. Behind `AUTHORING_CARDS`. | Large; can be split by course | A1, A2 |
| **A4** | Cards for hints, worked examples, Tips, Classwork Notes, moving explanations and the calculator rule. | Medium | A3, and those features on `main` |
| **A5** | The answer-key check for the whole lesson: one "correct work" writer for each tool, most-used first. Then the result screen, behind `AI_DRAFT_CHECKS`. | Large; split by tool | A1 |
| **A6** | One source for the lesson import, and the server builds the request. | Medium | A3, and the provider change |

A1 and A5 are useful even if the AI is never used. They also check the lessons that teachers bring from outside.

**One caution for A1.** A lesson already given to students may hold such a question. Changing how it is graded would change real grades, so that is a separate yes from the owner.

### A9. Questions only the owner can answer

- **AI-1 and AI-2. Moved.** They asked about fixing the sample problems and looking for lessons already affected. Both are now with the lane `claude/lane-tool-sample-never-graded`. The numbers are kept so that the others do not change. A3 and A5 wait on that fix.
- **AI-3. Do you approve the rest of part A?** *Recommend: yes. Start with A2.* Waits on it: A2 to A6.
- **AI-4. May a teacher publish a question we could not check, by pressing "The answer is right"?** *Recommend: yes, one press for each question.* Teachers know the math, and many good questions cannot be solved by an engine. Waits on it: the result screen in A5.

---

## B. A help assistant for teachers

Approved already, on 19 December: a Help button, answers only from MathMaster's own help pages, a "Take me there" button, "I do not have a help page for that", and a test that keeps the pages true. This part fits it to the new teacher view and settles the four things you asked us to decide.

### B1. The problem first: there is almost nothing to answer from

There is no help page inside the product. In the documents we found **two guides written for teachers**: one on Recovery, one on writing learning supports. There is also a set-up guide for Google Classroom. The rest is written for engineers. A few screens have a short "How this works".

We also tried the **Find** box, which is the only search a teacher has. It searches screen names only.

| A teacher types | Find shows |
| --- | --- |
| exit ticket | Nothing. The product calls it a DOL. |
| how do I reopen an exit ticket? | Nothing |
| late pass | Families, "Points & passes". Correct. |

So the guides come first. An AI with no guides could only guess, and it must not guess.

### B2. The four decisions

**Where does it live?** In the new teacher view, a **?** button in the top bar beside Find. It opens a panel on the right, and the screen behind stays in use. Guide titles also show up in Find. The older (Classic) view is left as it is. A teacher who stays on Classic does not get Help at first.

**Are guides made from the product, so that they cannot go stale?** Half and half.
- A person writes the steps. A machine cannot tell *why* a teacher would do something.
- The names of buttons and screens are **filled in from the product**. If a button is renamed, the guide changes with it.
- If a button is removed, **a test fails**, and the change cannot merge until the guide is fixed.
- At each release a browser walks the steps of every guide with made-up students.

**What may a teacher type?** Anything except a student's name. Three things hold that:
1. A line at the box: "Do not type student names or information."
2. Before anything is sent, the words are compared with the names in the teacher's own classes. If one matches, nothing is sent.
3. Emails, phone numbers and ID numbers are taken out, with the filter the lesson import uses.

This is not perfect. A nickname, or a student in another teacher's class, would get through. So the help page must never say "no student information can reach the AI".

**May it ever act?** **Never.** It shows where to click. It cannot open a DOL, change a grade or send a message. It has no way to do so: it is given text and returns text. "Take me there" opens a screen and presses nothing.

### B3. The first version needs no AI

Most questions need the right page, not a written answer. So first the panel is a **search over the guides**, with a list of the words teachers use ("exit ticket" means DOL). It costs nothing to run, and nothing leaves the platform.

The AI comes second, for questions the search cannot match. Before it is built we test the search with 100 real questions. **If the search finds the right guide nine times in ten, we recommend leaving the AI out.**

### B4. What the teacher sees

**Just opened (empty)**
> **Help**
> [ What do you want to do? ]
> *Do not type student names or information.*
> **For this screen (Class page)**
> Reopen a DOL for today · Give a class one more attempt · Close a DOL early
> [ All guides ]

**An answer**
> **Reopen a DOL (exit ticket)**
> 1. Go to **Class**, then **Class page**, and pick the class.
> 2. Find the lesson. Older ones are under **Earlier lessons**.
> 3. Beside DOL, press **Reopen DOL**. If the DOL's normal time is not over yet, the button says **Restart DOL**.
>
> This works on a day the class meets.
> [ Take me there ]
> *From the guide "Reopen a DOL". Checked against today's screens.*
> [ That worked ]  [ Not what I see ]

(These steps come from the code of the class controls. A person must check them on the real screen when the guide is written.)

**Looking (loading), AI version only**
> Looking in the guides…

**It does not know**
> **I do not have a guide for that.**
> The closest are: Close a DOL early · Give one student more time
> [ Send this question to MathMaster ]  *We will see your exact words. Take out any names first.*

**Refused: a name**
> **Is "Jordan" one of your students?** Nothing has been sent.
> Take the name out, and ask about "a student".
> [ Edit my question ]  [ It is not a student ]

**Refused: not about MathMaster**
> I can only help with using MathMaster.

**Limit reached, budget reached, AI paused, or AI failed**
> Here are the guides that match your words. *(The search still works. The teacher loses only the written answer.)*

**Not configured, or switched off**
> No AI: the panel is the guide search. Help itself off: there is no **?** button.

### B5. What leaves, and what is stored

| | Guide search | With the AI |
| --- | --- | --- |
| **Leaves the platform** | Nothing | The question after the name check, the one to three guides that match, and the name of the screen. Never the class, a student, a grade or the teacher's identity. |
| **Stored: counts** | Guide opened, "That worked", "Not what I see", by guide and screen | The same, with size and cost |
| **Stored: the teacher's words** | Never, unless they press **Send this question**. Then 180 days. | The same |

### B6. Switches, district setting and slices

| Switch | Off means |
| --- | --- |
| `TEACHER_GUIDES` (new, in the code) | No **?** button. Find works as today. |
| `aiHelp` (**district setting**, named in the 17 December design) | Guide search only. No request to any AI. Off for every district until you say so. |

| Slice | What it does | Size | Needs |
| --- | --- | --- | --- |
| **B1** | The guide format, the filled-in names, the test, and the first 10 guides | Medium | AI-5, AI-6 |
| **B2** | The panel, the search, the list of teachers' words, guides in Find | Medium | B1, and the new teacher view |
| **B3** | 30 more guides, and the browser walk at each release | Large; mostly writing | B2 |
| **B4** | The AI answer. One new server function, already on the 17 December list: `askPlatformHelp`. | Medium | AI-7, B3, the 100-question test, the provider change |

"Take me there" can open a tab. It cannot yet open a view inside a tab, such as one of the six TEAMS views, because those have no address of their own.

First 10 guides: reopen a DOL · close a DOL early · give a student more attempts · excuse a student · give a Late Pass · send grades to TEAMS · fix a TEAMS difference · contact a family · reset a student's sign-in · build and publish a lesson.

### B7. Questions only the owner can answer

- **AI-5. Do you approve guides first and the AI second?** *Recommend: yes.* Waits on it: all of part B.
- **AI-6. Who checks each guide against the real screen?** *Recommend: you, for the first 10. They take the platform's voice from you.* Waits on it: showing any guide to a teacher.
- **AI-7. After the 100-question test, may teachers' typed questions go to the AI company?** *Recommend: decide then. Yes, only if the search falls short.* Waits on it: slice B4 only.

---

## C. Help for students, within the limits

### C1. The limits come first

These come from the legal research of 22 December, in `docs/commercial/legal-research/` on the district branch. It was written by an AI assistant that is not a lawyer. It is not legal advice. We quote it and add no law of our own.

| The research says | What it means here | Page |
| --- | --- | --- |
| Google's cloud terms forbid its AI in a website "likely to be accessed by individuals under the age of 18". | No student help on Google's AI. It is a question for today's Honors builder too. | 09 |
| OpenAI's customer will not "allow minors to use OpenAI Services without consent from their parent or guardian". | No student may use it through us as things stand. | 09 |
| Anthropic's rules say that products serving minors must follow extra guidelines, in an article the research **did not open**. | Someone must read it before any move, and again before any student feature. | 09 |
| "No student-facing AI without new research: age terms, consent, disclosure, listing." | We do not design a live helper as if it were allowed. | 09 |
| COPPA applies as soon as a child under 13 uses the platform. A school's consent for parents rests on guidance, not on the rule. | Grades 6 and 7 are the most careful case. | 11 |
| FERPA reaches us through the district's contract. Texas student information law reaches us directly. | The district must know and agree in writing to any student data that goes to another company. | 11 |
| The SCOPE Act does not reach us. | It is not a reason to do less. The other limits stand. | 11 |
| Sending even de-identified student data to an AI company needs the district's written consent. "No, for now." | We do not send it. | 15 |
| Questions about habits or feelings may need a parent's consent. | Help is about the math only. | 04 |
| Every AI company must be on the list of outside companies in the district agreement. | Even when no student data is sent. | 09 |

Our own limits come on top:
- No answer to the student's own question, on any graded work.
- Nothing at all on a DOL, quiz, secure test, retest, correction or Live Challenge.
- No calculator in grades 6 and 7, in anything the help shows.
- The teacher sees what help each student opened.

### C2. The design: the AI writes it ahead, a teacher approves it, the platform shows it

**When a student presses a help button, no AI is called. Nothing about the student leaves the platform.**

You approved this on 19 December as "version 1". This is how the help gets made:

1. **While the lesson is built**, the AI writes three things for each Classwork and Practice question: up to three hints, one worked example with *different numbers*, and the meaning of any hard word.
2. **Checks run.** The answer is not in any hint. The example does not use the question's numbers or reach its answer. Every step is right, by the math engine. The words are short enough. Grades 6 and 7: every step can be done by hand.
3. **The teacher reads and approves them.** Until then, students' screens never receive them.
4. **The platform stores them with the question**, and shows them as today's hints are shown: one at a time, and another try before the next one.

Hints like this exist already. In the 57 lesson files, 1,431 of 1,574 Warm-Up, Classwork and Practice questions have written hints. What is missing is that the AI is never told how to write them, and that no one approves them one by one.

### C3. What the student sees

**On a Classwork or Practice question**, inside the Help that is there today
> [ Where do I start? ]  [ Show me one like it ]  [ What does this word mean? ]

**A hint**
> **Hint 1 of 3**
> What is being added to *x*? Do the opposite to both sides.
> *Try it. The next hint opens after your next try.*

**One like it**
> **One like it: 3x + 5 = 20** (your question has different numbers)
> 1. Take away 5 from both sides. 3x = 15
> 2. Divide both sides by 3. x = 5
> [ Back to my question ]

**Empty: no help written for this question**
> There are no hints for this one. Raise your hand, or press **Ask my teacher**.

**Loading:** none. Help arrives with the question.

**Failed: it could not be shown**
> This help did not open. Your work is saved. Press **Ask my teacher**.

**Refused: DOL, quiz or test**
> The buttons are not there. *Help is off for this one. Show what you know.*

**Refused: secure test**
> Nothing is shown and nothing is mentioned. The help is not sent to the student's device at all.

**Switched off, or not approved yet**
> The student sees what they see today.

### C4. What the teacher sees

**Approving, in Preflight**
> **Question 4. Help for students**
> Hint 1 … Hint 2 … One like it …
> ✓ Answer not given away  ✓ Steps are right  ✓ Works without a calculator
> [ Approve ]  [ Edit ]  [ Leave out ]
> [ Approve all 14 that passed every check ]

**A check failed**
> **Hint 3 gives the answer away.** It will not be shown to students.
> [ Edit ]  [ Ask AI to write another ]  [ Leave out ]

**Afterwards, for each student**
> | Student | Question | Opened |
> | --- | --- | --- |
> | *(name)* | 4 | Hint 1, Hint 2 |
> | *(name)* | 4 | One like it |

Today the platform records *that* a hint was used and *how many*. It does not record which one. This adds which one. It is a fact for the teacher, not a mark against the student, and it changes no grade.

### C5. No calculator in grades 6 and 7

The platform already holds this rule for the student's screen. The help must hold it too:
- No step says "use a calculator", or shows a result that needs one.
- Every number in the example can be worked by hand, within limits you set (AI-10).
- A check refuses the help if a step goes past those limits. It does not rely on the AI to behave.

### C6. What leaves, and what is stored

| | |
| --- | --- |
| **Leaves, while the lesson is built** | The question, its answer, the course, and the instructions. No student exists yet in this step. |
| **Leaves, when a student opens help** | **Nothing.** |
| **Stored with the lesson** | The help, the check results, which teacher approved it and when |
| **Stored with the student's work** | Which hint or example was opened, and when. Kept and deleted with that work. |

### C7. Switches, district setting and slices

| Switch | Off means |
| --- | --- |
| `aiStudentHelper` (**district setting**, named in the 17 December design), level 1 only | Students see today's hints. Off for every district until you say so. |
| The teacher's own setting for a class (same design) | That class sees today's hints. |

Levels 2 and 3 are for typed questions. **They are not built, not even switched off.** There should be nothing there to turn on by mistake.

| Slice | What it does | Size | Needs |
| --- | --- | --- | --- |
| **C1** | The AI writes hints and an example into the places the platform already has. The checks run, by-hand check included. | Medium | AI-8, AI-10, slices A1, A4 and A5 |
| **C2** | Approval, held by the server. One new function, already on the 17 December list: `approveQuestionHints`. | Medium; touches what students can read | C1, AI-9 |
| **C3** | The student's three buttons | Medium | C2 |
| **C4** | The teacher's view of which help was opened | Small | C3 |

### C8. What a live talk between a student and an AI would need first

**It cannot exist today, and we recommend no.** All of these would have to be true first. None is.

1. **New legal research** on ages, consent, notice and listing, then a lawyer's advice. The research asks for this itself.
2. **A provider whose terms allow it for minors**, with its extra guidelines read and met. Two of the three we looked at have terms against it as things stand.
3. **The district's written agreement** that students' words may go to that company, with under-13 students covered by name.
4. **The company on the district's list**, with written terms: no training on our data, deletion times, and notice of a breach.
5. **A clear notice on the screen** that the student is talking to an AI.
6. **Our written security program and posted deletion times.** The research says these must exist before any student under 13 uses the platform at all.
7. **Checks on both sides of every message.** The answer never slips out. A child in distress reaches an adult at once.
8. **A test with about 300 messages written to break it**, passed in full, and run again at every change.
9. **Your separate yes**, and each district's.

### C9. Questions only the owner can answer

- **AI-8. Do you confirm: help written ahead only, and nothing a student types goes to an AI?** *Recommend: yes. It matches your 19 December approval.* Waits on it: all of part C.
- **AI-9. May a teacher approve a whole lesson's help with one press?** *Recommend: yes, but only for help that passed every check.* Waits on it: C2.
- **AI-10. What is the most a grade 6 or 7 student should work out by hand in one step?** *A starting point for you to correct: whole numbers up to 4 digits; multiply or divide by at most 2 digits; decimals to 2 places; denominators up to 12.* This is teaching judgment, so it is yours. Waits on it: C1 for grades 6 and 7. Algebra can go first.
- **AI-11. May we leave the live talk out completely, and not even prepare for it?** *Recommend: yes. Look again only when a district asks in writing.* Waits on it: nothing. A yes saves work.

---

## What the company account must cover

*One page. Secrets are given by name only. Nobody should ever paste a key into a chat, an email or a document.*

**Today the product needs two AI companies, not one.** If the company account is with only one, part of the AI stops.

| | OpenAI | Google (Gemini) | Anthropic |
| --- | --- | --- | --- |
| **Used for** | Building lessons, fixing a question, notes and Classroom text, the health check, and the lesson import (off) | Building Honors depth only | **Nothing yet.** You chose it on 11 December to replace both. The change is not built. |
| **Secret name** | `OPENAI_API_KEY` | `GEMINI_API_KEY` | To be made. We suggest `ANTHROPIC_API_KEY`. |
| **Where it is set** | Secret Manager, in the platform's Google Cloud project | The same | The same |
| **Other settings** | `OPENAI_ASSIGNMENT_MODEL`, `OPENAI_ASSIGNMENT_REASONING_EFFORT`, `OPENAI_LESSON_DRAFT_MODEL` (not secret) | None. A change needs a release. | To be decided |
| **Is it set today?** | Not checked. We did not open the live project. | Not checked | No |
| **Concern** | Its terms on minors, if students ever used it | **Its terms, today.** See AI-12. | Read its article on products for minors before the move |

**What a lesson costs: not measured.** No AI was called for this page, and the audit did not measure it either. The platform records the size of each request, so a real figure can come from those records, with your yes to read them.

For planning only, with the prices written in the code ($3 for a million word-pieces read, $15 for a million written; not a price list):

| | Planning figure |
| --- | --- |
| One Algebra I build, the instructions and request (about 106,000 characters, or about 26,500 word-pieces) | about $0.08 |
| The same build, the longest answer allowed (30,000 word-pieces) | $0.45 at most |
| **One build** | **no more than about $0.53**, by this estimate |
| Checking the answer keys (part A) | $0. It uses no AI. |
| Guide search, and students opening help (parts B and C) | $0. They use no AI. |

Failed requests cost money too. Today some are recorded as free (the audit, section 1.5).

**What the account itself needs**
1. It belongs to the company, not to a person. Two trusted people can get in.
2. A monthly spending limit set **at the AI company**, as well as ours.
3. A copy of the terms you accepted, with the date. The research could not find which terms we are under.
4. "Do not train on our data" confirmed in writing.
5. A separate key for testing, so that a test never spends from the live one.
6. The company named in each district's agreement.

**Questions only the owner can answer**
- **AI-12. May we turn off the Honors builder now, until it moves to the one company?** *Recommend: yes.* The research calls stopping Google's AI its most urgent finding: high confidence on the words, medium that they cover our account. This builder also skips the "pause all AI" control and the spending meter. Teachers can still build Honors depth by hand or by copy and paste. Waits on it: a small change, which can go before the rest of this page.
- **AI-13. Is the company account with Anthropic open, and who are the two people?** *Recommend: open it, and tell us only that it exists.* Waits on it: the move to one company, then A6 and B4.
- **AI-14. What is the most the company will spend on AI in a month?** *Recommend: start with $25 for each district. That is the figure already in the code for the lesson import.* Waits on it: turning any new AI switch on.

---

## The twelve open questions, in the order that helps most

| First | Then | Can wait |
| --- | --- | --- |
| **AI-12** turn off the Honors builder | **AI-5** guides first | **AI-4** publish an unchecked question |
| **AI-3** part A | **AI-8** student help written ahead only | **AI-6** who checks guides |
| **AI-13** the company account | **AI-10** by-hand limits | **AI-7**, **AI-9**, **AI-11**, **AI-14** |

## Polish notes

Things we passed that fall short of a product a district pays for. Raised only. Nothing was changed.

1. **A right answer marked wrong**, by a hidden sample problem (top of this page). This is a fault, not polish. It is being fixed in its own lane.
2. **The Honors builder ignores "pause all AI"** and the spending meter.
3. **A teacher can be shown** "Set OPENAI_API_KEY in Firebase Secret Manager and redeploy authorAssignmentWithAI." A teacher can do nothing with that.
4. **When our AI fails, the message sends the teacher to an outside AI.** We cannot see or limit what they paste there.
5. **A slow question fix can stop with no message** and still use up one of the day's requests (the audit, section 1.5).
6. **The daily 50 is shared** by builds, fixes and Honors. The teacher sees no count.
7. **The grade 6 instructions carry Algebra II sections** (matrices, radicals). That is cost, and a chance to confuse.
8. **The instructions never say "no calculator"** for grades 6 and 7.
9. **The build screen offers Algebra I and II only**, though instructions exist for grades 6 to 8.
10. **Find does not know teachers' own words.** "Exit ticket" and "reopen" find nothing. This one is a small fix by itself.
11. **Views inside a tab have no address**, so no link can open them.
12. **No line at the AI box says** "Do not type student names or information."
