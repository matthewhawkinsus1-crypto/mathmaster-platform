# One Live Challenge with the three switches on

30 December 2026. A made-up class of eight on this machine. The real site was not opened. **Nothing is switched on.** The patch waits for the owner's yes.

**What was played.** A ten-question game at Regular, start to finish, with the teacher at 1920 by 1080 and students at 1366 by 768. After it came a short No clock game, a five-round Solver Race at Quick, and one round of Graph Feature Rush, because fair guessing only shows in the Rush games and Graph the Line.

**How it went.** The game took 9 minutes, results screens included. Each question had its own clock, from 40 to 90 seconds. Every score was the server's. The server refused nothing, and the browser asked no other machine for anything.

## The new words, screen by screen

| Screen | The words | Picture |
| --- | --- | --- |
| Setup | Pace: Quick, Regular, More time, No clock. "Each question gets the time it needs." | [Quick](pictures/01-setup-quick.jpg), [Regular](pictures/02-setup-regular.jpg), [More time](pictures/03-setup-more-time.jpg) |
| Setup, under Rounds | "About 5 minutes of questions, 10 at most." (8 at Quick, 14 at More time) | the same three |
| Setup, No clock | "A round ends when everyone has answered. To end one sooner, set the round closing threshold." | [No clock](pictures/04-setup-no-clock.jpg) |
| Practice run | "10 rounds · Regular", "10 rounds · No clock" | [Regular](pictures/05-practice-regular-student.jpg), [its teacher side](pictures/06-practice-regular-teacher.jpg), [No clock](pictures/07-practice-no-clock-student.jpg), [its teacher side](pictures/08-practice-no-clock-teacher.jpg) |
| Teacher's lobby | "Pace: Regular, time fitted to each question"; "Pace: No clock" | [Regular](pictures/09-lobby-teacher.jpg), [No clock](pictures/13-no-clock-lobby-teacher.jpg) |
| Student's lobby | "10 rounds · each question has its own time"; "5 rounds · No clock" | [Regular](pictures/10-lobby-student.jpg), [No clock](pictures/14-no-clock-lobby-student.jpg) |
| Teacher's round | "10 scheduled rounds · Regular" | [Regular](pictures/11-round-teacher.jpg) |
| No clock round | "No clock: this round stays open until everyone has answered, or until you press End Round Now." and "Still working (3)" with names on the teacher's own screen | [teacher](pictures/15-no-clock-round-teacher.jpg), [projector](pictures/16-no-clock-round-projector.jpg) |
| Student who has answered | "The class is still working, and this round has no clock. The results show when everyone has answered, or when your teacher ends the round." | [student](pictures/17-no-clock-answered-student.jpg) |
| Ending a round early | "3 students are still working. An answer they have not locked in will not count for this round." | [the question](pictures/18-no-clock-end-round-asked.jpg) |
| End of game | "Play Again runs Standard Challenge · 10 rounds · Regular" | [Regular](pictures/12-end-play-again.jpg), [No clock](pictures/19-no-clock-play-again.jpg) |
| Solver Race | The same Pace choice; "last played this on Dec 30 at Ramp Up, 5 questions · Quick, 88% accuracy" | [setup](pictures/20-solver-race-setup.jpg), [lobby](pictures/21-solver-race-lobby-teacher.jpg), [last time](pictures/22-solver-race-last-time.jpg) |
| Rush games (fair guessing, not pace) | "two tries, the second worth half, one try for an answer button, and nothing is ever taken off"; "The answer is (4, −2). Next graph." | [setup](pictures/23-rush-setup-scoring.jpg), [first wrong try](pictures/24-rush-first-wrong-try.jpg), [second](pictures/25-rush-second-wrong-try.jpg) |

## What reads wrong

1. **"10 at most" is not always true.** It is the average, not the most. In the game played here the ten clocks added up to 11 minutes 40 seconds. Over 20,000 made-up ten-question games at Regular, the clocks passed the number by more than half a minute in 15 of 100 Algebra I games and 38 of 100 Algebra II games. Grade 6: none. Grade 7: 3. Grade 8: 9. *Better:* "About 5 minutes of questions. About 10 if every clock runs out."
2. **No clock still pays for speed.** Setup and the practice run say "Speed: up to 200". The points are measured against a time nobody is shown (50 seconds in this game). *Better:* no speed points in a No clock game. That is a rule to build, not only words.
3. **No clock still says "Answer fast"** in the student's lobby, and shows a large running "Elapsed" time in the round. *Better:* leave out both.
4. **Quick, Regular and More time all say the same thing:** "Each question gets the time it needs." It does not tell a teacher how they differ. *Better:* Quick, "About a fifth less time than Regular"; More time, "About half as much time again".
5. **The practice run's button is the wrong way round.** With no clock it says "Restart clock", and with a clock "Restart timer". *Better:* "Restart round" in both.
6. **The No clock practice run leaves something out.** It says Next Round stays locked until everyone has answered. A teacher can also press End Round Now.

**My advice:** fix 1, 3, 4, 5 and 6 before the switch goes on. They are words, or small. Number 2 is the owner's choice. The game can be played without it.

Seen on the way, on every build, and nothing to do with the switches: the tails of letters such as g are [cut off](pictures/26-letters-cut-off.jpg) in the projector's title and podium names. The end of a game can say "Hardest for this class: 100% correct".

## The suites with the three on

Platform: 25,560 of 25,565 pass, 2 are skipped and 3 fail, on the patch two small test-only commits before its end.

- One is red on the launch line without the patch: the list of kinds the server writes without a district (`recordsWithoutDistrict.test.mjs`).
- One was a test that reads the line game's own browser check, which I had changed. The last commit of the patch puts it right, and it passes.
- One was a log file my browser runs had left in the folder. In a fresh copy it passes.

| Suite | Result |
| --- | --- |
| Tools | 2,165 of 2,165 |
| Server, on the database stand-in | 836 of 836 |
| Launch checks: Live Challenge, Graph the Line | 11 of 11, 4 of 4 |
| Warm-Up reopening; access rules | 1 of 1; 616 of 616 |
| Whole games in a browser: Live Challenge, Graph the Line, Systems Rush, teaching screens, keyboard, projector and its privacy | all pass |
| Graph Feature Rush in a browser | one scene fails, and fails the same way without the patch: a prompt that takes two lines in the usual fonts takes one in this machine's |

**What the suites found first.** Tests that stated the old rules failed, as they should: 24 platform, 31 server, 3 launch, and scenes in four browser games. None was a fault of the switches. They are restated in the patch, and **without them the platform, server and three browser jobs in CI would go red on the day the switches go on.** Five test names changed, one was added, none was removed.

## Limits

- The questions were multiple choice, from the Algebra I bank. The Solver Race used the equation tool.
- The pictures come from the test page, so the white margins and centred words around the game are not the app's.
- The students were driven by a program. No real class has played this.
- The Quick and More time games were set up but only Regular was played in full.
