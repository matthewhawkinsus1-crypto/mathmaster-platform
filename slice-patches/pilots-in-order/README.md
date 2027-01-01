# The nine pilot patches, in the order they are placed

**Nothing here is merged, released or turned on before the owner's yes by number.** The same nine patches as in their own folders, stacked on main `39c9edb0c258` (pull request 1041), cut again on 31 December. **Monday's release changes main, so they are cut once more after it,** and the trees and sums below then change. Each goes on the one before it with nothing to settle. They make two releases, because the pilot report is released on its own (the owner's decision 67).

## Release 1: what is recorded about use

| Patch | From | Tree after it | sha256 |
|---|---|---|---|
| `0001-Minutes-on-My-Math-Path-are-recorded-for-the-pilots.patch` | `pilot-1-path-minutes` | `9d7799e41f3e31134c189a8b820d5499a101a40a` | `68222686512a2aaff44a6ffc25c20232d6c572ebb35e0bd1a9e907d4ecebad7b` |
| `0002-Which-days-a-student-opened-MathMaster-behind-its-ow.patch` | `pilot-4-days-opened` | `6f5f2f2f380b7929e62a4db446cf229cb9927d29` | `070a8cbc4701166d44a0ba5e79d4c8478f2ce2355bea34870076c15df279f0b4` |
| `0003-A-terminal-tool-for-the-switches-that-keep-every-ans.patch` | `pilot-6-answer-switch-tool` | `b6e1a04a4f2316528ec119b323941ad685c3d5e4` | `fb247a9a744a7ebe1079be83565c95f04645750b9c8f15bc55afa37fae536dff` |

- **It goes out as** `functions,path-admin,hosting`, in that order. No rule, index, new function or schedule.
- **What changes for a student or teacher on the day:** nothing to see. Minutes on My Math Path are recorded from the release on.
- **Off until turned on, each by its own yes:** the days opened (`studentUseDays`; counsel's answer on telling families comes first), and the two switches that keep every answer. The third patch is the command that turns on those two; it is no part of the release itself, but works only from a commit that is live.
- **How the days opened are turned on:** by the function `setStudentDataCaptureSwitch`, or by the same command, which knows the third switch in this order.

## Release 2: the pilot report, alone

| Patch | From | Tree after it | sha256 |
|---|---|---|---|
| `0004-The-pilot-results-report-a-pilot-s-record-its-weeks-.patch` | `pilot-2-report-functions` | `9bda3b6e3c4becdd71d91070f5f3655ed72760c3` | `d58aead9e610f8b5a75a1dcd78bcab2654ff5a3dac083659b872029c5655d86c` |
| `0005-The-pilots-start-check-and-end-check.patch` | `pilot-3-start-end-checks` | `b3235398f163c8ce1372e5ba8243710b524548e2` | `5833d244cec90b11af94263d442418779a209182103a04861f9ec0b636be5e69` |
| `0006-The-pilot-report-s-growth-between-the-start-check-an.patch` | `pilot-5-growth` | `194e1609bee2400921262720a4c79b12ed76a042` | `5df31b0c3d3020ef096c7598c6f4be2acf549b46f6f8459111f5b0674e677af7` |
| `0007-The-Monday-command-store-a-pilot-s-ended-weeks-from-.patch` | `pilot-7-monday-command` | `40c92f57108372fae84d3b86737158f497e15d51` | `7f15024015c5b019460a08c42d18a6c56e7bb7290c4e854ab2e8020eee6b22ae` |
| `0008-Start-a-pilot-from-the-terminal.patch` | `pilot-8-start-a-pilot` | `02ac7e3221e2ab39e46524bbda42dd133419c62b` | `aecad1793bb46b8bf63b2363c609d0b2e5f46c0fded8da29ef2491127ebc3a15` |
| `0009-Only-a-class-in-a-started-pilot-can-have-a-start-che.patch` | `pilot-10-pilot-classes-only` | `06f0ad0286621fd66510d0147692ce192e7b6c39` | `b359c65d50913d7b04d0356b20d098a982a3eb4b310c749b7fd2ed4b2b1314c0` |

- **It goes out as** `functions,path-admin,hosting`, in that order. Three new functions: `createPilot`, `storePilotWeeks`, `getPilotReport`. No rule, index or schedule.
- **What changes on the day:** nothing. Everything is behind `pilotReport`, off for every district.
- **Not in these nine:** turning `pilotReport` on. That is `slice-patches/pilot-9-turn-on`, with its own yes and a release of its own, after this one.
- The seventh and eighth patches are commands. They refuse while `pilotReport` is off.

## What was compared

- Audit seven has taken the finished tree on main `4c57c407a3e5`. It has since taken the first eight on this main as well. It has taken the ninth too, the owner's Q892, and the finished tree of both releases.
- Each release was merged onto main as a trial, in a local copy: no conflict, the same trees as above, the switch ledger clean on each merge, the data map up to date.
- **The cut of 31 December changes the same lines as the cut before it**, in every one of the nine; only what stands around them moved.
- **If main moves:** cut the stack again, and take what `node scripts/generate-district-data-map.mjs` writes.

## Checks on the whole stack

- First load, compressed, sign-in / student Home / teacher Home: release 1 adds 0 / 11 / 11 bytes, release 2 takes 1 off the sign-in page and adds 1,158 / 1,222 more on the two Homes (both together: −1 / 1,169 / 1,233). Each is within what the owner allowed: 12 (Q833), 1,159 / 1,223 (Q887), and one byte more on the student Home (Q894).
- On the stack audit seven read: 1,223 near tests; the pilot report 53 of 53; export and purge 6 of 6; student deletion 83 of 83; account isolation 5 of 5; the live switches 22 of 22; Test Cycle, day record and answer history 162 of 162; database rules 592 of 592.
- With the ninth patch: every Test Cycle emulator test 311 of 311. The pilot report 53 of 53, with it turned on. 
- **The full suites, on each release's own tree, 1 January. None failed:**

  | | Release 1 (`b6e1a04a4f23`) | Release 2 (`06f0ad028662`) |
  |---|---|---|
  | Platform tests | 25,088 passed, 2 skipped | 25,177 passed, 2 skipped |
  | Tool tests | 2,165 passed | 2,165 passed |
  | Database rules | 258 checks and 590 tests | 258 checks and 592 tests |

- **Release 2 is never checked or placed without its ninth patch.** An earlier full run found one test of the student's Test Cycle card that the start check patch should have changed with it. That change is in the ninth, so the first eight alone fail on that one test.

The owner's two release pages, not filled in yet: `slice-patches/PILOT-RELEASE-1-PROMPT.md` and `slice-patches/PILOT-RELEASE-2-PROMPT.md`.
