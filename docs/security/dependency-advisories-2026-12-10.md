# Dependency advisories, 2026-12-10: what each one means for MathMaster

**Status:** analysis for the lead and the owner, written 2026-12-10 from the code on `claude/lane-district-switches`. **Updated the same day: the server-side fixes are made** (see "What was done, 2026-12-10"). The web app's are not, on purpose.
**Who this is for:** whoever answers "do you scan dependencies, and what do you do about what you find?" on a district's security questionnaire, and whoever decides which upgrades to make.
**Where the numbers come from:** `npm audit --omit=dev --json`, run in the three places the platform installs production packages from. The nightly check (`.github/workflows/dependency-advisories-nightly.yml`) fails if any of these counts goes up (`scripts/dependency-advisories-baseline.json`).

| Where | What runs from it | Critical | High |
| --- | --- | --- | --- |
| `.` (repository root) | the web app, built into the files a browser downloads | 1 | 5 |
| `functions/` | the Cloud Functions (the default codebase) | 2 | 4 |
| `functions-path-admin/` | the Path administration functions (a second codebase) | 2 | 3 |

---

## What was done, 2026-12-10

On the owner's go-ahead ("Lets take you recommendation on all open questions", 2026-12-10), the three server-side fixes were made in the order below, each as its own commit and **only in the lock files** of `functions/` and `functions-path-admin/`. No `package.json` changed, and the web app's lock file was not touched. Each commit passed every gate before it was pushed: lint, both builds, the first-load budget, the four test shards, the tools tests, both functions manifests identical to `origin/main`, and the four emulator suites that drive the real database library (rules 309, district guard 7, district backfill 2, district export and purge 3). `@google-cloud/firestore` stayed at 7.11.6 and `firebase-admin` at 12.7.0 throughout.

| Order | Package | From | To | Advisories closed |
| --- | --- | --- | --- | --- |
| 1 | `@grpc/grpc-js` | 1.14.4 | 1.14.7 (the newest patch in range; fixed from 1.14.5; see the note below) | GHSA-m9gg-hp2v-232j (high), GHSA-f596-whhp-79r4 (low) |
| 2 | `body-parser` | 1.20.6 (`functions/`), 1.20.8 (`functions-path-admin/`) | 1.20.9 (brings its own `qs` 6.16.3 in `functions/`) | GHSA-27r3-jxmh-p828 (high) |
| 2 | `proxy-addr` | 2.0.7 | 2.0.8 | GHSA-jqcg-44mw-7w3h (critical) |
| 3 | `node-forge` | 1.4.0 | 1.4.4 | eight high, with their low and moderate ones |
| 3 | `@fastify/busboy` | 3.2.0 (`functions/`), 3.2.2 (`functions-path-admin/`) | 3.2.7 | GHSA-xjh9-v7x6-24jw, GHSA-x8mw-p69m-v3mx (high), GHSA-gxm5-99cw-xjw9 (moderate) |
| 3 | `websocket-driver` | 0.7.5 | 0.8.3 (needs `websocket-extensions` 0.3.0, up from 0.1.4) | GHSA-v36f-rjg3-3v46 (critical) and seven high |

**Counts, before and after** (`npm audit --omit=dev`):

| Where | Before (critical / high / moderate) | After |
| --- | --- | --- |
| `.` (the web app) | 1 / 5 / 1 | 1 / 5 / 1 (unchanged, on purpose) |
| `functions/` | 2 / 4 / 14 | **0 / 0** / 14 |
| `functions-path-admin/` | 2 / 3 / 11 | **0 / 0** / 11 |

**Note, 2026-12-11: a test this change broke, and how it was settled.** From 1.14.6, `@grpc/grpc-js` computes a database call's deadline against `Date.now`. `tests/integration/liveChallengeServerSweep.test.mjs` moved `Date.now` a minute ahead around a real callable, so its database write failed at once with `DEADLINE_EXCEEDED`, and 7 of the 642 tests in `npm run test:challenge-finish` failed. This lane's gates did not run that suite at the time. With the file run against each version on the same code: 1.14.4 and 1.14.5 pass 31 of 31; 1.14.6 and 1.14.7 fail 7. Nothing moves the clock in production, so no user was affected. **Decided by the lead:** 1.14.7 stays, and the test was fixed instead (the export lane, `8925bf727`: it no longer fakes `Date.now` across a real write, and `tests/platform/integrationClockFakes.test.mjs` refuses a new fake).

The nightly check's record (`scripts/dependency-advisories-baseline.json`) is lowered to these numbers, so a new high or critical advisory in either server codebase now fails the night. **What remains:** the web app's six, all in code a browser never receives, cleared only by the major `firebase` 13 upgrade (below); and moderate advisories, which the nightly check does not judge. The fixes reach production only through the normal merge and release.

