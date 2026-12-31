# The nine pilot patches, in the order they are placed

**Nothing here is merged, released or turned on before the owner's yes by number.** The same nine patches as in their own folders, stacked on main `666581f983f9` (pull request 1039). Each goes on the one before it with nothing to settle. They make two releases, because the pilot report is released on its own (the owner's decision 67).

## Release 1: what is recorded about use

| Patch | From | Tree after it | sha256 |
|---|---|---|---|
| `0001-Minutes-on-My-Math-Path-are-recorded-for-the-pilots.patch` | `pilot-1-path-minutes` | `695d6f784e3f8055a6cdb304793763e0df475393` | `e8ddea74a24132a6567b15a742c4cbfd6917a2aaf5e19309243d9aa11d014aac` |
| `0002-Which-days-a-student-opened-MathMaster-behind-its-ow.patch` | `pilot-4-days-opened` | `2dd4eea8aafc8e6efd94eb7299993efdaf783b0d` | `72160905d54f3cd8787a00ba2aaa7cfb6840f9b353a4a721d8d6575a99e23cff` |
| `0003-A-terminal-tool-for-the-switches-that-keep-every-ans.patch` | `pilot-6-answer-switch-tool` | `52f3cc6aabfe8865831d1446fe6d6f0c31b43579` | `172605f2d0d91319a9980ae36111ed02399b39ed42021d25e717a641ba12ad28` |

- **It goes out as** `functions,path-admin,hosting`, in that order. No rule, index, new function or schedule.
- **What changes for a student or teacher on the day:** nothing to see. Minutes on My Math Path are recorded from the release on.
- **Off until turned on, each by its own yes:** the days opened (`studentUseDays`; counsel's answer on telling families comes first), and the two switches that keep every answer. The third patch is the command that turns on those two; it is no part of the release itself, but works only from a commit that is live.
- **How the days opened are turned on:** by the function `setStudentDataCaptureSwitch`, or by the same command, which knows the third switch in this order.

## Release 2: the pilot report, alone

| Patch | From | Tree after it | sha256 |
|---|---|---|---|
| `0004-The-pilot-results-report-a-pilot-s-record-its-weeks-.patch` | `pilot-2-report-functions` | `bfb02d79fe5f8d2aae0324a85e3217f13bc91a0e` | `20411a43ddcc4576312baef3e48180dbcd3ec1e4bce7a8915a8a14fb5d6b72a8` |
| `0005-The-pilots-start-check-and-end-check.patch` | `pilot-3-start-end-checks` | `6a2ab159076edd6e2fd3b364bc7b8288876dff18` | `f5c208a823ce8c309d3957dc3a9e31f931f9488384a2e8e35e5e3ee8e438a498` |
| `0006-The-pilot-report-s-growth-between-the-start-check-an.patch` | `pilot-5-growth` | `16a32328b11db22b039fdf7df2b80a18a80ac39a` | `51d8f8615e7b5526b9b4dd082642cd8b5f41698f918ebc35474d76e9096c2c1f` |
| `0007-The-Monday-command-store-a-pilot-s-ended-weeks-from-.patch` | `pilot-7-monday-command` | `215bc35f61a85196f34a31f9f960e9c9766a8022` | `6dd0d467ff04dbf8eb477368ee5b0154f194e5b314e7be62319b00bf60c40a70` |
| `0008-Start-a-pilot-from-the-terminal.patch` | `pilot-8-start-a-pilot` | `c12a184ed502316a4ba958ed058c97e620af2bb5` | `4cba1a949b02a1c60a81f23988b23e961b9cf833af83dab04eb5ee0ee11f22c2` |
| `0009-Only-a-class-in-a-started-pilot-can-have-a-start-che.patch` | `pilot-10-pilot-classes-only` | `99a54e97913bf0813efb1094b482894c6ecdd25a` | `5fcd1470bb83ab9b6762c9db793102bbb306d539e9aa2b6bd1af4329406c774e` |

- **It goes out as** `functions,path-admin,hosting`, in that order. Three new functions: `createPilot`, `storePilotWeeks`, `getPilotReport`. No rule, index or schedule.
- **What changes on the day:** nothing. Everything is behind `pilotReport`, off for every district.
- **Not in these nine:** turning `pilotReport` on. That is `slice-patches/pilot-9-turn-on`, with its own yes and a release of its own, after this one.
- The seventh and eighth patches are commands. They refuse while `pilotReport` is off.

## What was compared

- Audit seven has taken the finished tree on main `4c57c407a3e5`. It has since taken the first eight on this main as well. It has taken the ninth too, the owner's Q892, and the finished tree of both releases.
- Each release was merged onto main as a trial, in a local copy: no conflict, the same trees as above, the switch ledger clean on each merge, the data map up to date.
- **If main moves:** cut the stack again, and take what `node scripts/generate-district-data-map.mjs` writes.

## Checks on the whole stack

- First load, compressed, sign-in / student Home / teacher Home: release 1 adds 0 / 12 / 12 bytes, release 2 adds 0 / 1,160 / 1,223 more. The owner allowed 12 (Q833), 1,159 / 1,223 (Q887), and the one byte more on the student Home (Q894).
- On the stack audit seven read: 1,223 near tests; the pilot report 53 of 53; export and purge 6 of 6; student deletion 83 of 83; account isolation 5 of 5; the live switches 22 of 22; Test Cycle, day record and answer history 162 of 162; database rules 592 of 592.
- With the ninth patch: every Test Cycle emulator test 311 of 311. The pilot report 53 of 53, with it turned on. 
- **The full suites, on each release's own tree, 31 December. None failed:**

  | | Release 1 (`52f3cc6aabfe`) | Release 2 (`99a54e97913b`) |
  |---|---|---|
  | Platform tests | 25,073 passed, 2 skipped | 25,162 passed, 2 skipped |
  | Tool tests | 2,165 passed | 2,165 passed |
  | Database rules | 258 checks and 590 tests | 258 checks and 592 tests |

- **Release 2 is never checked or placed without its ninth patch.** An earlier full run found one test of the student's Test Cycle card that the start check patch should have changed with it. That change is in the ninth, so the first eight alone fail on that one test.

The owner's two release pages, not filled in yet: `slice-patches/PILOT-RELEASE-1-PROMPT.md` and `slice-patches/PILOT-RELEASE-2-PROMPT.md`.
