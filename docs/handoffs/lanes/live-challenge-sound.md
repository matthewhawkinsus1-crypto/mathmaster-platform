# Live Challenge sound: what was wrong and what changed

Lane `claude/lane-live-challenge-sound`, 22 December 2026. Nothing here is deployed.

## The report

"Sound effects from all active devices seem to play from the teacher's computer … the sound
effects only need to come from the student computers."

## What was actually happening

Students' computers made **no game sound at all**. Every sound came from the teacher's screen
(the control screen and the projector view are the same page), which played them as it watched
the whole class:

- a student moved up or down the board → a sound on the teacher's computer;
- a student got a streak → a sound and an announcer voice;
- while the top two scores were level (including the whole lobby, when everyone has 0), a "tie"
  sound repeated **about four times a second**. This is probably most of the noise.

It was reproduced in a real browser against a local test server with eight students and two
questions: the teacher's screen started **64 sounds**; the students' screens started **none**.
It is not exactly one sound per answer: it follows the class leaderboard.

## What it does now

- **Teacher's screen and projector: silent.** No effects, no music, no announcer, and the audio
  sliders and buttons are gone (they would control nothing). The same browser game: 0 sounds.
- **Each student's computer:** plays 3 · 2 · 1 and GO, and a right or wrong sound for that
  student's own answers. Nothing a classmate does makes a sound.
- Each student has a **Sound on / Sound off** button at the top of the game screen. The choice is
  remembered on that computer. A computer set to "reduce motion" starts with sound off.

| Sound | Before (played on) | Set off by | Now |
| --- | --- | --- | --- |
| Lobby, round, final-round and victory music | Teacher | the game's stage | Off |
| Round start; final-round alarm and voice; "next question" voice | Teacher | a round opening | Off |
| 3 · 2 · 1 ticks and GO | Teacher | the countdown | **Each student** |
| "Time's up" click | Teacher | a round closing | Off |
| Rank up / rank down | Teacher | **classmates' answers** | Off |
| Streak sound and "hot streak" voice | Teacher | **a student's answers** | Off |
| Tie | Teacher | **the leaderboard**, repeating | Off |
| New leader (fanfare, burst, voice) | Teacher | **the leaderboard** at round end | Off |
| Game complete (sparkle, voice) | Teacher | game ending | Off |
| Right answer / wrong answer | nobody | the student's own answer | **That student** |

The same list applies to every game type. The "overtake" and "leaderboard shuffle" files were
never played. Part credit makes no sound. Read Aloud (a student support, pressed by the student)
and the classroom teaching timer's beep are not Live Challenge sound and are unchanged.

Kept for players: the countdown, because it tells a student the question is about to open.
Left out: round start and "time's up" (the countdown and the screen already say it), the finish
sparkle, and anything about ranks or other students (the student screen keeps rank off a live
question on purpose).

## Questions for the owner

1. **Anything you want back on the teacher's computer?** Music and announcer are off along with
   the effects. Recommendation: leave it all off. If you ever want it back, the repeating "tie"
   sound has to be fixed first.
2. **Should a wrong answer make a sound?** It is on now, and neighbours can hear it. The audio
   pack's own notes suggested right/wrong be off unless chosen. Recommendation: try one game;
   if students are bothered, turn off just the wrong sound.
3. **Should students start with sound on?** It is on now, so that sound comes from their
   computers as you described. Recommendation: keep it on.
4. **Do you want one switch that turns all students' sound off for a game?** Not built (it needs
   a server and database-rule change). Recommendation: only if the buttons are not enough.

## What could not be checked

- Real speakers, real Chromebooks and a real classroom. The browser test counts the sounds a page
  starts; nobody listened to them.
- A browser can block sound until the student has clicked on the page, for example right after a
  reload. The game carries on silently when it does.
- Graph the Line and Solver Race were not played in the browser. Their wiring is checked by tests.
  Inequality and Systems Rush use the same screen as Graph Feature Rush, which was played.
- During the full-screen graphing rounds (the Rush games and Graph the Line) the sound button is
  covered; a student can use it in the lobby or between rounds, or the computer's volume.
- A student who leaves work unfinished when time runs out may hear the wrong sound as it is
  graded.

## For engineers

- `LIVE_CHALLENGE_HOST_SOUND` (`liveChallengeAudio.js`) is off; the director makes no element
  without it. The director's own tests now pass `hostSound: true`, because they test the mixer.
- Student sound is `src/platform/liveChallenge/liveChallengePlayerSound.js`, in the lazy student
  chunk only. The dry run and practice screens never call it.
- Tests: `tests/platform/liveChallengeSoundScreens.test.mjs`. Its first test fails on main.
