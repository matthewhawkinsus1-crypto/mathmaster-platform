# Moving explanations and Classwork notes: the patches

Six patches from `claude/lane-design-moving-explanations`, cut on `main` `73f7c5aeb75b`. The two designs are in `docs/plans/2026-12-22-moving-mini-explanations-design.md` and `docs/plans/2026-12-22-guided-notes-design.md` on this branch. The patches name those files and do not carry them, so bring the two designs in with the first one.

| Patch | Applies on | Switch | Does anyone see a change when it merges? |
| --- | --- | --- | --- |
| WRITING-STANDARD | `main` | nothing | No. Tests and a list. |
| MOVING-EQUATIONS | the patch above | `MOVING_EXPLANATIONS`, off | No. |
| MOVING-GRAPHS | the patch above | the same switch, off | No. |
| NOTES-CLOZE | the patch above | `CLASSWORK_NOTES`, off | No. But it **needs the owner's yes on 20 bytes of first load** (below). |
| PLATFORM-WORDS | the patch above | **no switch** | **Yes. The owner's own yes is needed**, after reading [the before-and-after table](PLATFORM-WORDS-before-after.md). |
| TIPS-RENAME | `main`, alone | **no switch** | **Yes. The owner's own yes is needed.** |

Order: the first five, top to bottom. PLATFORM-WORDS also applies cleanly without NOTES-CLOZE, so it need not wait for the 20 bytes; I have not gated it that way. TIPS-RENAME can go in at any time. After NOTES-CLOZE is in, git reports one conflict in a ledger record (`docs/plans/switch-ledger/src/components/teacher/LessonPreflightModal.jsx.json`): keep the entries of both, in key order. No code conflicts.

## NOTES-CLOZE needs the owner's yes on 20 bytes of first load

**Do not open it until the owner answers.** With its switch off, it adds 20 bytes to `App`: the words `classworkNotes:null,`. The owner's rule is that nothing is added to the first load.

- **Why they are there.** The form that adds none hands the question a second group of props. I tried it, and it breaks `App hands QuestionEngine no function or object made in its render` (`tests/platform/questionEngineStableProps.test.mjs`), at `assert.equal(spreads.length, 1, 'one spread: the handlers')`: 2 where it wants 1. That test keeps the question from being drawn again on every render, so I left it as it is.
- **The baseline does not move.** `scripts/first-load-baseline.json` is untouched, and the budget check passes without a change to it.
- **As downloaded (compressed), everything up to and including this patch against `main`:** a student's Home is 707,569 bytes against 707,527 (+42), and a teacher's 821,276 against 821,226 (+50). The check stops at 709,627 and 828,676. These count the renamed files and variables too, so they are more than the 20.

## Gates

Each on its own checkout of the exact tree. 0 means passed.

| Patch | sha256 of the patch | Tree after applying | Result |
| --- | --- | --- | --- |
| WRITING-STANDARD | `862f4c410b3e3d67a252de424ae1a1f71842717206933d7be334a30ae6988fb7` | `fadd36cdeae6b5bef6b4078ef72dcfab732f21ce` | ledger 0, lint 0, build 0, first load 0, suite 1: 22034 pass, 1 fail, 2 skipped |
| MOVING-EQUATIONS | `14074ed43b92444293a6d34c9401d47b67cbcf00b04970c26fb40857c8fde878` | `7ca058904091e1719c3fde790d46985046f51b79` | **running, not finished** |
| MOVING-GRAPHS | `9aaad8f5cfcf6f23a280da2960e9cb6344ae72b622e6187f669c015401308f46` | `164cf78ac9071a669a77069023066bbd3b4c04f1` | **running, not finished** |
| NOTES-CLOZE | `3043542b5a4b299c42070a19bcac8bf84f13e3912d840e8c204ffa972162953f` | `5c8a42a53a94ba29acdeab3475f99ca06481a6fc` | **running, not finished** |
| PLATFORM-WORDS | `58ecae95c2e051cd6fb07b0867b65e05bb354d7778977bb99e3a176d72377499` | `37464b2d936ec19c50520ec123bf7816dc8f2413` | **running, not finished** |
| TIPS-RENAME | `974b428abba2c9848def45dcf2d676fea1ffc4a48bf1ebc65710c46e6da70dac` | `b9229e35d791acf1d7d864b81c1b54a15c8d616d` | **running, not finished** |

Each patch was applied to its base and gives the tree named here. The five in a row, and TIPS-RENAME, also merge without a code conflict onto the newer `main` `0bf98dfbd`; there I ran only four test files, all green, not the full suite.

**The one red in WRITING-STANDARD's suite was this container, not the patch.** `over past pull requests, the affected set includes every test changed alongside the code` (`testsAffected.test.mjs`) reads 80 past merges, and this copy of the repository held only 13. It failed the same way on `main` alone. I fetched the full history and ran that file again: all 5 tests pass, on `main` and on this patch. I did not run the whole suite a second time.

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
| WRITING-STANDARD | 4 | a lesson hint grows; an entry is added to the list |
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

- **The words that fill the notes travel with the lesson**, so a student who reads the page's code can find them. They are ungraded.
- The tips have no Spanish, as before. Each changed hint has, except one that quotes the lesson's own two labels, as before.
- Read aloud and Translate were checked by tests, not by a Spanish speaker. The 683 new Spanish lines are mine and need one to read them.
- PLATFORM-WORDS changes tests that quote the old sentences: the quotes now say the new ones, and check as much. It adds one test, that no platform hint or tip is over a limit.
- The browser checks of the moving picture and the notes passed on this code (for the notes, with TIPS-RENAME in as well). They were run by hand and are not a step in the automatic checks.
- Not mine, seen on the way: on a phone at 200% text, the Notes sheet's title and "Skip to my question" overlap.
