# Lane, track 19: the old Live Challenge records left open

- **Base:** `ad2e1ba374aa7a25847181ff51889fd07c052b81` (tree `e0e6a530627ce74d8b6dc4fb6a40b2bc006f3957`), the tip of `claude/lane-after-release-set` when I started, 30 December 2026.
- **Patch:** `slice-patches/t19-lobby-records/01-LIST-OLD-LIVE-CHALLENGE-LOBBIES.patch`, sha256 `b78785fe9e67054f34bb8a05e2b2f74222cf5fadb6ebda762867517813765ce7`, tree after `a77cd7dc4e070138526a6ddf4e5dc6d00566f035`. The same change is applied on this branch.
- **For the owner:** `docs/handoffs/lanes/t19-lobby-records-owner-page.md`.
- **State:** READY, third cut. Its audit says TAKE, nothing owed (`claude/lane-audit-t19` at `d1436921d`). The first two cuts, `62b952aac1e5` and `16e7d092b3d8`, are dead. The command has NOT been run on anything real.

## What was found, by reading

- A game is one record in `liveChallengeRooms`. It is open while its state is lobby or running.
- The server ends a game left alone for 30 minutes, but only one whose private half says when to look at it. Lobbies have carried that since 5 November 2026, rounds since 17 October. A game made before has no such mark, so the server never looks at it. Nor does it end a Warm-Up's game, a paused round, or a game whose teacher's screen it never heard.
- "Old" here: never ended, and nothing has happened in it for 12 hours, the app's own measure of a stale lobby.
- No page says where "twelve" comes from. The command assumes no number. It also prints every record in lobby or running, the figure the maintenance check looks at, to compare.

## What was run

- The command on the emulator, 28 made-up games: nine made by the real callables, nineteen in the forms older versions left. It lists exactly the 16 old ones. Every record, players included, is the same before and after, byte for byte as the emulator sends it.
- The server's own pass was run for real in that test: it ended the one game on its list and left the unmarked ones open.
- `npm run test:challenge-finish`, on the first cut: exit 0, tests 902, pass 902, fail 0, skipped 0.
- On this cut: the unit file 7 of 7 and the emulator file 5 of 5.
- Breaks by hand: 27, all red (in the unit file, the emulator file, or both): 18 on the first cut, 7 on what the second added, 2 on the two cases of the third. One more, a page read twice, loops without end instead of failing; it is not counted.
- Lint: exit 0. Switch ledger against the base: 0, nothing under `src/` or `functions/`.
- The command in a clean copy with only `functions/` installed, as the owner's page has it: runs, exit 0, against an empty emulator project.
- Whole platform suite, four shards: 25,571 tests, 25,569 pass, 0 fail, 2 skipped (two "real callable" cases in files this patch does not touch). Shard 1 ran while the second cut was being made, so it was run again on the final tree: 6,142 of 6,142 (one more than before, a test the second cut added); shards 2 to 4 ran after it. The third cut changed only the emulator test.
- Tool tests: 2,165 of 2,165. `test:live-challenge-launch:emulator`: 11 of 11.
- `test:challenge-finish` whole on the third cut: run by the auditor, 902 of 902.

## What was not run

- The browser jobs: CI's planner chooses none for these files beyond those every pull request runs.
- The other emulator suites, and the audits and builds, that CI runs on every pull request. No file they read is changed.
- First load was not measured, and the build was not made and compared: nothing under `src/`, `public/` or `functions/` is changed.

## Question for the owner, for after he has sent the list

- May we cancel the old games that were never started, by the app's own Cancel, and leave the started ones until you have seen them listed? Recommended: yes. What would be lost: nothing anyone answered or earned, only the open lobby itself; for a started game, cancelling would drop the answers given in it, which is why those wait.
