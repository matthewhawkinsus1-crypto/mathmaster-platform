# Moving explanations and Classwork notes: the patches

Seven patches from `claude/lane-design-moving-explanations`, cut on `main` `73f7c5aeb75b`. WRITING-STANDARD carries the two designs and the mock, because its page and its code point to them.

| Patch | Applies on | Switch | Does anyone see a change when it merges? |
| --- | --- | --- | --- |
| WRITING-STANDARD | `main` | nothing | No. Tests and a list. |
| MOVING-EQUATIONS | the patch above | `MOVING_EXPLANATIONS`, off | No. |
| MOVING-GRAPHS | the patch above | the same switch, off | No. |
| MOVING-BACK | MOVING-GRAPHS, with or without the two below | the same switch, off | No. Back stops Play; CI runs the moving checks. |
| NOTES-CLOZE | MOVING-GRAPHS | `CLASSWORK_NOTES`, off | No. It adds up to 61 bytes to the first load, which the owner accepted (below). |
| PLATFORM-WORDS | the patch above | **no switch** | **Yes. The owner's own yes is needed**, after reading [the before-and-after table](PLATFORM-WORDS-before-after.md). |
| TIPS-RENAME | `main`, alone | **no switch** | **Yes.** The integrator reports the owner's yes. |

Order: top to bottom, TIPS-RENAME apart. MOVING-BACK answers audit six and must be in before `MOVING_EXPLANATIONS` is turned on: without it, Back pressed while an example plays is undone two seconds later. It can also go in after the slices below it. PLATFORM-WORDS also applies cleanly without NOTES-CLOZE, so it need not wait for that slice; I have not gated it that way. TIPS-RENAME can go in at any time. After NOTES-CLOZE is in, git reports one conflict in a ledger record (`docs/plans/switch-ledger/src/components/teacher/LessonPreflightModal.jsx.json`): keep the entries of both, in key order. No code conflicts.

## In the new student view

Checked with `NEW_STUDENT_VIEW` on, at 1366 x 768 and 360 x 740, in the made-up school. `NEW-VIEW-CHECK.patch` (sha256 `d7e88b05c0d4dc1edf1ccfd1d7b6cb01a86d747bb6c030ce791c3555011fd82f`) is that check and its made-up lesson. It holds test files only and goes on top of the five; it has not been through the full gate.

| Part | Where it sits | Result |
| --- | --- | --- |
| Moving example | A sheet over everything: centred on the laptop, the whole screen on the phone. It opens by itself on a new skill in Classwork, and from Hint after that | The step's words, the whole picture, Play and Next are in view without scrolling. The bottom bar never covers it |
| Notes, first time | In the question's own place, before Classwork question 1, under the assignment bar | Every word and both buttons are in view and can be pressed |
| Notes, later | Behind the Notes button in the tool row, as a sheet | Holds what the student filled in, with Tips under it |

**One thing broke, and it was mine.** On the phone, a moving graph pushed the step's words below the buttons, so a student saw a graph move and no explanation. The words are now above the graph, and Play shares one row with Back and Next. That changed MOVING-GRAPHS, so its gate and the two after it start again.

Still true, and not a fault in these slices: while the notes are open, the bar above them says "Question 1 of 2".

**With the new question frame** (`claude/lane-student-view-question-frame` at `96b5f2e98`, its files laid over these slices): the same check passes on both sizes.

- Laptop: Notes is in the tools column on the right. The first-time notes sit alone in the middle, with no task or tools beside them.
- Phone: Notes is in the Tools sheet, so it is two taps away. The dot that says notes can help shows on the Tools button.
- The example's sheet covers the frame, its bottom bar and its Tools sheet.
- The two branches meet in two test files, `fakeFirestore.js` and `fixture.js`, where each adds its own lesson to a list. Keep both.

**In the owner's preview** (`claude/preview-new-student-view` at `42edb6c9c`): walked by hand at 360 x 740 as Devon Hale, from Assignments to "Everything in One Lesson": notes, the moving equation, the question, the moving graph. Nothing broke or scrolled sideways. That copy does not have MOVING-BACK. The notes said "expressions. This card is done."; they now say "Yes, expressions. This card is done.", or "The word is ..." after Show me.

