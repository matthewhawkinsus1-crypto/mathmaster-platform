# Group 2: one commit per fix

**Newest main after set A (24 December, 14:30 UTC): tree `62ee00308b54`. This group applies unchanged there and gives `8fe9a47148b899299832d4aff3fb6d5779f0c2cd`; ledger exit 0.** The trees below are for `3641bbfb520f`, the order just before.

Base: main after polish set A in the order of 24 December, 14:00 UTC, tree `3641bbfb520fb8cff0e87d966d0197e6cc8bc3b7` (after #988 at `8397800f1`: #990, #991, #992, LATE-ANSWERS-ON-RESULTS, #955, #960, #962, then set A). This file is the same, byte for byte, as for the order before, tree `c8c7f3daa0b0`; "main after set A" below is that tree. Apply these in order, one commit each; or `../A11Y-GROUP-2-STUDENT-SCREENS.patch` for all of them at once. Both give tree `fdbfc6a8c428045af7bd1acd7aac86da64968c55`.
What each one changes, with pictures: `docs/handoffs/lanes/accessibility-fixes/delivery.md`, section by letter.

The one-file patch: sha256 `a5d3027cc1f9eee7a22331cdfaf65c6e353786bc918f6c81055e80386d60e19f`.

**Cut again on 24 December, a third time, on main after set A.** Every changed line outside the ledger is the same as in the cut on #954's tree, which audit eight read (`56185882ee3f`).

The two cuts before it, on #928's merge and on #954's tree, differ from each other in ledger files only. Results below marked with those are from them.

**Against the first cut of all:** The changed lines in `src/` and `functions/` are the same as in the cut the audits read, on main `32a5b9bb4`. Only ledger files needed joining.

| Check | Result |
| --- | --- |
| On tree `3641bbfb520f`: ledger, at each commit; test names removed | exit 0; none |
| On main after set A: ledger, at each commit | exit 0 |
| On main after set A: accessibility cases, CI job commands, full platform suite, this group alone | 45 of 45; 21 of 21 exit 0; suite running |
| Ledger | exit 0 |
| First load, CI's check | not run on this group alone; passes with group 3 on top |
| On #954's tree (the cut before): accessibility cases, CI job commands, full platform suite, this group alone | 45 of 45; 21 of 21 exit 0; 23,000 pass, 1 fail, 2 skipped. The one, `liveChallengeProjectorModal`, ran out of file watchers on this machine (ENOSPC); alone it passes 3 of 3. The second run was stopped when this cut overtook it |
| On #928: full platform suite, this group alone | 22,895 pass, 0 fail, 2 skipped |
| Audit of this cut | audit eight: TAKE, once the full suite is clean |
| Audit of the cut on #954's tree | audit eight: TAKE, with the owner's yes (given, Q476) |

| | Commit message | File | sha256 | Bytes | Tree after it |
| --- | --- | --- | --- | --- | --- |
| 1 | Choose a question: an arrow key looks through the list and stays on the question | `01-A11Y-B-QUESTION-CHOOSER.patch` | `bb341ce4c990fffd6e219763d6c626267be08578f7e561605388b6c077c33023` | 16190 | `545b04abad2ded050a988a5938d85e69dda87169` |
| 2 | My Math Path: a result is clear of the button on a short screen | `02-A11Y-C-MY-MATH-PATH.patch` | `e45ea921390569929af47ed658b0ec7919fb4b6433083eaea22819a9cb70009a` | 8689 | `0a01aa8930bd94974b97a8ddaacfce144f524f80` |
| 3 | Live Challenge: the last seconds, the result and the end are read aloud | `03-A11Y-G-LIVE-CHALLENGE.patch` | `a278ca77a124c7035c348aa4f2a560b5aa7eea2360f2a11a7c63dd4c191c6569` | 24619 | `c92d02ef8a2a341b3448813f43969da015ce4933` |
| 4 | The keyboard keeps its place when something closes or ends | `04-A11Y-H-FOCUS-AFTER.patch` | `8e2a7796b5763b3114450191d7c4004ae111f67c8f9c88fbd70523d3054f5580` | 13407 | `12be72d36c84ef49b716ec8e2e8fef8630ee17de` |
| 5 | The math answer box has an outline that can be seen | `05-A11Y-I-ANSWER-BOX.patch` | `fe9367bf1eed289989e553ee3cbac3ec2a525a373fc76730ee2c55e3db17281f` | 9948 | `b1a28a7d30a67d3e73f79a597e990e0497661136` |
| 6 | At 200% zoom, More is a whole word | `06-A11Y-J-ZOOM-200.patch` | `70cec431728afc580b8cfcd1444d3f42345402e05e40e0730ffa7c2791f8d96d` | 4055 | `bd99ad7117dd558a88bdf5764493524fdbbfc5d6` |
| 7 | The edge of every text box and list can be seen | `07-A11Y-L-BOX-EDGES.patch` | `b8a1344203daf18d599906a26e5a3d7bc23862797c2ec1e7f704cc31aa72b3b2` | 7587 | `4a97b5826f3e08b107b97e4f50a43daf8a6a6fd0` |
| 8 | After a worked example, the keyboard lands on the heading of the work | `08-A11Y-P-YOUR-TURN.patch` | `5502f19155a98c19057bc3a81c1850e8204cf13ae33d590c22ac2e94bbaa2705` | 11959 | `47744c1da2b89e1b668346d5c9ddc55c87378d71` |
| 9 | My Math Path: high contrast is dark on light throughout | `09-A11Y-S-PATH-HIGH-CONTRAST.patch` | `8bbfdb18bf925af73e3fe807e94bb184acbe269cad40d536a4c89d68d68ec290` | 3481 | `c9ddbe9b25634d8692b379e5ab57657b28ea0b87` |
| 10 | An open assignment has a main heading for a screen reader where its header is not drawn | `10-A11Y-T-ASSIGNMENT-HEADING.patch` | `7e6d589c8c83aa651b6692179bf00e3f21d67057e8197836acee535cb9b6de79` | 9943 | `a45962901e0b6a26fbcbda175c4f15ce55f4127c` |
| 11 | The Warm-Up banner leaves the page room with large text | `11-A11Y-U-WARMUP-BANNER.patch` | `cd9de85e7c81f06e32ccad36d1f359ffabc9828f0880753f6e47eed0e0b70fa2` | 6868 | `fdbfc6a8c428045af7bd1acd7aac86da64968c55` |
