# The measurement that starts group 3

**23 December 2026.** Nothing of the fix is built. Lesson files and app read on `main` at `e9327740ce0d`. Made-up students and questions, local emulators only. Raw results: `results.json`.

**These are emulator times on one computer. They are not slice 1a and give no classroom figure. Slice 1a (real Chromebooks, real server) still needs the marking fix on main, a go-ahead by file, and the owner's own yes for anything touching the real server.**

## 1. What would move to the server

| Where the lessons are | Lesson files | Lessons with an Exit Ticket | Exit Ticket questions | Quiz questions |
| --- | ---: | ---: | ---: | ---: |
| `teacher-import-jsons/` | 57 | 47 | **136** | 0 |
| `docs/assignments/` (older) | 6 | 5 | 8 | 0 |

- **The server can already mark all of them.** I tried 496 versions of the 136 and 12 versions of the 8, with five made-up students for each question that changes by student. It could mark every one.
- **The 136 are of 12 kinds.** Answer boxes and choices are 84. The other 52 are spread over 11 kinds of graph, equation and table tools.
- **No lesson file has a Quiz.** Every Quiz figure below comes from made-up questions.
- How many live lessons there are is not known from here.

## 2. How long a check takes, on the emulators

One student, one press at a time, from pressing Submit to the server's reply reaching the page. Half the questions were typed and half were choices.

| | Presses | Median | Middle 90% | Worst | First press after the server starts |
| --- | ---: | ---: | --- | ---: | --- |
| Exit Ticket, made-up questions | 58, and 2 first presses | **0.16 s** | 0.12 to 0.26 s | 0.32 s | 2.3 s and 2.3 s |
| Quiz, made-up questions | 59, and 1 first press | **0.19 s** | 0.13 to 0.29 s | 0.31 s | 2.2 s |

- All 120 presses were accepted and marked by the server. None was missed.
- **The first press after the server starts takes about 2 seconds.** The real server also has such first presses. How long they take there is not measured.
- **The marking itself is not the wait.** For 145 answer-box versions with right answers, the marking step alone took 0.1 thousandths of a second at the median and under 2 thousandths at worst. The rest is the trip and the saving.
- For the tools I have only a floor. The work was made up and not what a student would send: 159 of 237 pieces were marked, and the rest were refused first. Two kinds, function characteristics and step algebra, have no time at all.

## 3. What a student sees today with no internet

At 1366 by 768. The student signed in online and opened the question by its link. Then the connection dropped, they answered and pressed Submit. One run each.

| Moment | Exit Ticket | Quiz, made-up questions |
| --- | --- | --- |
| Before answering | Nothing says the connection is lost | The same |
| After Submit | "Correct! This question is complete." and "Waiting for connection · 1 answer saved on this device, not recorded yet." | "Response submitted", "Your answer is saved. You will see whether it is right when your teacher shares the results." and the same waiting line |
| Next question | Opens | Opens |
| Back online | Recorded by the server 0.3 s later | Recorded 0.3 s later |

So **the Quiz's words need no change** when its check moves. The Exit Ticket's do: with no internet, its result will wait.

## 4. The sentences for the owner

1. "Our lesson files hold 136 Exit Ticket questions in 47 lessons, and today's server can already mark every one."
2. "No lesson file has a Quiz yet, so everything we measured about the Quiz comes from made-up questions."
3. "On a test computer, the server's answer came back in about two tenths of a second, over 117 presses, and a third of a second at worst. The first press after the server starts took about two seconds. These are not classroom waits, which we have not measured."
4. "With no internet today, an Exit Ticket still says right or wrong. After the change it will say the answer is saved, and show the result when the student reconnects. A Quiz will read as it does now."

## 5. What this does not tell us

- **The wait in a classroom.** That needs real Chromebooks and the real server. It is the first step of slice 1, which still waits for the integrator's marking fix on `main` and a go-ahead by file.
- A full class pressing Submit together, a slow line, or the new student view.
- Tool questions through the app: only typed and choice questions were pressed.

## 6. How to run it again

`counts.mjs` and `serverTime.mjs` read files only. `pressTime.mjs` and `offlineToday.mjs` need the Chromebook lane's rig: follow its README up to serving the build, then set `RIG` to its folder. They refuse to start unless the project's name begins with `demo-` and both emulators answer on this computer. Each run empties the emulators and seeds a made-up school. `collect.mjs` puts the results together.

Runs: two for the Exit Ticket began right after a start and one did not. For the Quiz, one did and two did not.
