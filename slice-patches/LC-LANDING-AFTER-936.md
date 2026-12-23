# Landing everything audited, after #936: delivery note

**Replaced by `LC-LANDING.md` (main has moved). Do not use this file.**

One file with nine audited patches in order, recut on main `0d0883f236ff` with #936 (`d75313dfef4f`) merged. **Every switch in it is off.** The two Pace Race patches have no switch and students see them.

- **Patch:** `slice-patches/LC-LANDING-AFTER-936.patch` (17 commits, `git am` in one go).
- **sha256:** `f3ca9c7904fc9a076abfa6b29de9b3cd70666f727d846d54f6a9f36bda29aab0`.
- **Base tree:** `d41c1f8d25cc2ad31b6ed96d965937635228a079` (main `0d0883f236ff` plus #936, merged).
- **Final tree:** `a0ed310b1aee434f14e7d834a1e17d86e3adc1b1`. `git am` on the base gives this tree. Commit ids change with who applies it; trees do not.

| Order | Patch | Tree after it |
|---|---|---|
| 1 | LC-PACE-RACE-BANNER | `ab11ad39928e` |
| 2 | LC-PACE-RACE-CLOCK-NAME | `32eb4909a75e` |
| 3 | LC-19-STEP-1-CAREFUL-CLOCK | `c025079b471c` |
| 4 | LC-19-STEP-2-FAIR-GUESSING | `3b65427fbf36` |
| 5 | LC-19-STEP-3-PACE | `e1dc4bffc48f` |
| 6 | LC-23-GAME-LENGTH | `331e3b3966ef` |
| 7 | LC-19-STEP-2-FOLLOW-UP | `744b640ca0d4` |
| 8 | LC-19-STEP-3-FOLLOW-UP | `db9e4ed514e7` |
| 9 | LC-19-STEP-3-LINE-TEST | `08d2ddf4aee9` |
| 10 | a closing commit, new | `a0ed310b1aee` |

**The switch ledger is red after patch 9 and passes after the closing commit.** It was not checked after each one. Land patches 3 to 10 together.

## What differs from the audited patches

1. **Lines added side by side, both kept:** `vite.config.js`, the switched-off list, and switch-ledger files.
2. **The No clock banner's line.** The Pace Race banner's condition already covers a round with no clock, so patch 8's own condition is dropped, as the banner's note said.
3. **The closing commit, not audited:** takes one check out of the switched-off screens test, because the line it looked for is gone (point 2), and refreshes the ledger. `liveChallengePaceRaceBanner.test.mjs` holds the behaviour.

## Checks on the final tree

- Ledger and lint: pass.
- 1,297 Live Challenge, Graph the Line, Solver Race and switch tests ran before the closing commit: 1,296 passed. The one failure is the check in point 3; that file passes after it.
- **Not done yet:** the full suite on this tree, a comparison of its switched-off build with main's, and audit eleven's look at the recut.

## Turning on (owner's Q299)

- `LIVE_CHALLENGE_CAREFUL_CLOCK` and `LIVE_CHALLENGE_PACE` go on together, after release. The pace needs the clock.
- `LIVE_CHALLENGE_FAIR_GUESSING` stays **off**: Q299 does not cover it. Its code is in this series, because the later patches are built on it.
- The three No clock sentences (Q300) are in patch 8, word for word.
