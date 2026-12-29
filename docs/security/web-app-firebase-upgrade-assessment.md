# The web app's remaining advisories and the Firebase 13 upgrade: an assessment

**Status:** assessment for the lead and the owner. Written 2026-12-10 on `claude/lane-district-switches`. **Nothing was upgraded.** The trial upgrade described below was made in a scratch copy of the repository that was thrown away; nothing from it is committed.
**Reads with:** `docs/security/dependency-advisories-2026-12-10.md` (the advisories and the server-side fixes); `scripts/dependency-advisories-baseline.json` (the nightly record).

---

## The conclusions first

- **The six remaining advisories (1 critical, 5 high) are all in code a browser never receives.** They sit in Firebase's code for *Node*, in a Realtime Database client MathMaster does not use, and in a regular-expression library the build already replaces with a stub. Each of these was checked by searching the built web app (below).
- **Firebase 13 would clear them.** In a trial, the web app's count went from 1 critical, 5 high, 1 moderate to **0 critical, 0 high, 1 moderate**.
- **For this code base, Firebase 13 is mostly not an API change.** Every function MathMaster imports from Firebase still exists with the same shape (two gained optional extras).
- **But it has three real costs.**
  1. Every Firebase 13 package **requires Node 24.12 or later**, and this repository builds and tests on Node 22.
  2. It **adds about 11.5 KB to every student's and teacher's first download**, which puts both over their limits today.
  3. The rules-test library that fits it (`@firebase/rules-unit-testing` 6) also requires Node 24.
- **Recommendation: not before the questionnaire, and not on its own.** Do it as part of a planned move of the repository to Node 24, with room made in the first download first. Until then, the questionnaire answer is that the flagged code is not in what a browser downloads, with this document as the evidence.

---

## 1. What remains, and through which packages

From `npm audit --omit=dev` in the repository root on 2026-12-10, with `firebase` 12.17.1 installed:

| Package (installed) | Severity | How it comes in | What the advisory is about |
| --- | --- | --- | --- |
| `websocket-driver` 0.7.5 | critical | `firebase` > `@firebase/database` > `faye-websocket` > `websocket-driver` | Denial of service and message corruption, mostly on the *server* side of a WebSocket (GHSA-v36f-rjg3-3v46 and seven high). |
| `@grpc/grpc-js` 1.9.16 | high | `firebase` > `@firebase/firestore` > `@grpc/grpc-js` | `getAuthContext` on a gRPC *server* can report unauthorized certificates as authorized (GHSA-m9gg-hp2v-232j). |
| `@firebase/firestore` 4.17.0 | high | `firebase` > `@firebase/firestore` | Flagged only because it depends on the `@grpc/grpc-js` above. |
| `@firebase/firestore-compat` 0.4.12 | high | `firebase` > `@firebase/firestore-compat` | Flagged only through `@firebase/firestore`. |
| `firebase` 12.17.1 | high | a direct dependency | Flagged only through the two above. |
| `re2js` 2.8.6 | high | `firebase` > `@firebase/firestore` > `re2js` | Quadratic-time denial of service in look-behind matching (GHSA-gg6h-894w-4m9c). |

`@firebase/firestore` 4.17 pins `@grpc/grpc-js` to `~1.9.0`, and the gRPC fix is in 1.13.6. So no lock-file-only change can clear the four gRPC-related entries. That is why npm's only fix is `firebase` 13.

## 2. Whether the vulnerable code is in what a browser downloads

**It is not, for any of the six.** Two independent checks, run on a production build of the current code:

- **The built files searched for each package's own strings.** `dist/assets` was searched for `websocket-driver`, `faye-websocket`, `Sec-WebSocket`, `grpc-js` and `@grpc`: no matches. For `re2js`, the only match is the message of MathMaster's own stub ("MathMaster does not bundle re2js (Firestore Pipelines regex)…").
- **The build's source maps.** A build with source maps lists every original file that went into the output. The only Firebase files in it are the *browser* builds:
  - `@firebase/app`, `@firebase/auth`, `@firebase/firestore` and `@firebase/functions` (each `dist/esm/…` or `index.esm.js`);
  - `@firebase/component`, `@firebase/logger` and `@firebase/util`;
  - `@firebase/webchannel-wrapper`, which is how the browser build of Firestore talks to the database instead of gRPC.

  No file from `@grpc/grpc-js`, `re2js`, `websocket-driver`, `faye-websocket`, `@firebase/database` or `@firebase/firestore-compat` is in it.

Why each one is left out:

| Package | Why a browser never receives it |
| --- | --- |
| `websocket-driver` | It is part of the Realtime Database client for Node. MathMaster uses no Realtime Database (no `firebase/database` or `getDatabase` anywhere in `src/`), and a browser uses its own WebSocket. |
| `@grpc/grpc-js` (and the three `firebase` entries flagged through it) | Only Firestore's Node build uses gRPC. The browser build uses WebChannel (`@firebase/webchannel-wrapper`, which *is* in the source maps). |
| `re2js` | Firestore needs it only for the regular expressions of Firestore Pipelines, which MathMaster does not use. `vite.config.js` replaces it with a stub that throws (`src/platform/runtime/re2jsNotBundled.js`), held by `tests/platform/firstLoadRe2jsAlias.test.mjs`. |

