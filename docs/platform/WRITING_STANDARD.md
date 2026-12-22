# The writing standard for short explanations

The owner accepted these limits on 22 December 2026. Why, with the measurements and five rewrites: `docs/plans/2026-12-22-moving-mini-explanations-design.md`, section 5.

| Text | Most words | Also |
| --- | --- | --- |
| A step of an example or a worked solution | 15 | |
| A "why" | 12 | |
| A hint | 20 | two sentences |
| Feedback after a miss | 20 | |
| A tip | 25 | counting its title |
| One example screen | 30 | not counting the problem |
| One example | | 8 screens |

In a hint, feedback or a tip, no sentence is over 15 words. A formula between `$` signs counts as one word. Money does not: in "$5 for a child and $9 for an adult" every word counts, because the count uses the same rule as the student's screen. When a platform hint quotes the problem, the quotation counts as one word: the lesson's author wrote it, not the hint.

**What holds it.** `tests/platform/writingStandard.test.mjs` measures every lesson file in `teacher-import-jsons/` and the My Math Path banks in `drafts/`, with the platform's own hints and examples as a student sees them. The texts that were already too long are listed in `docs/platform/writing-standard/long-explanations.txt`, one line for each place one is shown.

- **A new text** meets the limit.
- **An old long text may be corrected.** Fix a typo or a wrong number and change nothing else: it passes as long as the text has no more words than it had. It does not have to be brought to the limit. Existing lessons are shortened only when the owner says so, lesson by lesson.
- **An old long text may not grow.** The test says it is too long. Take a word out, or bring it to the limit.
- **An old long text that got shorter:** run `npm run check:writing -- --shrink` and commit the list, which records the new length. The list can only go down.

Changing a question's numbers can change which example the platform builds for it. Then the test may ask for the same `--shrink` run. Now and then the new example holds a long sentence of the platform's own that no question had before; that sentence is shortened in the platform's code, not in the lesson.

`npm run check:writing` prints each text that is too long with its file and question. The check compares by question and kind, so in one question a corrected text and a replaced one look the same. If a lesson's file or a question's id is renamed after one of its long texts was corrected, that text has to meet the limit.

**What it does not cover.** Two things a student does read are not measured: the feedback the platform itself writes after a miss (a lesson's own feedback is measured), and every Spanish text. The reading grade is not tested: the formula is unreliable on one short line. "Let's back up", reference cards, a My Math Path solution and a lesson's "common mistake" line have no limit. A teacher is not stopped: nothing in Pre-Flight reads these limits yet.
