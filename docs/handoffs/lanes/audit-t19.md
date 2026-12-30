# Audit, track 19: the old Live Challenge lobby records, a dry run that lists them

## Piece 1, third cut: TAKE, nothing owed by the lane (30 December 2026)

Lane commit `85b05ec5e183`; patch sha256 `b78785fe9e67054f34bb8a05e2b2f74222cf5fadb6ebda762867517813765ce7` (checked). Applied from the file on `ad2e1ba374aa`: tree `a77cd7dc4e070138526a6ddf4e5dc6d00566f035`, the lane's. Against the second cut's tree one file differs, the emulator test, every line read; `scripts/` and the owner's page are byte for byte the second cut's, so what was found on them there stands.

- The two owed lines are made, and hold: with the order taken out, with the order turned round, and with "never made after last used" taken out, the emulator file is red. Three earlier breaks run again: red. Unbroken: both files green.
- The lane's unit file with the four `operatorTool*` files: 34 pass, 0 fail, 0 skipped. Lint on the changed file: exit 0.
- `npm run test:challenge-finish` whole, on this cut: 902 tests, 902 pass, 0 fail, 0 skipped.
- The whole platform suite, on the FIRST cut: 25,571 tests, 25,569 pass, 0 fail, 2 skipped (both skips are in files this patch does not touch). The tools tests, on the first cut: 2,165 of 2,165. Since the first cut the library, one unit file and one emulator file changed; the unit file and the four `operatorTool*` files were run again on this cut, 34 of 34.
- Not run: the other emulator suites. Nothing was run against anything real.

## Piece 1, second cut: TAKE WITH CHANGES, two lines of tests only (30 December 2026)

Lane commit `aa83fbdf943b`; patch sha256 `16e7d092b3d8f38f8e7d85e9ad4f6f3200b6d7b863c2064ac9f6255d9378d124` (checked). Applied from the file on `ad2e1ba374aa`: tree `b4e29a3d8ecb469a13ae227001772a01f34007ca`, the lane's. Every line changed since the first cut read.

**The command and the owner's page are right as they stand. The first cut's three changes are made.** Owed, in the emulator test and the unit test, nothing in the command:

1. **"The oldest first" can pass when the order is lost.** The test looks for `1. OldRunningNoRoundState` anywhere, so `11. OldRunningNoRoundState` passes too; which it is depends on the games' random ids. Tie it to the start of the line. (Order taken out: both files green on this cut.)
2. **Nothing holds the new line that a game is never "made" after it was last used.** (Taken out: both files green.)

### What was run on this cut

- **The real calls, on the emulator:** three games made by the app's own create, each made 60 days old. In one a student then answered through `submitLiveChallengeResponse`, in one a student joined through `joinLiveChallenge`, one was left alone. The second cut lists only the last. The first cut lists all three. With the students' records made 60 days old too, the second cut lists all three.
- **A correction to the first cut's report:** there I wrote the joined and the answered player's records by hand; I had read the real calls, not driven them.
- **The claim about the student's id holds.** From the player's record the code takes `updatedAt` and nothing else; no id was in any output.
- My own 18 games again: the 11 expected listed, no other; 38 records unchanged, times included; the same three kinds of call, all reads; every extra argument and wrong setting refused as before.
- The lane's unit file with the four `operatorTool*` files: 34 pass, 0 fail, 0 skipped. Its emulator file, unbroken: green. Switch ledger 0. Lint on the changed files: no finding.
- **32 breaks by my own hand: 30 red, 2 green (the two above).**

### What was not run on this cut

- The whole platform suite and the tools tests: see the third cut, above.
- `test:challenge-finish` whole (the lane ran it on the first cut only), and the other emulator suites.
- Nothing was run against anything real.

## Piece 1, first cut: TAKE WITH CHANGES (30 December 2026)

Lane commit `e52cddbf9419`; patch `01-LIST-OLD-LIVE-CHALLENGE-LOBBIES.patch`, sha256 `62b952aac1e53a3664aeb6a6282e84e96239dd85358a10e4d3a1d78183789925` (checked). Applied from the file on `ad2e1ba374aa` (tree `e0e6a530627c`): tree `71e8383a8e9508013a9c78f10a586105443970c0`, the lane's. Six files, every line read.

**The command is safe: it changes nothing and prints nothing private.** The changes are about what it says.