To see it: `npx vite --config tests/browser/teacherWorkflow/movingNotesNewView.vite.config.mjs --host 127.0.0.1 --port 5290 --strictPort`, open `/tests/browser/teacherWorkflow/index.html?reset=1&as=student&studentId=910006&studentView=new&questions=moving`, then `/assignments/a-today/classwork/1?as=student&studentId=910006&questions=moving`.

## NOTES-CLOZE adds up to 61 bytes to the first load, and the owner accepted that

With its switch off, it adds 20 bytes to `App`: the words `classworkNotes:null,`. The owner's rule is that nothing is added to the first load. On 22 December the owner accepted this exception, as the integrator passed it on: first about 50 bytes (Q156), then **61 bytes**, as downloaded, for this slice alone. That is a yes to the bytes, not to merging. If either Home measures more than 61 for the slice alone, it stops.

The first figure, 50, was against `main`. MOVING-EQUATIONS and MOVING-GRAPHS happen to make the download 11 bytes smaller, which hid part of it.

| As downloaded | `main` | After MOVING-GRAPHS | After NOTES-CLOZE | Over `main` | This slice alone |
| --- | ---: | ---: | ---: | ---: | ---: |
| A student's Home | 707,527 | 707,516 | 707,569 | +42 | +53 |
| A teacher's Home | 821,226 | 821,215 | 821,276 | +50 | +61 |

- **Why they are there.** The form that adds none hands the question a second group of props. I tried it, and it breaks `App hands QuestionEngine no function or object made in its render` (`tests/platform/questionEngineStableProps.test.mjs`), at `assert.equal(spreads.length, 1, 'one spread: the handlers')`: 2 where it wants 1. That test keeps the question from being drawn again on every render, so I left it as it is.
- **The baseline does not move.** `scripts/first-load-baseline.json` is untouched, and the budget check passes without a change to it.
- **The check itself stops at** 709,627 bytes for a student's Home and 828,676 for a teacher's.

## For the preview of the new student view

The three patches with switches were pushed on 22 December for the preview branch only, **before their gates finished**. They work in a browser. Nothing here is ready for `main` until its row under "Gates" says so.

## Gates

Each on its own checkout of the exact tree. 0 means passed.

| Patch | sha256 of the patch | Tree after applying | Result |
| --- | --- | --- | --- |
| WRITING-STANDARD | `b60e56d568326563922e630186f76324b0ee9037095ae6887b5ead7459f95b58` | `82471e2e290755640bcd52bb1ebeb7b731485935` | ledger 0, lint 0, build 0, first load 0, suite 0: 22039 pass, 0 fail, 2 skipped |
| MOVING-EQUATIONS | `14074ed43b92444293a6d34c9401d47b67cbcf00b04970c26fb40857c8fde878` | `9899221991a0158958d4d0d1fba09852678aa6b4` | ledger 0, lint 0, build 0, first load 0, suite 0: 22049 pass, 0 fail, 2 skipped |
| MOVING-GRAPHS | `83cb4724af7f6568e71d47210ffdc9bac0233fbd8196fb41d0d64bcf054fde4f` | `77dd8cb65000135a7099195bd9a8086719271a84` | ledger 0, lint 0, build 0, first load 0, suite 0: 22050 pass, 0 fail, 2 skipped |
| MOVING-BACK | `34a1cd5a19497fc91f12c7dcd48bfa33135bc6f6c0204f196eedc9e4e4a1a55c` | `bcbc2bc2257ec59c8e1d0c0086304c8ab48c3130` | **running, not finished** |
| NOTES-CLOZE | `b90504de79c1da6ef9ea47de5e368ee97d4f54b1bd023cd8bbfc708dbf073a7e` | `df19a87c2e1f87b2ee28b905c093099c08595c1c` | **running, not finished** |
| PLATFORM-WORDS | `3ea05b30386b4b379cd130b75b3bdf60fffa626ff72e42ac74ff68457d0be437` | `99d8753f8c70c292621b4aaee538e0202a299318` | **running, not finished** |
| TIPS-RENAME | `974b428abba2c9848def45dcf2d676fea1ffc4a48bf1ebc65710c46e6da70dac` | `b9229e35d791acf1d7d864b81c1b54a15c8d616d` | ledger 0, lint 0, build 0, first load 0, suite 0: 22027 pass, 0 fail, 2 skipped |

