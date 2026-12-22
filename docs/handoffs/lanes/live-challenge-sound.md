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

The owner's ruling, 22 December 2026: "The game music is supposed to play from the teacher
computer and the announcer at the end of the round sound effects from student computers."

- **Teacher's computer:** the game music (lobby, round, final round, victory) and the announcer at
  the end of a round and of the game. No sound effects. The Music and Announcer sliders and Mute
  are back; the Effects slider is gone, because effects no longer play there. A volume or mute
  you had already set is still used.
- **Each student's computer:** 3 · 2 · 1 and GO, and a right or wrong sound for that student's own
  answers. Nothing a classmate does makes a sound. Each has a **Sound on / Sound off** button,
  remembered in that browser (not on the student's account). A computer set to "reduce motion"
  starts with it off.
- **Console and projector view** are one page, so there is one player. If two tabs are open in
  the same browser, only the one whose sound was turned on last plays (Create, Start or Enable
  Audio), so music is not doubled. Opening Projector View in a second tab moves nothing until you
  press Enable Audio there. Two different computers would both play.

| Sound | Before (played on) | Set off by | Now |
| --- | --- | --- | --- |
| Lobby, round, final-round and victory music | Teacher | the game's stage | **Teacher** |
| "New leader" voice | Teacher | the leader changing, at round end | **Teacher**, at most once a round |
| "Challenge complete" voice | Teacher | game ending | **Teacher** |
| New-leader fanfare and burst | Teacher | the leaderboard | Off |
| "Next question" voice | Teacher | a round opening | Off |
| "Final round" voice and alarm | Teacher | the last round opening | Off |
| "Hot streak" voice and streak sound | Teacher | a student's answers | Off |
| Round start, "time's up" click, finish sparkle | Teacher | the game's stage | Off |
| Rank up / rank down | Teacher | classmates' answers | Off |
| Tie | Teacher | the leaderboard, repeating | Off |
| 3 · 2 · 1 ticks and GO | Teacher | the countdown | **Each student** |
| Right answer / wrong answer | nobody | the student's own answer | **That student** |

The same list applies to every game type. "Overtake" and "leaderboard shuffle" were never played.
The audio pack also holds voice files the app has never used (winner, round 1–3, deadlock, final
question, tied up). Part credit makes no sound. Read Aloud and the classroom teaching timer's beep
are not Live Challenge sound and are unchanged.

A fault found on the way and fixed: in an open Pace Race the teacher's sound treated the round as
already over, so it could announce a leader while students were still solving.

## Questions for the owner

1. **Is "new leader" the end-of-round announcer you meant?** It is the only line the app has ever
   spoken when a round ends, and it speaks only when first place changes (so not after every
   round). It follows the leaderboard. Recommendation: keep it; say the word and it goes.
2. **Should a wrong answer make a sound?** It is on, and neighbours can hear it. Recommendation:
   try one game; if students are bothered, turn off just the wrong sound.
3. **Should students start with sound on?** It is on. Recommendation: keep it on.
4. **Do you want one switch that turns all students' sound off for a game?** Not built (it needs
   a server and database-rule change). Recommendation: only if the buttons are not enough.

## What could not be checked

- Real speakers, real Chromebooks and a real classroom. The browser test counts the sounds a page
  starts; nobody listened to them.
- A browser can block sound until the student has clicked on the page, for example right after a
  reload. The game carries on silently when it does.
- Graph the Line and Solver Race were not played by this lane in the browser with sound counted.
  Their wiring is checked by tests. Inequality and Systems Rush use the same screen as Graph
  Feature Rush, which was played.
- During the full-screen graphing rounds (the Rush games and Graph the Line) the sound button is
  covered; a student can use it in the lobby or between rounds, or the computer's volume.
- A student who leaves work unfinished when time runs out may hear the wrong sound as it is
  graded.

## For engineers

- `LIVE_CHALLENGE_HOST_EFFECTS` (`liveChallengeAudio.js`) is off; `HOST_ANNOUNCER_LINES` names the
  voice lines the host keeps. The director's own tests pass `hostEffects: true`.
- One host tab plays: the Web Lock `mathmaster.liveChallenge.hostAudio`, stolen by the tab primed last.
- Student sound is `src/platform/liveChallenge/liveChallengePlayerSound.js`, in the lazy student
  chunk only. The dry run and practice screens never call it.
- Tests: `tests/platform/liveChallengeSoundScreens.test.mjs`.
