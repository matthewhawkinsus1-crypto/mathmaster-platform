# Audit, track 19: the old Live Challenge lobby records, a dry run that lists them

**Now (30 December 2026): ready, waiting for the lane's first piece.** The lane's branch `claude/lane-t19-lobby-records` was not on the remote when last looked for. No verdict yet.

- Base read: `ad2e1ba374aa` (tip of `claude/lane-after-release-set`), tree `e0e6a530627c`.
- `npm ci` at the root and in `functions/`: both exit 0.
- Shared sealed rig, commit `8590bdb9345e`, on that base: started once, ended in "chromium 159.0.8154.112: proved", then stopped.
- Read: `functions/shared/liveChallengeServerSweep.mjs`; the first part of `liveChallengeLifecycle.mjs`; the create, recover, retire and sweep parts of `functions/liveChallengeFunctions.js`; two existing operator scripts and part of their shared opener.
- Not run: any test suite, and nothing against anything real.

## What the audit will hold the script to

From reading the code, not yet tested. A room can stay at status "lobby" in two ways:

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
