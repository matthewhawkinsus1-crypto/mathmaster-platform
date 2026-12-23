# The Pace Race banner: delivery note

A small fault on main, fixed on the integrator's word. **No switch, and students see it.** The owner is asked by number once it is audited.

- **Base:** main `2e9ff54b9927`.
- **Patch:** `slice-patches/LC-PACE-RACE-BANNER.patch` (`git format-patch --base`, 2 commits: the fix, its ledger record).
- **Head commit:** `e5013ae5db3a030ced0881fc85c6514868439f4b`; **tree:** `ef8bf3c00af51f3d4bf17c25142647988f739a05` (`git am` on the base gives the same tree).
- **sha256 of the patch:** `b3c771e83b685b7f5d47ab85179dd4d147c8a1c2ee2eb192032dd58b5c29c86f`.

## What a person sees

- **On main:** in a Pace Race, the bar at the top of a student's round is red and its clock pulses from GO until the round ends. That is the alarm for the last ten seconds. A Pace Race has no deadline until its closing countdown is set, and the screen read that as no time left.
- **With this:** the bar is the calm purple and blue. It turns red, and the clock pulses, only when a closing countdown has ten seconds or less to go.
- **A timed round:** as it was. The teacher's screens and the projector: never had the fault.

## What ran, on this commit

- **The banner, drawn:** five states of a deadline and a closed round, from the real screen, in `tests/platform/liveChallengePaceRaceBanner.test.mjs`. Without the fix it is red.
- **Planted faults:** 3, all red.
- **In a browser, the real app in memory, a made-up student:** on main the bar is red and pulsing with no deadline. With this it is calm with no deadline and with 14 seconds left, and red with 8 seconds left. Every request went to this machine; none was refused.
- **The driver that was red on #936** (`liveChallengeChoiceKeyboard`): 42 of 42.
- **Older test changed:** one pin of the changed line, in `liveChallengeQuestionStyle`. It is as strict as it was.
- **Size:** one file, `LiveChallengeStudent`, +6 bytes. It is not in anyone's first load.
- **Switch ledger:** exit 0; box (d), a fix. **Lint:** exit 0.
- **Full platform suite, on this head:** 22,167 tests, 22,165 pass, 0 fail, 2 skipped.

## Beside the other patches

- **With `LC-SHARED-DEVICE.patch` (#936):** git stops on this line and the one under it, and on the ledger file. Keep this patch's `const urgent` line and #936's `deviceRoom` and `resultKey` lines.
- **With `LC-19-STEP-3-FOLLOW-UP.patch`:** both change this line. Keep this patch's; it covers No clock too.

## Not done

- The clock's name for a screen reader, which has the same cause: `LC-PACE-RACE-CLOCK-NAME.patch`.
