# One Live Challenge with the three switches on

30 December 2026. A made-up class of eight on this machine. The real site was not opened. **Nothing is switched on yet.** The owner said yes on 30 December 2026 to the three patches (Q760 to Q762), and to no speed points in a No clock game (Q763): the [display fixes](../projector-names-and-lobby/README.md), the [switch-on](README.md) and the [words](../pace-words/README.md). The game was played, and the pictures taken, with all three applied.

**What was played.** A ten-question game at Regular, start to finish, with the teacher at 1920 by 1080 and students at 1366 by 768. After it came a short No clock game, a five-round Solver Race at Quick, and one round of Graph Feature Rush, because fair guessing only shows in the Rush games and Graph the Line.

**How it went.** The game took 10 minutes, results screens included. Each question had its own clock, from 45 to 90 seconds. Every score was the server's. The server refused nothing, and the browser asked no other machine for anything.

## The new words, screen by screen

| Screen | The words | Picture |
| --- | --- | --- |
| Setup | Pace: Quick, Regular, More time, No clock. "Each question gets the time it needs", with "a little less than at Regular" at Quick and "and more than at Regular" at More time. | [Quick](pictures/01-setup-quick.jpg), [Regular](pictures/02-setup-regular.jpg), [More time](pictures/03-setup-more-time.jpg) |
| Setup, under Rounds | "About 5 minutes of questions. About 10 if every clock runs out." (8 at Quick, 14 at More time) | the same three |
| Setup, No clock | "A round ends when everyone has answered. To end one sooner, set the round closing threshold." | [No clock](pictures/04-setup-no-clock.jpg) |
| Practice run | "10 rounds · Regular", "10 rounds · No clock"; "Restart round" on the button | [Regular](pictures/05-practice-regular-student.jpg), [its teacher side](pictures/06-practice-regular-teacher.jpg), [No clock](pictures/07-practice-no-clock-student.jpg), [its teacher side](pictures/08-practice-no-clock-teacher.jpg) |
| Teacher's lobby | "Pace: Regular, time fitted to each question"; "Pace: No clock" | [Regular](pictures/09-lobby-teacher.jpg), [No clock](pictures/13-no-clock-lobby-teacher.jpg) |
| Student's lobby | "10 rounds · each question has its own time"; "5 rounds · No clock", and there "Get it right" in place of "Answer fast" | [Regular](pictures/10-lobby-student.jpg), [No clock](pictures/14-no-clock-lobby-student.jpg) |
| Teacher's round | "10 scheduled rounds · Regular" | [Regular](pictures/11-round-teacher.jpg) |
| No clock round | "No clock: this round stays open until everyone has answered, or until you press End Round Now." and "Still working (3)" with names on the teacher's own screen. The projector and the students' screens say "No clock" where a time would be; the teacher's own screen keeps the time so far | [teacher](pictures/15-no-clock-round-teacher.jpg), [projector](pictures/16-no-clock-round-projector.jpg) |
| Student who has answered | "The class is still working, and this round has no clock. The results show when everyone has answered, or when your teacher ends the round." | [student](pictures/17-no-clock-answered-student.jpg) |
| Ending a round early | "3 students are still working. An answer they have not locked in will not count for this round." | [the question](pictures/18-no-clock-end-round-asked.jpg) |
| End of game | "Play Again runs Standard Challenge · 10 rounds · Regular" | [Regular](pictures/12-end-play-again.jpg), [No clock](pictures/19-no-clock-play-again.jpg) |
| Solver Race | The same Pace choice; "last played this on Dec 30 at Ramp Up, 5 questions · Quick, 88% accuracy" | [setup](pictures/20-solver-race-setup.jpg), [lobby](pictures/21-solver-race-lobby-teacher.jpg), [last time](pictures/22-solver-race-last-time.jpg) |
| Rush games (fair guessing, not pace) | "two tries, the second worth half, one try for an answer button, and nothing is ever taken off"; "The answer is (4, −2). Next graph." | [setup](pictures/23-rush-setup-scoring.jpg), [first wrong try](pictures/24-rush-first-wrong-try.jpg), [second](pictures/25-rush-second-wrong-try.jpg) |

