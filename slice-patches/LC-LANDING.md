# Landing everything audited: two files, delivery note

Recut on main `dc8f618d28a3abd9c4eacbcfd8cffc52409ca311`, which has #936. **These two files replace `LC-LANDING-AFTER-936.patch`.**

| File | What | Commits | Head | Tree after it | sha256 |
|---|---|---|---|---|---|
| `LC-LANDING-1-PACE-RACE.patch` | the Pace Race banner, then its clock's name. No switch: students see and hear them | 4 | `9a80d300d887` | `27be123cfb7dbc892257df023076555270008065` | `ea39804400153ca91c4cf0e20d31b5ccc8489bf97cf79566ad67125bb2460b0f` |
| `LC-LANDING-2-CLOCKS.patch` | LC-19 steps 1, 2 and 3, LC-23, the two follow-ups and the line test, in the README's order, then two closing commits. Every switch off | 14 | `c1c0211a03e7` | `e5a335de70a7e271f6155fcf3e628c4ba6e27caf` | `e96ba943439ff30870b31174c4989ef63345ce306c0db65c1399d9db99f076a7` |

File 2 goes on after file 1, as one pull request, **once file 1 is on main**. Before that the switch ledger is red. `git am` gives these trees; commit ids change with who applies it.

## What differs from the audited patches

1. **Lines added side by side, both kept:** `vite.config.js`, the switched-off list, and switch-ledger files.
2. **The No clock banner's line.** The Pace Race banner's condition already covers a round with no clock, so the follow-up's own condition is dropped, as the banner's note said.
3. **First closing commit:** takes one check out of `liveChallengeSwitchedOffScreens.test.mjs`. It looked for the line in point 2, which is gone. `liveChallengePaceRaceBanner.test.mjs` holds the behaviour.
4. **Second closing commit:** ledger records only.

## Checks

- **File 1 alone on main:** ledger passes; 895 of 895 Live Challenge tests pass.
- **Both:** lint passes; the ledger passes against file 1's head.
- **Switched-off build:** file 2 changes nothing in it. 784 files with and without; they differ only in the build time, the commit id, file-name hashes and the order of one listing.
- **Full suite on both together** (tree `e5a335de70a7`): 22,388 tests, 22,386 pass, 0 fail, 2 skipped.
- **Audit eleven:** TAKE both, in order, once that suite is clean. It is. On the first closing commit: it only drops a check for a line the series no longer has, and loosens nothing.
- **Not checked:** a browser on these two trees, and the emulator suites.

## Turning on (owner's Q299)

- `LIVE_CHALLENGE_CAREFUL_CLOCK` and `LIVE_CHALLENGE_PACE` go on together, after release. The pace needs the clock.
- `LIVE_CHALLENGE_FAIR_GUESSING` stays **off**: Q299 does not cover it. Its code is here because the later patches are built on it.
- The three No clock sentences (Q300) are in the step 3 follow-up.
