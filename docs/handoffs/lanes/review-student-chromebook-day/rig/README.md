# The rig

The real app build, Firebase SDK, rules and functions, on emulators only (project `demo-chromebook-day`).

1. `npm ci && npm --prefix functions ci`. Put any values in `functions/.secret.local` for the five secrets named in
   `functions/lib/config.js` (never commit it).
2. At the repository root, an uncommitted `firebase.lane.json`: `firestore` rules and indexes as in `firebase.json`;
   `functions` source `functions`; `emulators` auth 9099, firestore 8080, functions 5001, ui off, host 127.0.0.1.
   `TZ=America/Chicago npx firebase emulators:start --only auth,firestore,functions --project demo-chromebook-day --config firebase.lane.json`
3. `VITE_MATHMASTER_EXECUTION_MODE=firebaseProduction RIG_DIST=/tmp/chromebook-day-dist npx vite build --config <here>/vite.config.mjs`,
   then `node <here>/serve.mjs /tmp/chromebook-day-dist 5300`.
4. `TZ=America/Chicago node <here>/seed.mjs 'questions=real'` before each journey (it empties the emulators first).
   Exit ticket journeys: `'questions=real&p3StartMin=30&p3EndMin=7'`, then run `d1`..`d4` at once with
   `SEEDED_AT=<ms when seeded>`. Tests and My Math Path need `extras.mjs` (`journeys/i3.mjs`).
5. `node <here>/journeys/<name>.mjs`. Finding 1: `node <here>/stallAnswer.mjs 910001 1200 120 150 [enter|click]`.

Students are the fixture's `910001` to `910012`, PIN 2580; `910008` has never signed in (class code K7M4QP).
The journeys print what the screen says and what the server holds. They are review drivers, not tests: read the output.
