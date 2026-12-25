# Row 641 and grades 6 to 8, as one series

**This replaces the older single patches of the same names in `slice-patches/`.** Not on `main`. Nothing is merged, deployed or published.

**Base, in this order:**

1. `6a770f227557`, the head of `claude/pr-approved-set-25-december` (pull request #1013).
2. The blank-submit lane's nine patches, `slice-patches/place-7-series/` on `claude/lane-blank-submit` at `9d6fac20b`, applied its way. That gives tree `10dee7526baead14deaa9c0df6ac6bddb70bf350`.

Then `git am` these eight, in number order. Each gives the tree beside it.

| | Patch | sha256 | End tree | Owner's yes |
|---|---|---|---|---|
| 1 | `1-ROW-641-NOT-STARTED-ONE-LINE.patch` | `df424238a67d2ad67ae20f9da61b14b488e36d062e8498059e2869c2604e55ab` | `b97bf9374be0487fd2f1f0fd97ee8bee88fd922b` | Q504 for the change; Q548 asked for its bytes and merge |
| 2 | `2-FIRST-BATCH.patch` | `7c856c2957ce6f7db2385ef6f4dae733bf995872a80640ae4bed107830eeb7be` | `bf77bdb16ab3acdeb31bbf272bda8b0253da6ee0` | Q29; Q549 asked for the merge |
| 3 | `3-DATA-DISPLAYS.patch` | `1564f7a1869965d3c8ecbc6f94109989fb3f2808f87c14876f054fba57d41e1e` | `92a9f7d3eccd166601b2a68c7e95a1ce45bcff93` | Off or a draft; Q549 asked for the merge |
| 4 | `4-PLACE-A-POINT.patch` | `3650000335491dc6b39ae3cf1e92c28d248f8171c7254ee6f89cb079d2860d3a` | `4a6445718d11e1bf433551852624a9b39f62de48` | Off or a draft; Q549 asked for the merge |
| 5 | `5-CIRCLE-GRAPHS.patch` | `b8f66ef5093ed34936fe5a570010d63c33e6489c385b21932a56e1df9baeb716` | `d9e2141028b9de8e95fb3d693179342940e934b3` | Off or a draft; Q549 asked for the merge |
| 6 | `6-DRAWN-PICTURES.patch` | `fe3b1cebb47729dd517154a00a8e0021e9fd4758f863bd499163f4c44c0661fd` | `58bba71cd099861ac02c3bd40db6d674b63e29c7` | Off or a draft; Q549 asked for the merge |
| 7 | `7-PICTURES.patch` | `dfaee3bb85d8bcd05644db940a37b36b0d4a9e0ed9851658cb44bacf6296aefe` | `72f3a92db09f066f6952ee795a7d8f08f855b2be` | Off or a draft; Q549 asked for the merge |
| 8 | `8-MONEY.patch` | `78014715879852e8e80394027f8dcd4afc4b586e21f992993e7418905f7e615c` | `b6e4326dda71feb7ca1c70f881739f308051eadb` | Q363; every question inactive until a person checks the facts; Q549 |

## What differs from the cuts the audits took

Product and test lines are the same, except for the join with blank submit in patch 4, which is switched off:

- `intervalNumberLine.mjs` takes `bindToolGrader` from `toolGraderBinding.mjs`, and keeps its two place-a-point imports.
- `PlacePointLine.jsx` closes with `<SubmitText>Check</SubmitText>` in place of `useSubmitLabel`. This is its own commit.
- The Path release identity and the switch-ledger records were built again by their scripts. The release id is `course-path-v2-5a30980628e79df9`.

Each piece is described in its own delivery note, one folder up.

## Checks on the end tree

Running now. This page is not a READY yet.