### Changes needed

1. **"Last used" and "nothing has happened" are not true when a student was in the game.** Joining and answering write only the player's record, never the game's (`joinLiveChallenge`, `submitLiveChallengeResponse`), and the command reads neither. On the emulator, a game with a student who joined one hour ago, and one with a student who answered one hour ago (player records written by hand), were both listed as last used in November. It matters because the next question is whether to cancel these. Smallest cure: say "last changed", and say on the owner's page, in the comment and in the "Not listed" line that a student's join or answer is not counted. (Reading the newest player time is the other cure; then "no player's document is read" must change too.)
2. **A Warm-Up still on the server's list is called "the server should have ended it: tell us".** The server never ends a Warm-Up. Ask about the Warm-Up (and the paused round) before the list in `whyStillOpen`, with a test.
3. **Tests only: the command file itself is not held to reading.** The unit test's read-only database covers the library. I made the command file write the same value again to one game: unit and emulator tests both stayed green. Hold that the command uses `db` for nothing but `findOldLobbies`.

### Notes, not owed

- The comment says every id is 20 letters and digits; the check lets through any 1 to 64 letters, digits, `_` and `-`.
- A game whose stored creation time cannot be read shows the document's own making as its age, so "last used" can be earlier than "made".
- The owner's page says the server learned this in November; rounds and results were from 17 October, lobbies from 5 November (the lane's status file has it right).

### What was run

- The lane's unit file with the four `operatorTool*` files: 33 pass, 0 fail. Its emulator file: 5 pass, 0 fail, 0 skipped. Lint exit 0. Switch ledger against the base: 0.
- **My own made-up games, on the emulator, in a project of my own: 18 games.** The 13 expected were listed, no other. All 38 records had the same contents, creation time and update time before and after everything below.
- The calls it made to the database, traced: `RunQuery`, `BatchGetDocuments`, `RunAggregationQuery`. All three only read.
- 12 extra arguments (`--execute`, `--delete=true`, `--cancel`, `--out x`, a second `--project` and others): each exit 2, nothing on the output. Also refused: the project not typed twice, a demo project with no emulator, an emulator on another machine, only the sign-in emulator set.
- **24 breaks by my own hand: 23 red, 1 green (change 3).** Not counted: one more that could never run, because the argument is refused first. An unbroken copy was green in both files.
- No test was skipped or loosened; the one existing test file gains one line, the new command's name.

### What was not run

- The whole platform suite and the tools tests: see the third cut, above.
- `test:challenge-finish` whole (the lane reports 902 of 902), and the other emulator suites.
- Sealed rig, build comparison and first load: nothing under `src/`, `functions/` or `public/` is changed and there is no screen.
- Nothing was run against anything real.

## Before the first cut

- Base read: `ad2e1ba374aa` (tip of `claude/lane-after-release-set`), tree `e0e6a530627c`.
- `npm ci` at the root and in `functions/`: both exit 0.
- Shared sealed rig, commit `8590bdb9345e`, on that base: started once, ended in "chromium 159.0.8154.112: proved", then stopped.
- Read: `functions/shared/liveChallengeServerSweep.mjs`; the first part of `liveChallengeLifecycle.mjs`; the create, recover, retire and sweep parts of `functions/liveChallengeFunctions.js`; two existing operator scripts and part of their shared opener.

### What the audit said it would hold the script to

From reading the code. A room can stay at status "lobby" in two ways:

1. Its private state has no `serverSweepDueAt` (it was made before that field): the sweep never looks at it.
2. The sweep looked, and cleared the due time without cancelling: no host was ever heard, the game is tied to an assignment (a Warm-Up), or the switch for ending abandoned games was off.

So the made-up lobbies must include:

- both kinds above, and a room whose private state is missing;
- a new lobby, one still due for the sweep, and one whose host was heard lately: none may be listed as old;
- running (open, closed, paused, Pace Race), finished and cancelled rooms, however old: never listed;
- a missing or unreadable `createdAt`: said, not silently dropped;
- a teacher's active-room pointer to an old lobby, and to another room;
- another district's rooms, and rooms with no district stamp.

And: every document the same before and after, for every flag and for unknown flags; no title, class, teacher address, student or alias in the output; no fixed "twelve" in the code; refusal without the project typed twice, and of mixed or non-local emulator settings.