**Where the flagged code does run:** only on a developer's or CI's machine, where Node loads Firebase's Node build. That happens when tests import the app's modules (50 test files import `firebase/*`) and in the emulator test tools. None of these accept requests from the internet.

## 3. What Firebase 13 changes for this code base

### What MathMaster uses from Firebase, counted two ways

**By the import statements in `src/`** (static and dynamic): 107 imports in 95 files, from four modules.

| Module | Files | Names imported (number of files) |
| --- | --- | --- |
| `firebase/firestore` | 60 | `doc` (45), `collection` (28), `onSnapshot` (23), `query` (22), `getDoc` (21), `where` (20), `getDocs` (16), `serverTimestamp` (16), `setDoc` (15), `updateDoc` (14), `limit` (12), `orderBy` (11), `deleteDoc` (6), `runTransaction` (5), `writeBatch` (4), `addDoc` (4), `Timestamp` (3), `FieldPath` (3), `getDocsFromServer` (2), `deleteField` (2), `initializeFirestore`, `persistentLocalCache`, `persistentMultipleTabManager`, `arrayUnion`, `FirestoreError` (1 each) |
| `firebase/functions` | 43 | `httpsCallable` (40), `getFunctions` (1), and 2 dynamic imports |
| `firebase/auth` | 3 | `getAuth`, `GoogleAuthProvider`, `browserLocalPersistence`, `browserSessionPersistence`, `getRedirectResult`, `sendPasswordResetEmail`, `setPersistence`, `signInWithCustomToken`, `signInWithEmailAndPassword`, `signInWithPopup`, `signInWithRedirect`, `signOut`, `onAuthStateChanged` |
| `firebase/app` | 1 | `initializeApp`, `getApps`, `getApp` |

**By what the build contains** (the source maps above): the browser builds of exactly these four packages and their helpers. Nothing else from Firebase is bundled: no analytics, no storage, no messaging, no Realtime Database, no compat layer. So the two counts agree.

### What changed between 12.17.1 and 13.5.0, from the packages themselves

The npm packages ship no changelog file, so the change was read from the packages directly: their declared requirements, and their public type definitions for every name above, compared between the two versions with whitespace ignored.

| | 12.17.1 (installed today) | 13.5.0 (trial) |
| --- | --- | --- |
| `@firebase/app` | 0.16.0 | 0.16.8 |
| `@firebase/auth` | 1.13.4 | 1.13.12 |
| `@firebase/firestore` | 4.17.0 | 4.21.0 |
| `@firebase/functions` | 0.13.6 | 0.15.0 |
| `@grpc/grpc-js` (under Firestore) | 1.9.16 | 1.14.7 |
| **Node required by every `@firebase/*` package** | none declared | **`>=24.12.0`** |

