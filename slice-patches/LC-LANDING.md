# Landing everything audited: two files, delivery note

Checked on main `c31cb695c453567423cecdfc0fd260ceb12fc8c8`, which has #936, #941 and #948. File 1 is open as #956; its bytes have not changed. File 2 was recut on 23 December: it has two more commits. **These two files replace `LC-LANDING-AFTER-936.patch`.**

| File | What | Commits | Head | Tree after it | sha256 |
|---|---|---|---|---|---|
| `LC-LANDING-1-PACE-RACE.patch` | the Pace Race banner, then its clock's name. No switch: students see and hear them | 4 | `e1221451f7fd` | `a482d4964fd6f7dd0f8f8debd24107b8863f5f6a` | `ea39804400153ca91c4cf0e20d31b5ccc8489bf97cf79566ad67125bb2460b0f` |
| `LC-LANDING-2-CLOCKS.patch` | LC-19 steps 1, 2 and 3, LC-23, the two follow-ups and the line test, in the README's order, then four closing commits. Every switch off | 16 | `68fff93590ff` | `fa9712d07063e72e7c17d6af23ba42789e78a832` | `9d0bbd091a282617818105a7f05ac069f4cc74cea09ce0a8bfb6cda4eb0297c5` |

File 2 goes on after file 1, as one pull request, **once file 1 is on main**. Before that the switch ledger is red. `git am` gives these trees; commit ids change with who applies it.

## What differs from the audited patches

1. **Lines added side by side, both kept:** `vite.config.js`, the switched-off list, and switch-ledger files.
2. **The No clock banner's line.** The Pace Race banner's condition already covers a round with no clock, so the follow-up's own condition is dropped, as the banner's note said.
3. **First closing commit:** takes one check out of `liveChallengeSwitchedOffScreens.test.mjs`. It looked for the line in point 2, which is gone. `liveChallengePaceRaceBanner.test.mjs` holds the behaviour.
4. **Second closing commit:** ledger records only.
5. **Third and fourth closing commits, new in this recut:** the question-time table, made again by `node scripts/build-live-challenge-lengths.mjs`, and its ledger record. #941 changed some Algebra I questions, so their times changed: five lines of numbers. The rest of file 2 is the same change as before.

**If a later change to the question bank lands,** `liveChallengeLength.test.mjs` goes red until that script is run again. That is its job. It holds before this file lands and after.

## Checks

- **On main `c31cb695c453`:** the ledger passes for file 1 and for file 2 on it; lint passes; 1,004 of 1,004 game and ledger tests pass with both. The full suite on this tree is queued.

On the earlier main `dc8f618d28a3`, before the recut:

- **Switched-off build:** file 2 changes nothing in it. 784 files with and without; they differ only in the build time, the commit id, file-name hashes and the order of one listing.
- **Full suite on both together** (tree `e5a335de70a7`): 22,388 tests, 22,386 pass, 0 fail, 2 skipped.
- **Audit eleven, on the earlier cut:** TAKE both, in order, once that suite is clean. It is. On the first closing commit: it only drops a check for a line the series no longer has, and loosens nothing.
- **Not checked:** a browser on these two trees, and the emulator suites.

## Turning on (owner's Q299)

- `LIVE_CHALLENGE_CAREFUL_CLOCK` and `LIVE_CHALLENGE_PACE` go on together, after release. The pace needs the clock.
- `LIVE_CHALLENGE_FAIR_GUESSING` stays **off**: Q299 does not cover it. Its code is here because the later patches are built on it.
- The three No clock sentences (Q300) are in the step 3 follow-up.
