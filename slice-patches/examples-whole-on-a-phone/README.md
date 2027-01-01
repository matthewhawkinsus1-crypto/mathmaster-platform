# A worked example's long equation is not cut off on a phone (EX3)

**Waits for the integrator's yes to `WorkedExamplePlayer.jsx` and the owner's yes (EX3). Applied nowhere. Some final checks are still running; see "What ran".**

| | |
|---|---|
| Patch | `EXAMPLES-ARE-WHOLE-ON-A-PHONE.patch` |
| sha256 | `99845493ff55b1d43e4efeb8b100942b7f315b8f53c77bd82019ca2877add5c4` |
| Base | main `39c9edb0c258` (tree `64c2a6711931`) |
| Tree after it | `076ffaeb2df7df4174687fdb320ed86186c6c7e4` |
| Server functions | none |
| Switch | none: it changes what students see today, on narrow screens or with large text |
| Ledger | one step, exit 0; 4 hunks, all box (a), proposed |

## What is wrong on main

In a worked example a formula is drawn in one piece. A long one in the problem, a written step or the answer runs past the slide on a phone, and its end is cut off. What stands in the slide cannot be reached at all. The problem kept in sight above the slide can be, by moving the whole pop-up sideways.

## What the patch does

In the problem, the written steps and the answer, in a new file, `WholeWords.jsx`, loaded only with the example player:

1. **Where everything fits, the words are drawn as on main.** Nothing moves.
2. **Where an equation does not fit, it goes on to a new line after each equals sign.** It is not broken inside brackets, `\left … \right` or `\begin … \end`, nor at `>=`, `<=`, `!=` or `==`. Where a dollar sign could be a price, nothing is broken.
3. **What is still too wide scrolls inside its own line.** That line is then a named Tab stop ("Step 3 of 4, scrolls sideways"), and its cut end fades.
4. **A screen reader is given the words as on main**, each equation whole and once.

## How many examples

5,925 example texts, from all 873 questions with an example, drawn with main's code and with the patch on a test page. A text counts as cut if it is more than one pixel past the edge.

| Width and text | Questions cut on main | With the patch | Questions where something still scrolls |
|---|---|---|---|
| 1366 px, ordinary | 0 | 0 | 0 |
| 390 px, ordinary | 20 | 0 | 2 |
| 360 px, ordinary | 28 | 0 | 4 |
| 320 px, ordinary | 52 | 0 | 15 |
| 1366 px, 200% | 20 | 0 | 2 |
| 390 px, 200% | 178 | 0 | 106 |
| 360 px, 200% | 181 | 0 | 133 |
| 320 px, 200% | 218 | 0 | 163 |

Where a text fits on main, none changed, at any of the eight.

## What to know about it

- **The "Why" box is not covered.** A long formula there would still be cut. It would also widen the slide's grid, so the step above it would be cut too, with no scroll and no fade. No example today does this: none of 1,201 Whys has a marked formula. A teacher's own example could. Found by track 13's auditor, for a later patch.
- **In forced colours the fade does not show.** A line that is still too wide scrolls, but nothing marks its cut end: at 320 px and 200% text a cut plus can read as a minus.
- **Where one side of an equation is itself too long, the fade hides more than an end.** In question `m3l1h-cw-6` at 320 px and 200% text, "1.4(9x − 5) − 1.4x = 0.25(x + 3) + 47" rests as "1.4(9x − 5)" over "0.25(x + 3)". Both look almost complete, and the equals sign is out of sight until the line is scrolled. On main that end cannot be reached. Two ways on, for a later patch: a narrower fade, or a second break before a plus or minus where a side does not fit, which would also spare many of the 163 questions that scroll. Found by track 6's auditor.
- **A line that scrolls is an empty region to a screen reader.** Its Tab stop has a name, but its words are hidden, because the spoken copy stands beside it. The moving mend keeps the spoken copy inside. Track 6's auditor made no condition of it.
- **The new browser check is in no CI job.** `every-question-renders` already has the right server; it would need `node tests/browser/wholeWords.mjs`, about four minutes. That file is the integrator's.

## How it sits with the others

| With | Result |
|---|---|
| The moving mend (row 129, `37f912f9e40f`), on main | either order, tree `f66bce11dcee` |
| 01 to 28 | **use the joined file** in `on-the-posted-series/`, sha256 `64022882f4ec21aef70773cf0d578131e6b1ab750448bb1fb826c44a87439734` |

The order is: the posted end (tree `d2941fbe7e47`), 01 to 28, then the joined file, tree `bed1954fb3d1`. The moving mend goes before or after it, tree `bdea599af2b8`. The joined file does not apply without 01 to 28, and the main patch does not apply there. The product change is the same in both.

## What ran

Browser runs are on the shared sealed rig, in Chromium, on test pages, not the whole app.

| Run | Result |
|---|---|
| The new check, `tests/browser/wholeWords.mjs`, with the patch | 73 ok, 0 fail |
| The same on main | 43 ok, 28 fail |
| Mutation: never breaks | red, 3 fail |
| Mutation: breaks before the equals sign | red, 10 fail |
| Mutation: no fade | red, 7 fail |
| Mutation: no name or Tab stop | red, 7 fail |
| Mutation: sizes are not watched, so a formula drawn late is missed | red, 4 fail |
| Mutation: drawn anew where it fits | red, 5 fail |
| Mutation: read out twice | red, 11 fail |
| Mutation: not put back when it fits again | red, 1 fail |
| Mutation: no room above and below for a fraction | red, 1 fail |
| Mutation: the fade covers the answer's edge | red, 8 fail |
| CI jobs `student-replays`, `student-teaching`, `every-question-renders`, `pass3-student-screens`, `pass3-student-screens-2`, with the patch | all pass |
| CI jobs `student-runtime-2`, `browser-accessibility-ratchet`, `teacher` | RUNNING or next |
| The whole suite, with lint | NEXT |
| With the moving mend, and with 01 to 28, in a browser | NEXT |
| Near tests on the joined file | 143 pass, 0 fail |
| First load (sign-in, student Home, teacher Home), moving off | -1, 0, +1 bytes |
| First load, moving on | 0, 0, 0 bytes |
| First-load budget check, moving off and on | within baseline |
| Built site against main's | only the player's own file and the build's manifest differ; the player is about 1.7 KB more, compressed |

**Not run:** Safari and Firefox; a real phone; a real screen reader.

## Audits

- **Track 13's auditor, 1 January 2027: TAKE**, "No change is owed before it lands." Trees rebuilt; their own sweep of the long examples, none cut at 390, 320, 360 at 200% and 320 at 200%; every width from 300 to 470 px comes to rest both ways; what a reader is given is unchanged on 4,178 slides; 73 ok and 28 red on main; six breaks of their own, all red; 2,496 older browser checks and 514 near tests passed.
- **Track 6's auditor, 1 January 2027: TAKE**, on the main patch and on the joined file; "No change owed in the patch". Every sixth question on the real question engine, 141 with an example, none cut with the patch; 444 equations broken with nothing lost; 73 ok; 2,467 older browser checks and 199 near tests passed; five breaks of their own, all red. **The three together in a browser** (01 to 28, the joined file, the moving mend): all pass, with 295 tests. They ran the joined file on the trial base, not on the posted end. Touch events scroll the line to its end.
- Neither TAKE covers the whole suite, Safari, Firefox, a real phone or a real screen reader.