## What read wrong, and what was done

The first time the game was played, six things read wrong. Five are put right in the [words patch](../pace-words/README.md), and the pictures show them so.

1. **"10 at most" was not always true.** It is the average, not the most. In this game the ten clocks added up to 11 minutes 10 seconds. It now says "About 10 if every clock runs out."
2. **No clock still pays for speed. This is the owner's choice.** Setup and the practice run say "Speed: up to 200". The points are measured against a time nobody is shown (45 seconds in this game). My advice: no speed points in a No clock game. That is a rule, not words. It is built as [its own patch](../no-clock-speed/README.md), and the owner said yes to it. The game can be played without it.
3. **No clock said "Answer fast"** in the student's lobby and showed a large running time. It now says "Get it right" and "No clock".
4. **Quick, Regular and More time all said the same thing.** Quick and More time now say how they differ from Regular.
5. **The practice run's button said "Restart clock" with no clock,** and "Restart timer" with one. It now says "Restart round" in both.
6. **The No clock practice run left something out.** It now names End Round Now as well.

**Three display faults were put right too.** On a laptop, names in a Rush game's results were cut short, and "Waiting for teacher to start" was partly behind Start Challenge: the [display patch](../projector-names-and-lobby/README.md) mends both. The tails of letters such as g were [cut off](pictures/26-letters-cut-off.jpg) in the projector's title and podium names. The title is mended in the display patch and the podium in the words patch. See the [round results](pictures/27-round-results-projector.jpg) and the [podium](pictures/28-podium-projector.jpg) now.

**One rule was put right.** A game already being played when the switches change now keeps the clock it was made with, in both directions. A test holds each way. One exception: a No clock game made before the switch has its speed points measured by the question's own time from then on.

Seen and left alone: the end of a game can say "Hardest for this class: 100% correct". It says so on every build.

## The suites with the three on

| Suite | On | Result |
| --- | --- | --- |
| Platform | the switch-on, one test-only commit before its end | 25,563 of 25,566 pass, 2 skipped, 1 fails: a test of a round's opening that had to follow the clock rule. The next commit mends it. |
| Platform | all three patches | 25,565 of 25,567 pass, 2 skipped, none fails |
| Server, on the database stand-in | the switch-on | 839 of 839 |
| Server, the pace and the clock | all three patches | 12 of 12 |
| Launch checks: Live Challenge, Graph the Line | the switch-on | 11 of 11, 4 of 4 |
| The full made-up game above | all three patches | passes, no findings |
| Whole Live Challenge games, teaching screens, projector privacy | all three patches | pass |
| Graph the Line, Systems Rush | the switch-on | pass |
| Graph Feature Rush | the switch-on | one scene fails, and fails the same way without the patch: a prompt that takes two lines in the usual fonts takes one in this machine's |
| Tools; Warm-Up reopening; access rules | display, switch-on and words patches | 2,165 of 2,165; 1 of 1; 616 of 616 |

One browser run of the whole Live Challenge games failed on the switch-on. The check waited 40 seconds for a round to close, and the question it drew had a longer clock. The clocks of its questions run from 35 to 90 seconds. The check now waits for the question's own clock, and the game passed three times running after that.

**What the network was asked.** The full game asked no other machine for anything. In two of the other browser runs the database's own library asked for its connection-test picture from Google (up to 21 times). Every ask was blocked.

**What the suites found first.** Tests that stated the old rules failed, as they should: 24 platform, 31 server, 3 launch, and scenes in four browser games. None was a fault of the switches. They are restated in the patch, and **without them the platform, server and three browser jobs in CI would go red on the day the switches go on.** In the switch-on four test names changed, four tests were added and none was removed. In the words patch one was added and none removed.

## Limits

- The questions were multiple choice, from the Algebra I bank. The Solver Race used the equation tool.
- The pictures come from the test page, so the white margins and centred words around the game are not the app's.
- The students were driven by a program. No real class has played this.
- The Quick and More time games were set up but only Regular was played in full.
