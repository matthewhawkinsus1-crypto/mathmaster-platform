# Row 641 and grades 6 to 8, as one series

**This replaces the older single patches of the same names in `slice-patches/`.** Not on `main`. Nothing is merged, deployed or published.

**Base, in this order:**

1. `6a770f227557`, the head of `claude/pr-approved-set-25-december` (pull request #1013).
2. The blank-submit lane's nine patches, `slice-patches/place-7-series/` on `claude/lane-blank-submit` at `9d6fac20b`, applied its way. That gives tree `10dee7526baead14deaa9c0df6ac6bddb70bf350`.

Then `git am` these eight, in number order. Each gives the tree beside it.

| | Patch | sha256 | End tree | Owner's yes |
|---|---|---|---|---|
| 1 | `1-ROW-641-NOT-STARTED-ONE-LINE.patch` | `df424238a67d2ad67ae20f9da61b14b488e36d062e8498059e2869c2604e55ab` | `b97bf9374be0487fd2f1f0fd97ee8bee88fd922b` | Q504 for the change; Q548 for its bytes and merge (yes) |
| 2 | `2-FIRST-BATCH.patch` | `7c856c2957ce6f7db2385ef6f4dae733bf995872a80640ae4bed107830eeb7be` | `bf77bdb16ab3acdeb31bbf272bda8b0253da6ee0` | Q29; Q549 for the merge (yes) |
| 3 | `3-DATA-DISPLAYS.patch` | `1564f7a1869965d3c8ecbc6f94109989fb3f2808f87c14876f054fba57d41e1e` | `92a9f7d3eccd166601b2a68c7e95a1ce45bcff93` | Off or a draft; Q549 for the merge (yes) |
| 4 | `4-PLACE-A-POINT.patch` | `3650000335491dc6b39ae3cf1e92c28d248f8171c7254ee6f89cb079d2860d3a` | `4a6445718d11e1bf433551852624a9b39f62de48` | Off or a draft; Q549 for the merge (yes) |
| 5 | `5-CIRCLE-GRAPHS.patch` | `b8f66ef5093ed34936fe5a570010d63c33e6489c385b21932a56e1df9baeb716` | `d9e2141028b9de8e95fb3d693179342940e934b3` | Off or a draft; Q549 for the merge (yes) |
| 6 | `6-DRAWN-PICTURES.patch` | `fe3b1cebb47729dd517154a00a8e0021e9fd4758f863bd499163f4c44c0661fd` | `58bba71cd099861ac02c3bd40db6d674b63e29c7` | Off or a draft; Q549 for the merge (yes) |
| 7 | `7-PICTURES.patch` | `dfaee3bb85d8bcd05644db940a37b36b0d4a9e0ed9851658cb44bacf6296aefe` | `72f3a92db09f066f6952ee795a7d8f08f855b2be` | Off or a draft; Q549 for the merge (yes) |
| 8 | `8-MONEY.patch` | `78014715879852e8e80394027f8dcd4afc4b586e21f992993e7418905f7e615c` | `b6e4326dda71feb7ca1c70f881739f308051eadb` | Q363; every question inactive until a person checks the facts; Q549 for the merge (yes) |

**Row 641 alone** also goes on `6a770f227557` without the blank-submit nine: tree `b336160807532f6d2f673b8aaa80815d86137081`, ledger 0.

## The switch ledger

- Measured from the tree the nine end on: 0 after every patch.
- **The nine and these eight in one pull request:** also apply `9-ONLY-IF-ONE-PULL-REQUEST-WITH-BLANK-SUBMIT.patch` (sha256 `1680d9db8d8279c2fd83dfea62eecb2231bc49ff29cf49a19bff4e67853722bd`, end tree `74814df5e6f28b25d7bf5aa27c86082aa542b172`). It changes one ledger record and no code. Then the ledger from `6a770f227557` is 0. Without it, it exits 1.
- **As a pull request after the nine is merged:** leave patch 9 out.
- #1013 must be on `main` first. Measured in one step from a `main` without it, the ledger exits 1, because #1013 and patch 2 both raise question versions and rebuild the release identity.

## What differs from the cuts the audits took

Product and test lines are the same, except for the join with blank submit in patch 4, which is switched off:

- `intervalNumberLine.mjs` takes `bindToolGrader` from `toolGraderBinding.mjs`, and keeps its two place-a-point imports.
- `PlacePointLine.jsx` closes with `<SubmitText>Check</SubmitText>` in place of `useSubmitLabel`. This is its own commit.
- The Path release identity and the switch-ledger records were built again by their scripts. The release id is `course-path-v2-5a30980628e79df9`.

Each piece is described in its own delivery note, one folder up.

## Checks on the end tree

Tree `b6e4326dda71`. Covers every platform and emulator test file that #1013, blank submit or this series changes.

- **Platform:** 8,157 tests in 809 files. 8,151 passed at first. The other 6, in `anthropicProvider` and `lessonDraftFunction`, failed because this container lacked `@anthropic-ai/sdk`, a package #1013 adds. With the lockfile's packages installed, both files pass, 30 of 30.
- **Emulator:** 17 commands, 1,727 tests pass, 0 fail.
- **`polish-screens`:** 57 of 57, three at a time.
- **Lint, build and the first-load budget** pass.
- **First load, gzip, over the tree the nine end on:** sign-in 0, student Home +6 bytes, teacher Home +591. All of it is row 641; the seven add 0. The owner's yes (Q548) was for +10 and +593.
- **Audits:** ten read the joins and takes patches 2 to 8 of this series. Eight takes the seven on the cut before it. Eleven takes row 641 on the cut before it; its lines are the same here.
- **Not run:** the full platform suite, and the screens by eye.

**Already in the second joined set:** `claude/pr-second-set-25-december` at `92c7fee40ce2`. Its ledger from `6a770f227557` is 0, so patch 9 is not needed there.
