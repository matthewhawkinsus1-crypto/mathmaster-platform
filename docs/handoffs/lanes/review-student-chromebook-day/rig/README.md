# The rig

**Nothing here may reach a real host.** Every command that opens a page or starts the emulators runs through `inside.sh`, a network with only the
loopback address, one dead-end interface (without it the browser always reports itself offline) and no proxy settings; and every browser context refuses and logs each non-local request (`block.mjs`, from
`claude/lane-safari-firefox-walk`; the log is `RIG_REQUEST_LOG`). Before the app is opened, `inside.sh node proveBlock.mjs` must exit 0: it
asks for real Firebase hosts through each layer alone. The emulators, the page server and the drivers must share one `inside.sh`.

The real app build, Firebase SDK, rules and functions, on emulators only (project `demo-chromebook-day`).

1. `npm ci && npm --prefix functions ci`. Put any values in `functions/.secret.local` for the five secrets named in
   `functions/lib/config.js` (never commit it).
2. At the repository root, write `firebase.lane.json` (do not commit it):
   ```json
   { "firestore": { "rules": "firestore.rules", "indexes": "firestore.indexes.json" },
     "functions": [{ "source": "functions", "codebase": "default" }],
     "emulators": { "auth": { "port": 9099, "host": "127.0.0.1" }, "firestore": { "port": 8080, "host": "127.0.0.1" },
       "functions": { "port": 5001, "host": "127.0.0.1" }, "ui": { "enabled": false }, "singleProjectMode": true } }
   ```
   Then, and wait for "All emulators ready":
   `TZ=America/Chicago npx firebase emulators:start --only auth,firestore,functions --project demo-chromebook-day --config firebase.lane.json`
3. `VITE_MATHMASTER_EXECUTION_MODE=firebaseProduction RIG_DIST=/tmp/chromebook-day-dist npx vite build --config <here>/vite.config.mjs`,
   then `node <here>/serve.mjs /tmp/chromebook-day-dist 5300`.
4. `TZ=America/Chicago node <here>/seed.mjs 'questions=real'` before each journey (it empties the emulators first).
   Exit ticket journeys: `'questions=real&p3StartMin=30&p3EndMin=7'`, then run `d1`..`d4` at once with
   `SEEDED_AT=<ms when seeded>`. Tests and My Math Path need `extras.mjs` (`journeys/i3.mjs`).
5. `node <here>/journeys/<name>.mjs`. Finding 1: `node <here>/stallAnswer.mjs 910001 1200 120 150 [enter|click]`.

Students are the fixture's `910001` to `910012`, PIN 2580; `910008` has never signed in (class code K7M4QP).
The journeys print what the screen says and what the server holds. They are review drivers, not tests: read the output.

`staleSubmitOdds.mjs` (finding 1, many tries) needs no emulator: build the teacher-workflow harness with
`SOURCEMAP=off OUT_DIR=dist-harness npx vite build --config tests/browser/teacherWorkflow/vite.production.config.mjs`,
serve it with `serve.mjs dist-harness 5311`, and read the arguments at the top of the file. Run one at a time.
