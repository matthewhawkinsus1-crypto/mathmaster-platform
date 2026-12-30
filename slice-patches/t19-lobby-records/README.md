# Track 19: list the old Live Challenge records left open

One patch, `01-LIST-OLD-LIVE-CHALLENGE-LOBBIES.patch`, applied with `git apply --index` on `ad2e1ba374aa7a25847181ff51889fd07c052b81` (tree `e0e6a530627ce74d8b6dc4fb6a40b2bc006f3957`). Its sha256 is in `SHA256SUMS`; the tree after it is in the status file, `docs/handoffs/lanes/lane-t19-lobby-records.md`. The same change is applied on this branch, so the owner can run the command from it.

**What it is.** `scripts/list-old-live-challenge-lobbies.mjs`, for the owner's terminal. It only reads. It takes the project, typed twice, and nothing else; any other argument stops it. It has never been run on a real project.

**Which records count as old.** A game that never ended (its state is lobby or running, or one the app does not know) and in which nothing has happened for 12 hours (no teacher's screen, no student joining or answering), the app's own measure of a stale lobby. A game in use within 12 hours, or finished, or cancelled, is counted and not listed.

**What it prints.** For each: id, age, state, how many joined and were invited, and why the server has not ended it. Then the total; how many were not listed and why; and every record in lobby or running, whatever its age, which is the figure the maintenance check looks at.

| File | |
| --- | --- |
| `scripts/list-old-live-challenge-lobbies.mjs` | the command |
| `scripts/lib/oldLiveChallengeLobbies.mjs` | what is old, and what is read |
| `tests/platform/oldLiveChallengeLobbies.test.mjs` | the edges, and that it can only read |
| `tests/integration/oldLiveChallengeLobbies.test.mjs` | the command on the emulator, with the bytes before and after |
| `tests/platform/operatorToolDefaults.test.mjs` | one line: the new command is listed |
| `docs/handoffs/lanes/t19-lobby-records-owner-page.md` | the owner's page |

**No workflow file is needed.** The emulator test sits in `tests/integration/`, which CI's `test:challenge-finish` already runs whole. It keeps its data in a `demo-` project of its own on that emulator.

No switch: nothing under `src/`, `functions/` or `public/` changes, so the built site, the first load and the deployed server have no changed input.