Each patch was applied to its base and gives the tree named here. The five in a row, and TIPS-RENAME, also merge without a code conflict onto the newer `main` `0bf98dfbd`; there I ran only four test files, all green, not the full suite.

WRITING-STANDARD was audited once as `862f4c410b3e` (TAKE WITH CHANGES). This is the re-cut with all four changes: money is no longer read as a formula, the problem a platform hint quotes is left out of the count, the page says what is not measured, and the designs are carried. The list went from 3,273 texts to 3,280: 22 came on, 15 came off.

It also has the integrator's ruling of 22 December: **an old long text may be corrected without being brought to the limit, as long as it gets no longer.** The test is `an old long text can be corrected without being rewritten: one word changed passes, one word more fails`. To know which old text was corrected, the list now has one line for each place a text is shown (7,899 lines for the 3,280 texts) and its length.

I tried it on the real lesson files, one change at a time. 230 changed words: none called too long, and 2 asked for the list to be brought up to date, which is one command. 89 changed numbers in a question: 6 asked for that, and 2 were called too long, because the new numbers made the platform build an example with a long sentence of its own. That sentence is the platform's to shorten, not the lesson's.
 No file under `src/` or `functions/` changed in any of the patches above it.

If your copy of the repository has a short git history, `testsAffected.test.mjs` fails, on `main` too: it reads 80 past merges. Fetch the full history first.

