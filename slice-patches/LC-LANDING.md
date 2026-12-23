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

**If a later change to the question bank lands,** `liveChallengeLength.test.mjs` goes red until that table is made again. File 3 takes that trap away.

**When file 2 lands:** it waits for #959 and the content lane's PR-8. The table is then made again once, on that main.

## File 3: no trap for content changes

`LC-LANDING-3-TABLE-UPKEEP.patch`, on file 2. One commit, no switch, nothing a student or teacher sees.

- Head `5a4254fa40c6`, tree `b337f9f0cd08f4d296deaccaac700c464669c1b6`, sha256 `7630ed2a8db4f25bb770db377147cb9e5a1f27fdeb043a1466443eb60dc7822f`.
- **What it does:** every change to the question bank already has to run `npm run release:path:build`, or `pathReleaseV2Artifact.test.mjs` is red. That command now makes the question-time table too, and lists it with the files to commit.
- **Deploys:** the same command runs before a deploy. It writes the table only when it changed, so it does not dirty the tree.
- **Nothing loosened:** the table's test is as strict as before. Its message now names the usual command.
- **Checked:** a pretend change to one Algebra I question, then the usual command. The table followed, and both tests passed. With nothing changed, no tracked file was written. The new test fails without the fix. Ledger and lint pass; 1,083 of 1,083 related tests pass.
- **What is left for a content author:** commit one more file, and give it a ledger box if the ledger asks.
- **Best landed** with file 2 or straight after it.

## Checks

- **On main `c31cb695c453`:** the ledger passes for file 1 and for file 2 on it; lint passes; 1,004 of 1,004 game and ledger tests pass with both. **Full suite on this tree: 22,512 tests, 22,510 pass, 0 fail, 2 skipped.** Audit eleven: TAKE for this cut once it was clean. It is.
- **File 3, on top of file 2** (tree `b337f9f0cd08`): full suite 22,513 tests, 22,511 pass, 0 fail, 2 skipped. Audit eleven: TAKE once it was clean. It is.

On the earlier main `dc8f618d28a3`, before the recut:

- **Switched-off build:** file 2 changes nothing in it. 784 files with and without; they differ only in the build time, the commit id, file-name hashes and the order of one listing.
- **Full suite on both together** (tree `e5a335de70a7`): 22,388 tests, 22,386 pass, 0 fail, 2 skipped.
- **Audit eleven, on the earlier cut:** TAKE both, in order, once that suite is clean. It is. On the first closing commit: it only drops a check for a line the series no longer has, and loosens nothing.
- **Not checked:** a browser on these two trees, and the emulator suites.

## Turning on (owner's Q299)

- `LIVE_CHALLENGE_CAREFUL_CLOCK` and `LIVE_CHALLENGE_PACE` go on together, after release. The pace needs the clock.
- `LIVE_CHALLENGE_FAIR_GUESSING` stays **off**: Q299 does not cover it. Its code is here because the later patches are built on it.
- The three No clock sentences (Q300) are in the step 3 follow-up.
