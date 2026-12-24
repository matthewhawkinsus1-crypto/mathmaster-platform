# No platform test reaches outside this machine

Patch: `slice-patches/tests-refuse-outside-connections.patch`
sha256: `0846f27ed8f089cf4a389b3f8c41636e94d2bdb5da7c5dacb7fb51c0d4b0923e`
Base: main `60a4f37aa6169f4d318b66ae6d9a402c39324525`
Tree after: `4f4d4a75753f8831925156bf22697880c829f464`
No product code and no workflow file. Test helpers, one new test, and seven
lines in the suite's runner script, `scripts/explain-test-failures.mjs`.

## The fault

A platform test that mounts a real screen loads `src/firebase.js`, which names
the live project. If the screen reads and the test has not answered the read, the
test asks the live project, and it passes: the Firebase SDK takes a failed or
refused connection for being offline. The teacher view lane found one such test
(an unauthenticated read of a made-up id; fixed there, never on main).

## Measured first

The whole platform suite on main 498674247c56 with every outside connection
refused and recorded, the container's proxy switched off and its port counted as
outside: 22,549 tests, 0 connections, 0 name lookups. No test on main reaches
out today. The recorder was shown to work on fetch, http and a Firestore client
read. So this guard is for the next one.

## The guard

`tests/platform/helpers/outsideConnectionsGuard.mjs`. Loaded into a process, it

- refuses every TCP connection that is not to this machine
  (`net.Socket.prototype.connect`). fetch, http and https (what XMLHttpRequest
  comes down to in node), WebSocket, HTTP/2 and gRPC all open one;
- refuses every name lookup of an outside name (`dns.lookup`, callback and
  promise, also when imported by name). The Firestore SDK looks a name up and
  then connects by address, so this is where its host can be named, and nothing
  is asked of DNS;
- refuses direct DNS queries (`dns.resolve*`, resolver objects) and UDP;
- **fails the test that tried**, naming the host, through an `afterEach` on
  every test. An attempt made after its test ended is charged to the next test;
  one made after the last test fails the file. Swallowing the error changes nothing;
- passes itself on to the node processes a test starts, and fails the test that
  started them for what they try.

Allowed: localhost, 127.0.0.0/8, ::1, local pipes. The emulators run on localhost
and are allowed by that alone: an emulator variable naming another machine does
not open the way to it. A proxy named in the environment (HTTPS_PROXY and the
like) is outside even when it listens on 127.0.0.1, because everything sent to it
leaves. In these containers it does.

## How it is loaded

- `npm run test:platform` (which is what CI's Full Platform Test Suite runs):
  the runner passes `--import=./tests/platform/helpers/outsideConnectionsGuard.mjs`
  to `node --test`, so every test process has it.
- `appScreens.mjs`, `componentImport.mjs` and `appModuleLoader.mjs`, the helpers
  that load the app's own modules, import it first. A single file run with
  `node --test` is guarded whenever it uses one of them (206, 14 and 10 files).

## What it does not cover

- A test file run directly with `node --test` that uses none of those three
  helpers and is not started by the runner. Node 22 has no setting that loads a
  file into every `node --test` run. Five workflow steps run platform or tool
  tests this way (`node --test tests/tools/*.test.mjs` among them); guarding
  those means adding the `--import` to the workflows, which is a workflow change
  and not in this patch.
- A program that is not node (curl, a browser), and a child started with an
  environment that leaves NODE_OPTIONS out.
- The browser drivers under tests/browser: they run a real browser, which this
  cannot see.
- Found by audit four, 24 December (limits, not faults; no test on main does any of these):
  - a worker thread started from a file is guarded and charged to the test; one
    started with `{ eval: true }` is not guarded at all;
  - `dns.lookupService` is not refused;
  - a socket given its own lookup function for localhost can connect to any address;
  - a test marked `todo` that tries an outside host does not fail the run.

## Checks

- `tests/platform/outsideConnectionsGuard.test.mjs`: 39 of 39. Twenty-one ways
  out, each tried in a small test file run in its own `node --test` with the
  error swallowed: fetch by name and by address, http, https, the built-in
  WebSocket, the ws package, HTTP/2, a bare TCP socket, TLS, four kinds of name
  lookup, two kinds of DNS query, UDP, the Firestore client SDK on gRPC and on
  long polling, the Auth SDK, the Realtime Database SDK, the Admin SDK's
  Firestore. For each: the run fails, the test that tried is the one that fails,
  the quiet tests before and after it pass, and the output names the host. Every
  target is a `.invalid` name or a documentation address, so a broken guard
  would still reach no one.
- Also held: with no guard the same file passes (the fault); the helper's way of
  loading fails the test too; a local server by address and by name, a pipe and
  an empty emulator port are allowed; a proxy on 127.0.0.1 is refused under five
  spellings of the variable; an emulator variable naming another machine opens
  nothing; a late attempt; a child process's attempt; a process that is not a
  test gets no test runner started in it.
- Planted faults, one at a time: 28 of 30 red. The two green ones let one
  Firestore host through one layer each (the connection, the lookup); the other
  layer still refuses and names it, so nothing differs. Planting faults found one
  real gap, now closed and tested: code that wrote `import { lookup } from
  'node:dns'` held node's own function until the guard brought the built-in
  modules' named exports up to date.
- The whole platform suite with the guard loaded by the runner:
  on 498674247c56, 22,588 tests, 22,586 passed, 0 failed, 2 skipped;
  on 60a4f37aa616 (this base), 22,596 tests, 22,594 passed, 0 failed, 2 skipped.
  No "Outside connection" in either output. About 41 minutes here either way,
  with or without the guard.
- `npm run lint`: 0. The runner's own tests and the operator load guard's tests:
  62 of 62 with the guard's.
