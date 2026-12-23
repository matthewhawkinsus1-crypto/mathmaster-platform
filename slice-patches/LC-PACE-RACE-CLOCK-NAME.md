# The Pace Race clock, for a screen reader: delivery note

A small fault on main, fixed on the integrator's word. **No switch.** Nothing on the screen changes; a student using a screen reader hears the difference.

- **Base:** main `c9734b4b6bbe8f636b7e0d7e190248f4752cd60f`.
- **Patch:** `slice-patches/LC-PACE-RACE-CLOCK-NAME.patch` (`git format-patch --base`, 2 commits: the fix, its ledger record).
- **Head commit:** `2a9b6fcdcb1322252e4991dce258d7c2c70c2fb1`; **tree:** `c7b9e64b53d4d15d656d3f45c831b0c28ad4918d` (`git am` on the base gives the same tree).
- **sha256 of the patch:** `10c0ce8a5783ae8052dfe973c3d8af6fe7add03e3f317a29a38f08a266a2dcdc`.

## What a student hears

- **On main:** a Pace Race's clock shows "Elapsed: 0:32", and a screen reader that lands on it says "0 seconds left".
- **With this:** it says "32 seconds elapsed". Once a closing countdown is set it says the time left, as before.
- **A timed round, and the wait for GO:** as they were. The teacher's clock already said "seconds elapsed".

## What ran, on this commit

- **In a browser, the real app in memory, a made-up student:** main says "0 seconds left" beside "Elapsed: 0:32"; this says "32 seconds elapsed", then "14 seconds left" and "8 seconds left" with a closing countdown. Every request went to this machine; none was refused.
- **The driver that was red on #936** (`liveChallengeChoiceKeyboard`): 42 of 42.
- **The clock, drawn by a test:** `tests/platform/liveChallengePaceRaceClockName.test.mjs`, 3 tests. **Planted faults:** 3, all red.
- **Older tests changed:** one pin each in `liveChallengeQuestionStyle` and `axeNeedsReviewRoles`. They are as strict as they were.
- **Size:** one file, `LiveChallengeStudent`, +44 bytes, +13 compressed. It is not in anyone's first load.
- **Switch ledger:** exit 0; box (d), a fix.

## Still to run

- **The full platform suite.**

## Beside the other patches

- **With `LC-PACE-RACE-BANNER.patch`:** no conflict.
- **With #936:** only the switch ledger's file for this screen. Keep the records of both.
- **With `LC-19-STEP-3-FOLLOW-UP.patch`:** ledger files, and the known clash in `vite.config.js` between those patches and today's main. Not this line.
