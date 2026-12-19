# The by-hand "one district, switch on" checks for R3 and R4

These are not tests the repository runs. They are the evidence the readiness lane gathered when it cut R3 (`79ef5a9f`, head `16939444`) and R4 (`4e944441`, head `5c78a571`). They are kept here for the lane that builds the CI browser harness running R3 and R4 switched on.

**Emulators only.** The projects are `demo-r3-check` and `demo-r4-check`, on ports of their own (R3: Firestore 18080, Auth 19099; R4: 18180, 19199), so they never meet the default emulator ports. Every request a page makes that is not to 127.0.0.1 is aborted.

**How they work.**
- Each one builds a small entry page with Vite's production pipeline, twice: once with the switch constant defined true, once false. For R4, the pair is R4 (both true) and R3 (`__QUERIES_ASK_BY_DISTRICT__` false).
- Only `src/firebaseApp.js` is swapped, for `firebaseAppEmulator.js` (a `demo-` app with Auth on the emulator). The real `src/firebase.js`, and with it `carryCallerDistrict`, runs unchanged.
- R3 calls the real `saveTeacherTopicStyle` and the real Pre-Flight create (`createAssignmentActions(...).confirmAssignmentPreflight`).
- R4 runs the whole app from `src/main.jsx`. `firestoreRecorder.js` re-exports the real SDK and only notes what each list asked and which ids came back. The callables go to a fake local server.
- `drive.cjs` drives Chromium with Playwright, sets claims with firebase-admin against the Auth emulator, and reads the stored records back.
- The emulator loads a byte copy of the worktree's `firestore.rules`; `run.sh` prints both sha256 values.

**Running them.** The scripts name absolute paths in the readiness lane's scratch directory (`.../scratchpad/r3-check`, `.../wt-r3`, and the same for R4). Change `HERE` and the worktree path in `run.sh`, `build.sh`, the Vite configs and `compileLesson.mjs` to your own, then run `run.sh` from anywhere. R3 needs `node compileLesson.mjs` first, to make `lessonV5.json`.

**Results**, as committed: `r3/results.json`; `r4/report.txt` (the summary) and `r4/runs-full.json` (every list's query and ids).
- R3: on, with a district claim, the preference and the assignment carry `district`, and that is the only difference from off. With no claim, neither carries it. Today's rules accept every write.
- R4: with every record stamped, R4 returns what R3 does for all seven lists, for a teacher, the root administrator and a student. A record without `district` silently drops out under R4. A caller with no claim gets today's unfiltered list. Session hydration waits 2 to 4 ms on the token, and no list is sent before it.
- R4 finding: a class without `district` leaves the teacher's classes, and its students' controls go with it.