## The conclusions first

- **Nothing the browser downloads contains any of the flagged code.** All six of the web app's flagged packages are parts of Firebase's code for running *in Node*, or of a feature MathMaster does not use. The build leaves them out, and one of them is replaced on purpose (shown below).
- **In the Cloud Functions, two flagged packages run in production for certain or probably:** Google's gRPC library (`@grpc/grpc-js`), which every Firestore read and write goes through, and the web request layer (`body-parser`, `proxy-addr`, under `express`), which probably handles every request. The other three are inside parts of `firebase-admin` that MathMaster never calls.
- **Every fix on the server side is a patch or minor release inside a range the parent package already accepts.** Moving to it changes the lock file only: no `package.json` changes, and no change to how our code calls anything.
- **The web app's flagged packages can only be cleared by a major upgrade of the `firebase` browser library** (12.17.1 to 13.5.0). That is a breaking change, and it would fix code that never reaches a browser. It should not be done for the questionnaire.

---

## Each critical and high advisory

How "runs in production" was decided, for each:

- **Browser:** the production build (`npm run build`) was searched for the package's own names and strings (`websocket-driver`, `faye-websocket`, `Sec-WebSocket`, `grpc-js`, `@grpc`, `re2js`). A package with no trace in `dist/assets` does not reach a browser.
- **Cloud Functions:** whether the package is loaded when the code runs. Either the library loads it at start-up, or only inside a function that our code calls. Checked by reading where the library `require`s it and searching our code (`functions/*.js`, `functions/lib`, `functions/shared`) for the calls that reach it.

### The web app (repository root)

| Package (installed) | Severity | How it comes in | Runs in production? | Fixed in | Kind of change |
| --- | --- | --- | --- | --- | --- |
| `websocket-driver` 0.7.5 | critical | `firebase` > `@firebase/database` > `faye-websocket` > `websocket-driver` | **No.** It is part of Firebase's Realtime Database client *for Node*. MathMaster uses no Realtime Database (no `firebase/database` or `getDatabase` anywhere in `src`), a browser build uses the browser's own WebSocket, and nothing of it is in `dist/assets`. | 0.8.3 | Lock file only (`faye-websocket` accepts `>=0.5.1`). 0.7 to 0.8 is a minor version below 1.0, which npm treats as breaking. |
| `@grpc/grpc-js` 1.9.16 | high | `firebase` > `@firebase/firestore` > `@grpc/grpc-js` | **No.** Firestore's *Node* build talks gRPC; its browser build talks HTTP (WebChannel). No trace in `dist/assets`. | 1.13.6 | Not reachable inside `@firebase/firestore`'s `~1.9.0`: only by `firebase` 13.5.0, a **major** upgrade. |
| `@firebase/firestore` 4.17.0 | high | `firebase` > `@firebase/firestore` | Flagged only because it depends on `@grpc/grpc-js` above, which the browser build does not include. | with `firebase` 13.5.0 | **Major** (breaking). |
| `@firebase/firestore-compat` 0.4.12 | high | `firebase` > `@firebase/firestore-compat` | Flagged only through `@firebase/firestore`, as above. | with `firebase` 13.5.0 | **Major**. |
| `firebase` 12.17.1 | high | a direct dependency | Flagged only through the two above. | 13.5.0 | **Major**. |
| `re2js` 2.8.6 | high | `firebase` > `@firebase/firestore` > `re2js` | **No.** Firestore needs it only for the regular-expression part of Firestore Pipelines, which MathMaster does not use. `vite.config.js` replaces it with a stub that throws (`src/platform/runtime/re2jsNotBundled.js`, held by `tests/platform/firstLoadRe2jsAlias.test.mjs`). The build carries only that stub's message. | 2.8.7 | Lock file only (`@firebase/firestore` accepts `^2.8.3`); patch. Changes nothing a browser receives. |

### The Cloud Functions (`functions/`) and the Path administration functions (`functions-path-admin/`)

The two codebases have the same flagged packages at the same versions, with two differences. `functions-path-admin/` already has `@fastify/busboy` 3.2.2 (not flagged), and it has `body-parser` 1.20.8 rather than 1.20.6 (still flagged).

