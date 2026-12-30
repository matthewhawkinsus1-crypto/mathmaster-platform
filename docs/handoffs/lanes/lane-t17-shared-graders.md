# Track 17: status

The server keeps a device's verdict: detail with the owner.

Base: `ad2e1ba374aa7a25847181ff51889fd07c052b81`, the tip of `claude/lane-after-release-set`. This branch holds patches and this page only.

## Questions in our lesson files, by kind

70 lesson files, 1,875 questions: 0 of the kinds below. The counts are from the old sample files.

| Kind | Count |
| --- | --- |
| `variants` | 12 |
| `parentFunctionGraph` | 9 |
| `stepLinearEquation` | 4 |
| `functionTable` | 3 |
| `linearSystem` | 2 |
| `lineFeatures` | 1 |
| `template`, `orderedPair`, `literalLinear`, `lineGraph`, `graphFeatureAnalysis` | 0 |
| `fraction`, `numberLine` | 0 |
| automatic difficulty | 0 |

## Patches (`slice-patches/lane-t17-shared-graders/`)

| Patch | sha256 | Tree before | Tree after | Audit |
| --- | --- | --- | --- | --- |
| 01 | `0fc0f446de787cfe01cca33adcee18c17b33d2af61ba177d715238ac5791f239` | the base's | `c2ef50033a28` | waiting |
| 02 | `91bae3b5462812380f4ee06125529623911397b1316e594105fd98f41679eb74` | `c2ef50033a28` | `d6c31182bb92` | waiting |
| 02w (WORKFLOW) | `23e88574bb5c7d638595c16c33471faa51c41bc790977b18ea49c0ec57f6c532` | `d6c31182bb92` | `9457fe290996` | waiting |

**Run on the end tree of 02.** Each number is one run.

- 01's own tests: 7 and 3 pass. They compare 7,200 made-up students and versions with the screen, and 3,712 typed answers on both sides: no difference.
- 01 broken by hand: 16 breaks tried on the first test file, 14 red. The two that lived were in one check; it was rewritten, and 2 of 2 breaks of the new check are red. 3 of 3 red on the second file.
- 02's emulator suite: 3 pass. 8 of 8 breaks red.
- The built site is the base's, byte for byte (the build's stamp held still). First load 138,273 / 663,035 / 789,202, change 0 / 0 / 0.
- Switch ledger from the base in one step: exit 0.
- CI's planner names no browser job for these files.

**Running now, not finished:** the whole unit suite, `tests/tools` and lint.

**Not run:** CI's other plain checks (release and audit scripts), the other emulator suites, any browser job.

## Waiting

- The integrator's word, by file, before any existing file of the server's marking is edited.
- The owner: SV1 and SV2, on the lanes lead's board.
