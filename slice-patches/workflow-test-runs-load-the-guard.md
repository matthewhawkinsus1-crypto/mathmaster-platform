# The five workflow steps that run tests themselves load the guard

Patch: `slice-patches/workflow-test-runs-load-the-guard.patch`
sha256: `f76a1eca2877d25efa0bbb353a98b24f380b610347fb5915b4b16a267a712389`
Base: main `60a4f37aa6169f4d318b66ae6d9a402c39324525` **with
`tests-refuse-outside-connections.patch` applied** (tree `4f4d4a75753f8831925156bf22697880c829f464`).
Tree after both: `68c098daaf88db849f9f1ad6a17cb4b357382a1a`

**A workflow change: it needs the owner's yes (Q414) and reaches main only as a
pull request the integrator opens.** It must land with or after the guard: the
flag names a file the guard patch adds. On main alone the patch applies but
every one of the five steps would fail to start.

## The change

Five steps call `node --test` themselves and so go round the suite's runner,
which is what loads the guard. Each gets one flag, straight after `--test`:

```
node --test --import=./tests/platform/helpers/outsideConnectionsGuard.mjs …
```

| workflow | step |
| --- | --- |
| `full-platform-suite.yml` | `tests/tools/*.test.mjs` |
| `algebra1-fidelity-v2-certification.yml` | nine certification test files |
| `path-tool-browser-contract.yml` | three contract test files |
| `work-view-browser-matrix.yml` | four work-view test files |
| `student-teacher-journeys.yml` (accommodation-review) | `retroactiveAccommodationEmulator.test.mjs`, under the Firestore emulator |

No file list, time limit or `if:` changes. No step runs fewer tests.

## What the guard caught on its first step

With the flag on, the emulator step failed: the test tried an outside
connection. It is the Admin SDK. Finding no Google credentials, it asks the
cloud metadata address, 169.254.169.254, who it is. On a GitHub runner that
address is the host's own metadata service. The test never needed the answer:
it talks to the emulator. It is not the live project and nothing of ours is
sent, but it is a connection off the machine on every run of that job today.

The whole-suite measurement did not see it because that test is skipped
without the emulator.

The patch therefore also adds one line to that test file, tests only:
`process.env.METADATA_SERVER_DETECTION ||= 'none';`, the SDK's own switch for
not asking. With it the step passes under the guard (2 of 2). Without it and
with the flag, it is red.

## Checks

- Each of the five steps' commands run here with the flag: tools 2,031 of
  2,031; certification 58 of 58; contract 45 of 45; work view 45 of 45; the
  emulator test under a real Firestore emulator 2 of 2 (red before the one-line
  fix, naming the attempt).
- `tests/platform/workflowTestRunsAreGuarded.test.mjs`: 5 of 5. It finds every
  `node --test` in every workflow's commands, so a sixth step added without the
  flag turns it red. It also holds the flag to the same path the runner uses.
- The 53 platform test files that read workflows or name `node --test`, run
  with the guard on: 561 of 561. `npm run lint`: 0.
- Planted faults, one at a time: 11 of 11 red: the flag off each of three
  steps, the flag after the files, a misspelt guard path, a test file dropped
  from a step, a step that runs no tests, the flag only in a comment, a new
  unguarded step, the metadata line removed, the runner and the workflows naming
  different files.
- Not checked: the five steps on a real runner.

## Still not guarded after this

- Three `package.json` scripts that workflows call and that run `node --test`
  themselves: `test:rules` (Firestore rules, under the emulator),
  `test:live-challenge` and `test:path-release`. They are neither workflow
  files nor tests, so they are not in this patch. `test:rules` runs Admin and
  rules-testing code under the emulator and may ask the metadata address in the
  same way; I have not run it under the guard.
- The integration suites under `tests/integration` run with `node` directly,
  not `node --test`; the guard's per-test failure does not apply to them as built.
- Here, where everything leaves through a proxy on 127.0.0.1, the guard names
  the proxy and not the address behind it. On a runner there is no proxy and it
  names the address. I found the address from the SDK's own warning.