| Package (installed) | Severity | How it comes in | Runs in production? | Fixed in | Kind of change |
| --- | --- | --- | --- | --- | --- |
| `proxy-addr` 2.0.7 | critical | `firebase-functions` > `express` > `proxy-addr` | **Probably loaded, not exposed.** In production a request reaches our functions through Google's request layer, which is installed when the functions deploy, not from our lock file, so whether it uses this copy of `express` cannot be proved from the repository. Treat it as loaded. The flaw (an IPv4-mapped IPv6 address passing as a trusted proxy) matters only where an app sets `trust proxy` to a list of networks. Nothing in our code or in `firebase-functions` sets it. | 2.0.8 | Lock file only (`express` 4.22.2 accepts `~2.0.7`); patch. |
| `body-parser` 1.20.6 (1.20.8 in path-admin) | high | `firebase-functions` > `express` > `body-parser` | **Probably loaded**, as above. Denial of service: a compressed request body with bytes after its end. A function instance could be tied up by a crafted request, but no data is exposed. | 1.20.9 | Lock file only (`express` accepts `~1.20.5`); patch. |
| `@grpc/grpc-js` 1.14.4 | high | `firebase-admin` > `@google-cloud/firestore` > `google-gax` > `@grpc/grpc-js` | **Yes.** Every Firestore read and write from a function goes through it. The flaw is in `getAuthContext` on a gRPC *server* that checks client certificates. Our functions are only gRPC *clients* (of Firestore), so the flawed path is not used. | 1.14.5 | Lock file only (`google-gax` accepts `^1.10.9`); patch. |
| `node-forge` 1.4.0 | high | `firebase-admin` > `node-forge` | **No.** `firebase-admin` loads it only to read a service-account private key from a key file (`credential-internal.js`, inside the key-file credential). Our functions run with the platform's own credentials: nothing in `functions/` builds a credential from a key file. | 1.4.4 | Lock file only (`firebase-admin` accepts `^1.3.1`); patch. |
| `@fastify/busboy` 3.2.0 (`functions/` only) | high | `firebase-admin` > `@fastify/busboy` | **No.** `firebase-admin` loads it only to read a multipart *batch* reply (`utils/api-request.js`), which it asks for only for batched messaging. MathMaster sends no Firebase messages (no `getMessaging`, `sendEach` or `sendAll`). | 3.2.2 | Lock file only (`firebase-admin` accepts `^3.0.0`); patch. Already 3.2.2 in `functions-path-admin/`. |
| `websocket-driver` 0.7.5 | critical | `firebase-admin` > `@firebase/database-compat` > `@firebase/database` > `faye-websocket` > `websocket-driver` | **No.** It is loaded only if a function opens the Realtime Database (`admin.database()` / `getDatabase`), and none does. Most of its flaws are also on the *server* side of a WebSocket, and Firebase's client is the client side. | 0.8.3 | Lock file only (`faye-websocket` accepts `>=0.5.1`); 0.7 to 0.8 is a minor version below 1.0, which npm treats as breaking. |

---

## For the owner, in plain words

**Should anything be fixed before a security questionnaire is answered?** Yes, three small things, all on the server side. None of them changes our own code; each changes only the list of exact package versions the server is built from. In this order:

1. **Google's gRPC library** (`@grpc/grpc-js` 1.14.4 to 1.14.5, in both server codebases). It runs on every database read and write, so it comes first. The flaw itself does not apply to how MathMaster uses it, but "it runs and it is flagged" is the line a reviewer reads. *Test with:* the whole platform suite, the database-rules tests against the emulator, and the emulator journeys that sign in and save work (`student-pass3-emulator-journeys`, `student-teacher-journeys`). Then confirm one live read and write after the release.
2. **The web request layer** (`body-parser` 1.20.9 and `proxy-addr` 2.0.8, in both server codebases). It probably handles every request. *Test with:* the same suites, plus the three web addresses the functions answer directly: the Google sign-in return (`oauthCallback`) and the two Classroom launch links (`resolveLaunchToken`, `resolveClassroomSectionLaunchToken`). Then `node scripts/functions-manifest.mjs --compare origin/main` to show every function's definition is unchanged.
3. **The three that never run** (`node-forge` 1.4.4, `@fastify/busboy` 3.2.2, `websocket-driver` 0.8.3, server side). This is housekeeping, so the count reads zero. *Test with:* the same suites. `websocket-driver` moves from 0.7 to 0.8, so do it on its own, after 1 and 2.

**What should not be done for the questionnaire:** the `firebase` 13 upgrade of the web app. It is a breaking upgrade of the library every screen uses to read and save. It would fix code that the browser never receives, and it would need a full release with every browser suite. It belongs in its own planned change. Meanwhile the questionnaire answer is that the flagged web-app code is not in what a browser downloads, and this document is the evidence.

**What to say on the questionnaire today:** "Production dependencies of the web app and the server are audited every night against the public advisory database. A new high or critical advisory opens an issue for the team. Each advisory is reviewed for whether its code runs in production. Fixes within the current versions are applied in the next release; major upgrades are planned separately." (The questionnaire's own wording is the privacy lane's.)

**Who decides:** making any of these upgrades, and when to release them, is the owner's decision; each one is its own small change with the tests above. A release follows AGENTS.md ("Deploy").
