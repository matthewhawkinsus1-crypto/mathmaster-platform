# The Pace Race banner: delivery note

A small fault on main, fixed on the integrator's word. **No switch, and students see it.** The owner is asked by number once it is audited.

- **Base:** main `c9734b4b6bbe` with #936 (`d75313dfef4f`, its CI fix in) merged in; tree `8656b217544f93c24238bf6d676c7a913866995f`. **It goes on after #936.** Both change neighbouring lines, so a cut on main alone needs a hand merge. This one needs none, on that base or on #936's head.
- **Patch:** `slice-patches/LC-PACE-RACE-BANNER.patch` (`git format-patch --base`, 2 commits: the fix, its ledger record).
- **Head commit:** `1d31f58841b96f921a6acf4994191ac932330005`; **tree:** `2e55898a547207b858c903a8f2f056a20d64bdaa` (`git am` on the base gives the same tree).
- **sha256 of the patch:** `41f5ae800a2d67a2df8ee5c06c7fb067be4335e79613164ccaa5d09f83443bb7`.
- **Second cut.** The first (`b3c771e83b68`, on main `2e9ff54b9927`) is the one audit eleven took. The change to the app and its tests is the same; the base and the ledger record are new.

## What a person sees

- **On main:** in a Pace Race, the bar at the top of a student's round is red and its clock pulses from GO until the round ends. That is the alarm for the last ten seconds. A Pace Race has no deadline until its closing countdown is set, and the screen read that as no time left.
- **With this:** the bar is the calm purple and blue. It turns red, and the clock pulses, only when a closing countdown has ten seconds or less to go.
- **A timed round:** as it was. The teacher's screens and the projector: never had the fault.

## What ran, on this commit

- **The banner, drawn:** five states of a deadline and a closed round, from the real screen, in `tests/platform/liveChallengePaceRaceBanner.test.mjs`. Without the fix it is red.
- **Planted faults:** 3 on the first cut, all red. Main's own line put back on this one, red.
- **In a browser, the real app in memory, a made-up student:** on main the bar is red and pulsing with no deadline. With this it is calm with no deadline and with 14 seconds left, and red with 8 seconds left. Every request went to this machine; none was refused.
- **The driver that was red on #936** (`liveChallengeChoiceKeyboard`): 42 of 42.
- **Older test changed:** one pin of the changed line, in `liveChallengeQuestionStyle`. It is as strict as it was.
- **Size:** one file, `LiveChallengeStudent`, +6 bytes (2 fewer compressed). It is not in anyone's first load.
- **Switch ledger:** exit 0 against the base above; box (d), a fix. Against main without #936 it is red, because the two touch neighbouring lines. So open its pull request once #936 is on main.
- **Full platform suite:** the first cut, 22,165 pass, 0 fail, 2 skipped. This cut: 22,224 tests, 22,222 pass, 0 fail, 2 skipped.

## Beside the other patches

- **With `LC-19-STEP-3-FOLLOW-UP.patch`:** both change this line. Keep this patch's; it covers No clock too.

## Not done

- The clock's name for a screen reader, which has the same cause: `LC-PACE-RACE-CLOCK-NAME.patch`.
