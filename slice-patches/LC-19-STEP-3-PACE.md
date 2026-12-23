# LC-19 step 3, a pace in place of seconds: delivery note

A teacher picks **Quick, Regular, More time or No clock** for a Standard Challenge or a Solver Race. Behind a new switch, `LIVE_CHALLENGE_PACE`, that ships **off** and does nothing unless step 1's switch is on too. The owner accepted LC-2 on 2026-12-22, through the integrator. That was not a yes to merging it or turning it on.

- **Base:** steps 1 and 2 (head `494e30aeadad`) on main `3c11bfcef`. It needs both first, because the three share the switch file and the engine's list of modules.
- **Patch:** `slice-patches/LC-19-STEP-3-PACE.patch` (`git format-patch --base`, 1 commit).
- **Head commit:** `9ecdd68e7cb9d0d0252b26a59c35e23be28d6880`; **tree:** `23a385d473e978dfd5effe6a1270bc74eac9bfae` (`git am` of all three on main gives the same tree).
- **sha256 of the patch:** `e9d4e33dfaa45a735522d6e9784e58f5d18b0690451e0a377f9f042f5ef70492`.

## What a person sees

- **Switch off:** nothing. Every file of the build is main's.
- **Switch on, a teacher:** one choice, "Pace", where "Time per round" and "Race clock" were. No screen of these two games names seconds a round does not run. The "Round closing threshold" starts at Off. It was 70%.
- **Switch on, a student:** nobody is cut to five seconds because most of the class has answered, unless the teacher asks for that.

| Pace | A round runs |
| --- | --- |
| Quick | 1.5 times what a careful student needs |
| Regular | twice, step 1's usual clock |
| More time | three times |
| No clock | until everyone has answered (today's Pace Race) |

Step 1's limits hold at every pace: at least 20 seconds, 90 for a DOK 3 question, and at most five minutes.

## Words

- **The owner said yes to LC-22 on 2026-12-22**, through the integrator: Pace, Regular, More time, "Each question gets the time it needs.", "10 questions · Regular" and "try More time". They are in the code exactly as on the design page.
- **The other new words were not on the page the owner answered.** They are listed there now, under LC-22, and still need the owner's yes. They show only with the switch on.

## Server

- **A room keeps the pace it was made with**, in its own field. Turning the switch on or off changes no stored or running game.
- **Games saved by their seconds are not rewritten.** 45 or less is read as Regular, 60 or more as More time, none as Quick.
- Functions source changed: `liveChallengeFunctions.js`, `functionsCommon.js` and five shared modules, one of them new.

## Look hardest at

1. **No clock with the threshold off:** one student who never answers holds the round open. The teacher can set the threshold during the round, or end the game. The setup says so.
2. An older page sends seconds and no pace. The server chooses the pace from the seconds.
3. The example points ("Correct at 11s") are left out of the scoring card while the switch is on, because they were worked out from the setting.

## Not built

- **Graph the Line's clocks**, also in LC-2. Ten challenge lines need 400 seconds, more than the five minutes the owner set in LC-21. Its times are as on main.
- The game's length on the setup (LC-23) is the next patch.
- Quick, Regular and More time do not change points.

## What ran, on this commit

- **Full platform suite:** 22,156 tests, 22,154 pass, 0 fail, 2 skipped. **Lint:** exit 0.
- **Emulator:** every integration test, 712 of 712.
- **Off build against main:** the same, byte for byte: 782 files and the build's own list.
- **Off server against main:** the 39,114 question outputs, the same hash as main; the 138,189 rush and line outputs, the same hash as step 1.
- **Switch ledger:** exit 0.
- **Planted faults:** 25. 22 were red at once. Three stayed green, all about Quick not reaching the server or a dry run. The tests now catch them.
- **Real browser** (see the slip below): the teacher's setup and a last-time card at 1366x768 and 390x844, every pace chosen in turn, no sideways scroll.

## Tests edited

`liveChallengeSwitchedOffScreens.test.mjs`, which steps 1 and 2 added. No test of main's was edited.

## What did not run

- A whole game in a browser with the switch on, the projector, a screen reader, or a deploy.
- **One slip:** the first browser look asked the production project for one record and was refused. The lane page has the full account.
- No teacher or student has tried it. The careful seconds are estimates.
