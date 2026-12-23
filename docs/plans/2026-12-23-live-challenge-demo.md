# Live Challenge before a demo

Lane `claude/lane-live-challenge-game-design`, 23 December 2026. Nothing here is merged or deployed.

**The question:** a teacher from another district runs a first game with 3 students, on computers, with mouse and keyboard. What would embarrass us, and what would impress them more?

**How it was tried:** a local build of main with a made-up teacher, classes and students. The demo school's own pages cannot host a Live Challenge today, so its made-up teacher was used in the repository's own test pages. Every request was counted: all went to this machine.

## What to know for the demo

1. **Put on patches 1 and 2 first** (`slice-patches/LC-DEMO.md`). Without them a student who does nothing in Solver Race can win, and some questions show no table.
2. **Choose "Full standings".** With 3 students the usual setting shows no names, on purpose, so that nobody is shown in last place.
3. **Best to show today:** Systems Rush, Graph the Line, Graph Feature Rush and Inequality Rush. They look finished and move fast.
4. **Show with care:** Standard Challenge with Algebra II. Some questions ask for six or seven typed answers in 25 seconds.
5. **"45 seconds" runs as 25** for most Standard questions. The repair is LC-19, still off.

## What was found

Ten faults, one patch each: `slice-patches/LC-DEMO.md`.

Smaller things seen, not patched:

- After a wrong answer the student's result says "0% credit"; "Correct!" sits below the first screen.
- The chip "2" or "3" beside the standard is the difficulty, with no word to say so.
- A student's round shows the standard twice.
- A round nobody answered is left out of the teacher's report.
- Some prompts are not simplified: `x − (−6)`, `1x`.

## Sound

| Plays on | What was heard |
|---|---|
| The teacher's computer | The music (lobby, round, victory), "New leader" at the end of a round, "Challenge complete" at the end |
| Each student's computer | 3 ticks, GO, and right or wrong for that student's own answers |

- **Music:** only on the teacher's computer. Correct.
- **Effects:** only on students' computers. Correct.
- **The announcer at the end of a round plays on the teacher's computer, not the students'.** `docs/handoffs/lanes/live-challenge-sound.md` records that the owner chose this. The newest instruction says students' computers. **The owner should say which.** Nothing was changed.

## What was played

**Played:** Standard Challenge (Algebra I and II), Graph Feature Rush, Inequality Rush, Systems Rush, Graph the Line (Classic, Sprint and Rush), Solver Race (opened, one step entered), the teacher's own try-out, the class screen, ending a round and a game early, and Play Again.

**Not played yet:** a Second Chance round, Correct Count scoring, a full Solver Race solve by clicks, Pace Race, warm-up mode, and a Standard question with a graph.

## Ideas to make it more impressive (proposals only, nothing built)

In the order recommended:

| # | Idea | Why it would impress | Size |
|---|---|---|---|
| D-1 | **A small class gets a real show.** With 2 to 5 students, setup suggests Full standings. The teacher still chooses. (The podium itself is settled: the owner's Q180 says it is never empty.) | The first game a visitor sees is a small one, and today it hides the race. | Small |
| D-2 | **Fill the empty half of the class screen in a Standard round** with the race: a lane for each student, moving as answers lock. The rushes already have one. | Standard looks plain beside the rushes. | Medium |
| D-3 | **A round-end moment.** Points count up, places slide, then the standings settle. | Today the numbers simply change. | Medium |
| D-4 | **Use the announcer recordings we already have:** round 1 to 3, final question, tied up, winner. | It costs no new recording and sounds like a game show. The owner chooses which, and on which computer. | Small |
| D-5 | **A class goal beside the race:** "The class has solved 18 of 24." | Every student adds to it, so nobody is only losing. | Small |
| D-6 | **Race-friendly questions for Algebra II:** pick those with one or two answer boxes, or give more time. | Seven boxes in 25 seconds is not a race. | Medium |
| D-7 | **Name what went well on the finish screen:** "Most improved round", "Longest streak". Shown, never paid (LC-5), and no places named below the top 3 (LC-6). | More students leave with something. Names only what is good. | Small |
| D-8 | **A Live Challenge in the demo school,** with made-up students who play by themselves. | A visitor could try hosting alone, with no class. | Large |

D-1 and D-4 give the most for the least work. D-5 and D-7 must keep the rule that nobody can work out who came last.