- **No name MathMaster imports was removed or changed in a breaking way.** The only differences are additions: `Timestamp` gained `fromInstant` and `toInstant` (for JavaScript's `Temporal`), and `httpsCallable`'s options gained an optional `signal` for cancelling a call. Everything else is identical apart from line wrapping and comments.
- **The breaking change is the Node requirement.** The repository's CI runs Node 22 (`.github/actions/setup`, "Functions deploy on this major"), and `npm` printed an unsupported-engine warning for every Firebase 13 package on Node 22. The repository does not make that a hard error (no `engine-strict`), so it installs. But Node 22 is no longer a version the library supports.
- **The rules-test library must move too.** `@firebase/rules-unit-testing` 5.0.1, which `npm run test:rules` uses, accepts only `firebase` 12 (`npm ls` reports the trial as invalid). Its version 6.0.0 accepts `firebase` 13, and it also requires Node 24.12 or later.
- **The age of the release.** 13.0.0 was published on 2026-10-07; 13.5.0, the newest, on 2026-12-09.

### What the trial showed (scratch copy, thrown away)

`firebase` 13.5.0 installed over the current code, on Node 22:

| Check | Result |
| --- | --- |
| `npm audit --omit=dev` (root) | 0 critical, 0 high, 1 moderate (`protobufjs`) |
| `npm run lint` | passes |
| `npm run build` | passes |
| `npm run test:platform`, four shards | 5,170 + 4,978 + 5,315 + 5,092 = 20,555 tests, **0 fail**, 3 skipped |
| `npm run test:rules` (with the old rules-test library, reported invalid) | 310 of 310 pass |
| `node scripts/check-first-load-budget.mjs` | **fails** (next section) |

The browser journeys, the other emulator suites and sign-in against a real project were not run in the trial.

## 4. What it would do to the first download

From the trial: the same code built with `firebase` 12.17.1, then with 13.5.0, measured exactly as `scripts/check-first-load-budget.mjs` measures (gzip level 9).

| First download | Firebase 12 | Firebase 13 | Change | Ceiling | Result with 13 |
| --- | --- | --- | --- | --- | --- |
| Sign-in | 136,848 bytes | 140,031 | **+3,183** | 142,995 | under, by 2,964 |
| A student's Home | 705,780 | 717,402 | **+11,622** | 709,627 | **over by 7,775** |
| A teacher's Home | 820,606 | 832,205 | **+11,599** | 828,676 | **over by 3,529** |

The growth is in Firebase's own code:

| Chunk | Firebase 12 | Firebase 13 | Change |
| --- | --- | --- | --- |
| Firestore | 108,428 | 116,727 | +8,299 |
| The app, auth and functions core | 23,742 | 25,796 | +2,054 |
| Two smaller Firebase chunks | 9,039 and 3,367 | 9,961 and 3,566 | +922 and +199 |

Firestore is needed on every Home, so it cannot simply be loaded later. Before this upgrade could merge, about 8 KB would have to come out of a student's first download (and 3.5 KB out of a teacher's), or the owner would have to decide to raise those limits. The `re2js` stub still works in version 13 (its message is in the trial's Firestore chunk).

## 5. The test plan such an upgrade would need

In this order, on Node 24, after the repository's CI and the shared setup move to Node 24:

1. **Unit and contract tests:** `npm run lint`, `npm run build`, `npm run build:firebase`, the four platform shards, `node --test tests/tools/*.test.mjs`, and the first-load budget (it must pass, so the room is made first).
2. **The database rules,** with `@firebase/rules-unit-testing` 6: `npm run test:rules`.
3. **The emulator suites that drive the browser's Firestore client against a real emulator:**
   - `test:challenge-finish`, `test:live-challenge-launch:emulator`, `test:line-graph-launch:emulator`;
   - `test:test-cycle-certification`, `test:secure-exam-navigation`, `test:secure-exam-auto-finalize`;
   - `test:path-release:emulator`, `test:path-choice-report:emulator`, `test:classroom-regrade-report:emulator`;
   - `test:identity-repair:emulator`, `test:canonical-persistence`, `test:warmup-reopen:emulator`, `test:grade-authority`;
   - `test:account-merge:emulator` and `test:callable-boundaries:emulator` (these two also run the Auth emulator).
4. **The browser workflows:**
   - `student-teacher-journeys` and `student-pass3-emulator-journeys`;
   - `student-runtime-browser-gates`, `work-view-browser-matrix` and `interactive-capability-certification`;
   - the accessibility and theme certifications, since the bundle changes.
5. **Sign-in by every method the app offers,** in a browser against a test project:
   - Google with a pop-up, and what the person is told when the pop-up is blocked (there is no redirect since 28 December 2026);
   - email and password;
   - a student's ID and PIN (a custom token from `studentSignIn`).

   For each, also: sign-out, and the "remember me" choice (local against session persistence).
6. **Offline and several tabs:** the persistent local cache with `persistentMultipleTabManager` (two tabs, one going offline and back), because the Firestore client moved four minor versions.
7. **Callables:** a few `httpsCallable` calls from each area (grading, teacher tools, Live Challenge), including an error that the screen shows to the user.

The functions are not part of this upgrade: they use `firebase-admin`, not the browser `firebase` package, and their advisories are already at zero.

## 6. Recommendation for the owner, in plain words

**Do not make this upgrade before answering a security questionnaire, and do not make it on its own.** The six flagged items are in parts of Firebase that never reach a student's or teacher's browser, so upgrading changes nothing about the risk to your users. It would also:

- **change the Node version** the whole repository is built and tested with (22 to 24), for the web app and its tests;
- **add about 11.5 KB to every student's and teacher's first download,** which is over today's limits until something else is made smaller;
- **touch the library every screen uses** to read and save work, in a version published yesterday.

**Do it later, as one planned change:** when the repository moves to Node 24, which Firebase's own packages now require, and after room is made in the first download. Use the test plan above. A sensible trigger is whichever comes first: Firebase stops fixing version 12, a future advisory reaches a part of Firebase that *is* in the browser build (the nightly check reports any new one; the two checks in section 2 say whether it is in the build), or the move to Node 24 is planned for another reason.

## 7. What the questionnaire answer should say today

"Production dependencies of the web application and the server are audited every night against the public advisory database, and a new high or critical advisory opens an issue. The server's production dependencies currently have no high or critical advisories. The web application's dependency tree lists advisories in components that are not included in the code delivered to browsers: Firebase's server-side (Node.js) network libraries and an unused regular-expression library. We verify this against each production build. These will be cleared by a planned major upgrade of the Firebase client library."

(The final wording on the questionnaire is the privacy lane's.)
