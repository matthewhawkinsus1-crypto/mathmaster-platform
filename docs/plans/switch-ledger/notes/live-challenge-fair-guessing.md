# Live Challenge: guessing does not pay

LC-4 and step 2 of LC-19 in `docs/plans/2026-12-22-live-challenge-game-design.md`, accepted by the owner on 2026-12-22. The switch is `LIVE_CHALLENGE_FAIR_GUESSING` in `functions/shared/liveChallengeSwitches.mjs`, **off as shipped**. `vite.config.js` defines `globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__` from it.

## What was wrong

A student who never reads could press one button as fast as the screen allows and beat a careful student. A wrong answer cost 1/20 of a question, and Correct Count took nothing off.

## What the switch does

| Answer | Tries | What it earns |
| --- | --- | --- |
| Placing, drawing or building | two | 2 points for each answer found before a miss, 1 after it. Then the answer shows and the next item comes |
| A button: "No Solution", "Infinitely Many", "Can't Be Determined", "Does Not Exist", "Off Screen" | one | 2 points. A wrong press shows the answer and holds it for as long as a careful student needs for the item, at most 10 seconds |

- **Nothing is ever taken off a score**, in Grand Prix or Correct Count.
- Points are whole numbers in every record, so an item is worth twice what it was and the second try pays the old amount. Places in a round do not depend on that doubling.
- **No answer button is right more than one time in four** in a systems game: at most 3 of any 12 systems, for each button. This is every systems game, not only Level 5. Level 6 needed it too.
- **"Name it" leaves the rush as a choice.** In a Sprint or a Rush the student builds the equation in today's boxes. A horizontal or vertical line has no boxes, so there it is only drawn. Classic still offers four choices: one item in a slow round. The tiles of game 2 come later.
- Graph the Line offers one try or two. "3" and "until right" become two. A teacher who picked one try keeps it.
- The wait comes from the item: 3 to 10 seconds. These are estimates by kind and difficulty. No class has been timed.
- The server holds the wait too: an answer that comes sooner than the wait allows is refused, with the same 5 seconds of slack it has today for a slow connection.

## A room keeps the rule it was made with

The rule is written into a new room's settings (`guessRule: 'twoTries'`), and the items, the marks and the boards follow it. So turning the switch on or off changes no game that is stored or being played. A request cannot ask for the rule itself.

### The order for turning it on and off

The page and the server are deployed apart, and each reads the switch as it was when it was built. A page built with the switch off does not know the rule. In a Graph the Line game that has it, that page calls points "graphs completed". So:

1. **On: the page first, then the functions.** A new page in a game without the rule shows that game as before. No game has the rule until the functions are out.
2. **Then every open page needs one reload** before its next game. A tab still holding the older page does not know the rule.
3. **Off: the functions first, with no game running, then the page.** New games then lack the rule before any page forgets it.
4. After that, a finished Graph the Line game that had the rule still opens with the right scores and places, but its points are called "graphs completed". Nothing stored changes.

If the switch goes on and then off again while a class plays, the server still marks that game by its own rule. The page then runs the old build, which offers more tries than the server allows. The server's answer wins and the page corrects itself. Turn it off when no game is running.

## A guesser against a careful student

Made-up students, marked by the game's own code: 24 rounds for each row, on the student's real device code and the server's. The careful one works at the item's careful time and slips one time in ten. The guesser never reads. Each number is the best guesser's share of the careful student's points, in the better of the two scorings for the guesser.

| Game and setting | Old rules | New rules |
| --- | --- | --- |
| Graph the Line, Rush, only "name it", Challenge | 248% | 1% |
| Graph the Line, Rush, only "name it", Easy | 114% | 3% |
| Systems, Level 5 | 136% | 28% |
| Systems, Level 6 | 105% | 32%, the highest of all |
| Systems, all three buttons, Challenge | 92% | 27% |
| Graph Feature Rush, Algebra II Challenge | 69% | 29% |
| Graph the Line, Classic, only "name it" (one choice in four) | not run | 31% |
| Standard Challenge, any choice at once, by bank | 0 to 29% | the same: no change |

The test runs more than 60 settings, both scorings, and every button, every pair "tap, then press", random taps and random lines. It fails at half. The same students in rooms with the old rules pass half, so the measure can fail.

## Grades 6 and 7

LC-4 gives them two tries everywhere and half the wait. No rush can be made for those classes today: Live Challenge lists Algebra I and II only. So that part is **not built** here. It belongs to the first grade 6 or 7 game.

## The boxes

- **b**, everything behind the switch.
- **c**: the page's shared code compares the define with `!== false`. The build folds it away while the switch is off. On the server it is undefined, so the code follows the room's own rule, and no room made on main has one.

## The screens while the switch is off

`tests/platform/liveChallengeSwitchedOffScreens.test.mjs`, from step 1, now also compiles each file of this patch that the page uses, with the switch off and on. Off, nothing new may be left in them.

## Existing tests

One assertion was edited, and none was removed. `grandPrixTheme.test.mjs`, "a +1 rises off a finished item…", held the exact text of the line's gold "+1". It now holds the new text: "+2" for a first try in a room with the rule, "+1" everywhere else. Every other older test of these games runs as it did.

## Not changed

- The points of a Standard question or a Solver Race. Points are step 3.
- The report. A miss that ends an item is one record where it was two, so "attempts" no longer counts the item's end twice.
- No stored game, score or record is rewritten.
