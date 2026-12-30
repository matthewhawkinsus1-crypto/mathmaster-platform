# "Watch it" for more questions

"Watch it" (`NOTES_WATCH_IT`, off) plays a moving worked example from a note card. A teacher can pick 67 questions for it, in 12 of the 55 lesson files.

## Why only 67

Counted over the 1,378 Classwork and Practice questions of `teacher-import-jsons/`, each question's example built and looked at (questions whose numbers vary: on 12 of their versions).

| | Example moves | Example does not move | No example | All |
| --- | --- | --- | --- | --- |
| Same numbers for every student | **67** | 615 | 384 | 1,066 |
| Numbers of each student's own | 24 | 108 | 180 | 312 |
| Algebra 1 | 91 | 509 | 213 | 813 |
| Algebra 2 Honors | 0 | 214 | 351 | 565 |

"Same numbers for every student" is `canGenerateDistinctVariants` (`functions/shared/questionVariability.mjs`) saying no. Of the 312, 266 are a template in the lesson and 46 a platform question family; none is a list of written versions or an older generator.

So numbers of a student's own keep out 24 questions at most. The rest have an example that does not move, or none.

## The ways

| Way | Most it can add | Risk |
| --- | --- | --- |
| **A. One example for everyone, clear of every version** | 24 (built: 21) | Low: it is checked against every version of every question of the lesson |
| B. The moving example where the lesson wrote a still one | 12, all in the Algebra 1 Thanksgiving packets | None new; the lesson's own words are not shown on that card |
| C. Still examples made to move | 615, or 723 with way A | None new; each needs its picture made. The largest gain, and a track of its own |
| D. The student's own numbers, stopped before the last step | 24 | High: the earlier steps are often asked for too. Not recommended |

## What is built: way A

`fixedExampleFor(question, { questions })` in `src/platform/supports/workedExample/fixedExample.js`, for questions answered on the plane (a line, a system, an inequality or a system of them). It draws an example with these rules:

1. None of its lines is in any version of any question of the lesson, in any section, as a problem or an answer.
2. The point it ends on is not an answer in any version.
3. It passes the guard an example a lesson wrote is held to, against every whole answer the question has in any version. One coordinate alone ("x = -2") is not a whole answer: a system's versions have every small number between them.

`lessonLines.js` reads the versions (`lineReading.js` reads one question): each one where there are few enough to list (one question has 58,800), and otherwise the range each blank can hold, which has every version in it. What cannot be read counts as stated, so then nothing plays.

Never for a DOL, a quiz or a test. A question in one still counts under rule 1.

| | Questions |
| --- | --- |
| Numbers vary, now has an example | 21 of 24 |
| Same numbers, had none that moves, now has | 15 |
| On offer today, keeps one | 49 |
| On offer today, none is clear: would lose its button | 7 |
| On offer today, not answered on the plane: unchanged | 11 |

67 becomes 96.

**Not covered.** What is outside the lesson: detail with the owner. A number that matches by itself (a slope of 2 in both) is not counted.

## To use it

The switch is `NOTES_FIXED_EXAMPLE` (`fixedExampleSwitch.js`), off. Nothing asks it yet. In `src/platform/notes/noteExamples.js`, first line of `noteExampleFor`:

```js
if (globalThis.__NOTES_FIXED_EXAMPLE__) { const fixed = fixedExampleFor(stored, { questions }); if (fixed !== undefined) return fixed && { ...fixed, onNote: true }; }
```

### Choose once, and save it: a proposal for the note cards' owner

Choosing reads the whole lesson: 3 to 6 seconds on a fast computer for the largest, so several times that on a student's. With the line above alone, that wait falls on the first press of "Watch it".

1. **Pre-Flight chooses.** When the teacher picks a question for a card, it calls `fixedExampleFor` once and keeps the example's `numbers`, a plain object of about 300 characters.
2. **It is saved with the pick**, beside `watch`: the question's id and its `numbers`. A pick made before this has none, and plays as it does today.
3. **The student's card plays it**: `playFixedExample(numbers)`, at once. Nothing is read or compared on the student's device.
4. **A changed lesson is chosen again.** Pre-Flight already drops a pick whose question has changed. It would also choose again when any question of the lesson has: another question's new numbers can be the example's.
5. **While it chooses**, the list says so, and the page is not held: in a worker, or a question at a time.
