# The landing set, in pull-request-sized groups

Cut on **`main` `7ee7fe4b1`**, 30 December. Plain `git apply --index`, in this order, one group per pull request. The switch `NEW_STUDENT_VIEW` stays off.

- **Groups 2 to 4 are on `main` (#1016).** Their patches are in this branch's history at `bbec2e6db`.
- **STATUS: REPLACED, DO NOT LAND.** The owner said yes to finishing groups 5 to 9 (Q704, Q723), and the polish fixes lane has them: `slice-patches/new-student-view/` on `claude/lane-polish-fixes`, 34 to 44 on the integrator's trial list, audit six TAKE. That cut holds this one and its own fixes. Audit eleven took this cut too (its page, round 134). What that cut lacks is in `slice-patches/for-the-trial-line/`.
- **What this cut changed:**
  - `52`, `81`: `newStudentViewFold.test.mjs` keeps `main`'s count of 37 arguments and its new check, beside this set's list of `App.jsx` lines.
  - `53`: a new check in `newStudentViewScreens.mjs` that the phone Home's "Hide" is in the card's corner. Audit eleven found that nothing held it. It goes red with the rule removed.
  - `71`: its CI step now goes to the end of `student-runtime-3` (10.6 minutes on `main` `7ee7fe4b1`), not `pass3-student-screens`. That job takes 23 to 25 of its 35 minutes since #1016; with Grades (`52`) and Places it would take about 34. Grades stays there, about 26.
  - Every other line outside the ledger's records is as audited, compared by script.
- **`94`: the owner said yes (Q723).** About 40 bytes more in the student's first load with the switch on.
- **`93` and `94`** say when a student's late answers wait for the teacher, on the new Grades and the new Home. The switch must not go on without them, nor without the rest of group 9.
- **The records** (`docs/plans/switch-ledger/src/`) are cut for each group against the group before it. Every hunk is in box (b).
- **Land the groups in order, and check the next one again if `main` moved.**

**Checks, 30 December.**

- **Full platform suite** on the end tree, with no outside network: 25,130 tests, 25,108 pass, 2 skipped, 20 fail. All 20 are in `ciWorkflow`, `deploymentVouches` and `switchLedger`, which make signed git commits and cannot sign without the network; with it, those three files pass 47 of 47.
- **CI's `polish-screens` and `polish-screens-2`** on the end tree: 59 of 59, in two runs (a time limit stopped the first).
- **After every group:** ledger 0, off build the same as `main` (830 files), lint 0, and the browser checks for the frame, bar text, Grades, screens, and (from group 7) places. **At the end only:** `newStudentViewSecureTest` 193 and `newStudentViewQuestion` 298. These ran just before `71`'s CI step moved to another job, the only difference from the files here; the 191 CI tests pass after the move.
- **Run the suite with no outside network.** Before `91`, `studentNextHome.test.mjs` calls the live project (a read with no sign-in).

| Group | What | Patches | Size | Tree after |
| --- | --- | --- | --- | --- |
| 5 | Late Pass copy, Grades, "Hide grade" | 3 | 47 files, 1975 added, 33 removed | `4ff80500862502ab17deb8441d7b2954ca473052` |
| 6 | Late Passes, live round, frame follow-ups, larger text | 9 | 43 files, 1018 added, 104 removed | `f2a41f43b983e77ad6b7ceb2e4f1eb3deced17a4` |
| 7 | Recovery, My Path, Test Cycle, Tests, Rewards | 2 | 40 files, 1429 added, 33 removed | `6e0387e4886ad5db1e75edaf564715750d5b45f0` |
| 8 | Home on demand and the places joined to it | 4 | 35 files, 804 added, 55 removed | `d49b7e0c7c44207717a4ac733a78570fd5d0f10b` |
| 9 | The new Home under the first-load limit, and late answers | 4 | 56 files, 1098 added, 250 removed | `0acc51a4ea33ac48219d5047960275f356cd8453` |

## Group 5: Late Pass copy, Grades, "Hide grade"

| File | sha256 | Tree after |
| --- | --- | --- |
| `51-SV-2a-late-pass-for-the-new-view.patch` | `8ee4b5e7bc0c4a796e835cc058e9013e9c03f77f09f101b4924b13ac81ef30ce` | `179b70390a02` |
| `52-SV-2b-grades.patch` | `28c5144cf39d411f00af9b29b7352fd8658e0290722bdfb2c952c64a34f6da9b` | `374939005f71` |
| `53-SV-2b-join-hide.patch` | `8ac553b3ac794aa77f539c6ffb32e89e2093a145130ccc817b29dfcfda5559b2` | `4ff805008625` |

## Group 6: Late Passes, live round, frame follow-ups, larger text

| File | sha256 | Tree after |
| --- | --- | --- |
| `61-SV-2c-late-passes.patch` | `f48ac8e759024ebfdd8b81e75f9c7ecc572fb5c121d2ee0a148b5ae95df08d0a` | `afa062941828` |
| `62-SV-2d-hand-over-the-way-out.patch` | `2237f35ae27c8fbe6291259489fcb9baa308e9e732e9181b083554c224aace82` | `262eddafb23b` |
| `63-SV-2f-under-a-live-round.patch` | `27b8db5b627f44d1b295759ef1ba7726fd02cb0309d6ff149db8946498ad7182` | `d3f7928d8716` |
| `64-T-2-frame-tests.patch` | `a91cc1d45fcacdce5de2980e344dab1e61f7ee1d4ff2f9e5cf9c22c4ac019e63` | `f85d059b3da8` |
| `65-T-3-grades-tests.patch` | `562393933c7e70b6a201745a714d9309526c4b5fe546e2363d0e2ce27c79d8bf` | `1fd4a3f67593` |
| `66-SV-2g-full-screen-refused.patch` | `324ee2e94823d2a1c87dd38659f448c0cc87748e4f56ae1db62504e00507b462` | `f26961bf6dfd` |
| `67-SV-2e-larger-text-once.patch` | `89e87959c56bd1f813f621e4f0a8f07dd55bbea61424d04296778f831e1c8a35` | `9bfa720fbf7a` |
| `68-05-G-larger-text-once.patch` | `e6dd6acc9d1ac40b9b8e920df6d51b0658da69a96ca59fdde8f47f9361038abc` | `5acc42a0416e` |
| `69-05-J-strip-status-whole.patch` | `03c02fbcd403706e4136346a9ee8b63eae692b6fcdc9d81fa2ae61427b163577` | `f2a41f43b983` |

## Group 7: Recovery, My Path, Test Cycle, Tests, Rewards

| File | sha256 | Tree after |
| --- | --- | --- |
| `71-SV-6-1-places.patch` | `059c127e661aa07f5a4e026ef6e61037c2f58ce198e81a41c43c656285bca83d` | `0e1d8425910a` |
| `72-SV-6-2-mount.patch` | `63b5f1ff966ecbd5a232bda1760a1e6396a714377f5e83c534cb4b127b73d217` | `6e0387e4886a` |

## Group 8: Home on demand and the places joined to it

| File | sha256 | Tree after |
| --- | --- | --- |
| `81-SV-4-3-home-on-demand.patch` | `edf92e46629860c7f63091a04bee674c77f4e0937b91b69e918acb0e147c0b45` | `01268ee18448` |
| `82-SV-6-3-first-load-check.patch` | `02109873b5f89931893f5d642b19df891de7afed481edefbea79699df8e68694` | `519bb4b0b58c` |
| `83-SV-6-4-live-challenge.patch` | `fe68b8524546283fa73df49a044663fddf00e88510a8ea0a957d34d32dd072ba` | `612ba4347b68` |
| `84-SV-6-5-live-challenge-mount.patch` | `5e7d630a08dd338ea2824aaf35723409af95b040fafaa7a5d5ffaa339e3db042` | `d49b7e0c7c44` |

## Group 9: The new Home under the first-load limit, and late answers

| File | sha256 | Tree after |
| --- | --- | --- |
| `91-SV-4-4-first-load.patch` | `2521abd2c8135e2162c1ee9c57c6830b26a4420cdf632055cd8a486d29b04c27` | `5949f4bd0b5b` |
| `92-SV-4-5-never-mounted-again.patch` | `23a800ab2fca3dca0b32dac41e3e588053edd205197723be11c315d4edd548c2` | `23f9be51f619` |
| `93-SV-2h-late-answers-on-grades.patch` | `c96c8f1c17de1e10ea9c6ed85bcb0da03ea49c74d27d322a6a08f1a5c65567c2` | `110d0880e1b9` |
| `94-SV-4-6-late-answers-on-home.patch` | `ac779113edc97ce94e1ea04cc8b3039f2f4bfd842a3076e62e75e08dc4d7c5d7` | `0acc51a4ea33` |