An earlier gate of this work was red, and rightly: the new switch had no row in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`. Both switches have one now.

## With the switches off

Compared build against build, with the build's own stamps held still:

| File | `main` | After NOTES-CLOZE | Loaded |
| --- | ---: | ---: | --- |
| `App` | 295,900 | 295,920 (+20) | **first load** |
| `LessonPreflightModal` | 168,804 | 168,809 (+5) | when a teacher opens Pre-Flight |
| `WorkedExamplePlayer` | 19,050 | 19,276 (+226) | when an example is opened |
| `QuestionEngine` | 430,990 | 430,964 (−26) | with a question |

- The rest are values that are empty with the switch off. The screens draw what they drew.
- PLATFORM-WORDS makes the question files smaller and leaves the first load as it is.

## Planted faults

Each fault was put in, the tests were run, and it was taken out. Every one turned a test red.

| Patch | Faults | Examples |
| --- | ---: | --- |
| WRITING-STANDARD | 8 | one word is added to an old long hint; a line is added to the list; money is read as a formula |
| MOVING-EQUATIONS | 7 | the wrong sign is struck out; the switch ships on; the picture moves under reduced motion |
| MOVING-GRAPHS | 3 | an old point moves again; the line is drawn before the rise |
| TIPS-RENAME | 2 | the old name comes back on the card, or in Pre-Flight |
| NOTES-CLOZE | 10 | a wrong word is kept; notes show on a DOL practised late; a card reports work to the gradebook |
| PLATFORM-WORDS | 5 | a hint grows; a hint loses its Spanish; a hint gives a wrong product |

Two of these (the picture read aloud in MOVING-EQUATIONS, and "start" not saved in NOTES-CLOZE) first stayed green. I made the test stricter each time.

## The one way to draw an example board

For the lane that drafts the solver changes. This is what MOVING-EQUATIONS and MOVING-GRAPHS assume:

- The engine makes every line of mathematics. The picture reads only the board's own `before`, `applied`, `after` and `label`, and `board.stage`, which the engine also makes. It writes no mathematics and no parentheses itself.
- The check at the end moves whole lines, whatever they say. So a new way to write the check (the solver design's slice 8) needs no change here.
- If a board gains a new kind of line, the picture shows it still until `movingStage.js` is told how it moves.

## Not built

- **Teacher-led reveal, "record my own", and "create from my lesson".** Not decided, as the brief says.
- **The Pre-Flight warning for long texts** in a teacher's own lesson, and the limits in the authoring guide. Today only the test holds the limits.
- **A grade for finishing the notes.** The owner accepted "worth one question when a teacher chooses it". This first slice is ungraded only.
- **No teacher view of who finished the notes**, no notes in a lesson file, and no "copy of notes" or "fewer blanks" for a support plan.
- **243 hint lines the shortening did not reach.** They are in tools no lesson file or question family here uses today (complex numbers, regression, fractions, logarithms and others). A teacher who builds a question with one of those tools still sees long hints. The count is of lines in the code, so it is approximate.
- **Worked example steps, reasons and screens.** The brief's sixth slice was hints and tips. The platform's own long steps (435), reasons (85) and screens (152) are still on the list.
- "Let's back up", reference cards, My Math Path solutions and common-mistake lines have no limit yet.

## Worth knowing

- **TIPS-RENAME** is open as draft #894, and the integrator reports the owner's yes to merging it when green. The sign-in page will say "Algebra practice, tips, interactive graphing and daily …".
- **TIPS-RENAME, found by audit six and not changed:** the server's reason for a wording-only repair still says "prompt or guided notes" (`functions/lib/teacherQuestionRepair.js:101`), and a teacher may see it. No test holds the button's new word, "Previous tip".
- **A small gap in WRITING-STANDARD, found by audit six and left for the next re-cut:** an author's new long text passes if it takes the place of a listed platform text of the same question and kind that was at least as long. Matching on who wrote the text should close it.
- **The words that fill the notes travel with the lesson**, so a student who reads the page's code can find them. They are ungraded.
- The tips have no Spanish, as before. Each changed hint has, except one that quotes the lesson's own two labels, as before.
- Read aloud and Translate were checked by tests, not by a Spanish speaker. The 683 new Spanish lines are mine and need one to read them.
- PLATFORM-WORDS changes tests that quote the old sentences: the quotes now say the new ones, and check as much. It adds one test, that no platform hint or tip is over a limit.
- The browser checks of the moving picture and the notes passed on this code (for the notes, with TIPS-RENAME in as well). They were run by hand and are not a step in the automatic checks.
- Not mine, seen on the way: on a phone at 200% text, the Notes sheet's title and "Skip to my question" overlap.

## Polish notes

Raised only, not fixed here. All seen on 22 December in the made-up school with `NEW_STUDENT_VIEW` on. "Laptop" is 1366 x 768 and "phone" is 360 x 740.

| Screen, and how to reach it | What a person sees | Why it reads as unfinished | Who meets it |
| --- | --- | --- | --- |
| Student Home, laptop | The side rail and a row of coloured buttons both go to the same six places. "All work saved" is on screen twice, and so are the name and period | The old menu was left under the new one | Every student |
| Any lesson question, laptop, without the question frame | The page opens part-way down, with the due-date card cut in half by the top bar | It looks as if the page loaded in the wrong place | Every student |
| Any lesson question, phone, without the question frame | "Show progress" drops to a row of its own under the bar | The bar looks too full for its space | Every student on a phone |
| Your task box on a question, phone | "YOUR TASK" is on the left; the problem is centred, smaller than the work, and tight against "Language tools" | The most important line looks like the least important | Every student on a phone |
| Equation solving board (Classwork "Solve 4x + 7 = 23.") | The board shows "4x +7" and "3x  −5": a gap before the sign, none after it | Uneven maths spacing | Students solving equations |
| Tool row under a question | Notes, Hint and Read use emoji; Calculator, the rail and Full screen use drawn icons | Two styles in one row, and emoji look different on every device | Every student |
| Question picker in the lesson bar, laptop | It said "Classwork Q2 · Opens 11:35 AM" while that question was already open on screen | It contradicts the page. It may come from the made-up timetable | Students working before a set opening time |
| A question the site cannot draw | "This question could not be displayed", with Hint and "Submit, uses 1 of 3 tries" still under it | It offers tries on a question that is not there | Rare; seen with old sample data |
| Worked example of a graph | The grid has no numbers or letters on its axes | Point labels are the only way to read it. The question's own graph has them | Students in graphing lessons |
| Opening notes, with `CLASSWORK_NOTES` on | The bar says "Question 1 of 2" while no question is on screen | It names something else | Students whose teacher turns notes on |
