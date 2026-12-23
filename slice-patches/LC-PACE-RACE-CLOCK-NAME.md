# The Pace Race clock, for a screen reader: delivery note

A small fault on main, fixed on the integrator's word. **No switch.** Nothing on the screen changes; a student using a screen reader hears the difference.

- **Base:** `LC-PACE-RACE-BANNER.patch` (head `1d31f58841b9`), which goes on after #936.
- **Patch:** `slice-patches/LC-PACE-RACE-CLOCK-NAME.patch` (`git format-patch --base`, 2 commits: the fix, its ledger record).
- **Head commit:** `9cfd51d0e1fb1759a39cb538c68a8cf1580fed58`; **tree:** `f0426c2524c9a4311a9ba0c9d5bf856593fd1be1` (`git am` on the base gives the same tree).
- **sha256 of the patch:** `5423084d34e6d45b277f1b865e3ca8cb78db8a2eecfe8dbb95cbc3b49737a987`.

## What a student hears

- **On main:** a Pace Race's clock shows "Elapsed: 0:32", and a screen reader that lands on it says "0 seconds left".
- **With this:** it says "32 seconds elapsed". Once a closing countdown is set it says the time left, as before.
- **A timed round, and the wait for GO:** as they were. The teacher's clock already said "seconds elapsed".

## What ran, on this commit

- **In a browser, the real app in memory, a made-up student:** main says "0 seconds left" beside "Elapsed: 0:32"; this says "32 seconds elapsed", then "14 seconds left" and "8 seconds left" with a closing countdown. Every request went to this machine; none was refused.
- **The driver that was red on #936** (`liveChallengeChoiceKeyboard`): 42 of 42.
- **The clock, drawn by a test:** `tests/platform/liveChallengePaceRaceClockName.test.mjs`, 3 tests. **Planted faults:** 3 on an earlier cut with the same code, all red; main's own label put back on this one, red.
- **Older tests changed:** one pin each in `liveChallengeQuestionStyle` and `axeNeedsReviewRoles`. They are as strict as they were.
- **Size:** one file, `LiveChallengeStudent`, +43 bytes, +15 compressed. It is not in anyone's first load.
- **Switch ledger:** exit 0 against main with #936 in it; box (d), a fix. **Lint:** exit 0.
- **Full platform suite:** 22,227 tests, 22,225 pass, 0 fail, 2 skipped.

## Beside the other patches

- **With `LC-19-STEP-3-FOLLOW-UP.patch`:** ledger files, and the known clash in `vite.config.js` between those patches and today's main. Not this line.
