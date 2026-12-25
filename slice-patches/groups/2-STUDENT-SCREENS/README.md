# Group 2: one commit per fix

**The owner's yes: Q476.** Audit eight, 24 December: TAKE on `3713db813b64`, the cut before this one. Two ledger pages were joined again (`assignmentWorkspaceView.jsx.json`, `SecureExamContainer.jsx.json`). Every line outside the ledger is the same.

**Cut for main of 25 December, commit `d2dd8fd1da66`, tree `84ecd22acf8f92c7b02a262e89d643bbcb0367eb`.** Every tree below is on it.

**Against the cut audit eight took (`a5d3027cc1f9`): one browser case changed, F3 in `02` (C); nothing else.** On a machine loaded by two full suites F3 failed 2 of its first 9 runs. It checked the answer before the question's Language tools had arrived; they came after, and pushed the result down behind the button. It now waits for them. It passes with the tools held back 3 seconds, and is red without the fix.

Base: the firm base above. "Main after set A" below is an earlier order of it, tree `c8c7f3daa0b0`; the results marked with it and with `3641bbfb520f` are from cuts that differ only in ledger joins and in F3. Apply these in order, one commit each; or `../A11Y-GROUP-2-STUDENT-SCREENS.patch` for all of them at once. Both give tree `70dc87e98a7f77487d7a0254b0be0e9cc2625397`.
What each one changes, with pictures: `docs/handoffs/lanes/accessibility-fixes/delivery.md`, section by letter.

The one-file patch: sha256 `81132b7973c39dc2eaaebda2122df112b4de6138cda8907c50e02e88f56fecf5`.

**Cut again on 24 December, a third time, on main after set A.** Every changed line outside the ledger is the same as in the cut on #954's tree, which audit eight read (`56185882ee3f`).

The two cuts before it, on #928's merge and on #954's tree, differ from each other in ledger files only. Results below marked with those are from them.

**Against the first cut of all:** The changed lines in `src/` and `functions/` are the same as in the cut the audits read, on main `32a5b9bb4`. Only ledger files needed joining.

| Check | Result |
| --- | --- |
| On tree `3641bbfb520f`: ledger, at each commit; test names removed | exit 0; none |
| On main after set A: ledger, at each commit | exit 0 |
| On main after set A: accessibility cases, CI job commands, full platform suite, this group alone | 45 of 45; 21 of 21 exit 0; suite: 23,248 pass, 0 fail, 2 skipped, in two parts: the tool's two-hour limit stopped the run at `warmupReopenDraftRecovery`, and the files from there to the end were run after it. Every earlier file was seen in the first part |
| On the firm base: accessibility cases, all four patches on | 65 of 65 |
| Ledger | exit 0 |
| First load, CI's check | not run on this group alone; passes with group 3 on top |
| On #954's tree (the cut before): accessibility cases, CI job commands, full platform suite, this group alone | 45 of 45; 21 of 21 exit 0; 23,000 pass, 1 fail, 2 skipped. The one, `liveChallengeProjectorModal`, ran out of file watchers on this machine (ENOSPC); alone it passes 3 of 3. The second run was stopped when this cut overtook it |
| On #928: full platform suite, this group alone | 22,895 pass, 0 fail, 2 skipped |
| Audit of `a5d3027cc1f9` | audit eight: TAKE, once the full suite is clean |
| Audit of the cut on #954's tree | audit eight: TAKE, with the owner's yes (given, Q476) |

| | Commit message | File | sha256 | Bytes | Tree after it |
| --- | --- | --- | --- | --- | --- |
| 1 | Choose a question: an arrow key looks through the list and stays on the question | `01-A11Y-B-QUESTION-CHOOSER.patch` | `26653b02f381524d06aaebd8541ed111e5c99ab0e7cf4b4f36a30e3f40ff97d9` | 16376 | `b451139e2f8a9315a9a26bbd14c952f3bcfc4790` |
| 2 | My Math Path: a result is clear of the button on a short screen | `02-A11Y-C-MY-MATH-PATH.patch` | `f547705ab60857c0142b00e406caf337971d6e55bb14b4a21a8c7f89d757a1ce` | 8733 | `62c2e68138b4d9c12f5de0f41cd71444d764fd04` |
| 3 | Live Challenge: the last seconds, the result and the end are read aloud | `03-A11Y-G-LIVE-CHALLENGE.patch` | `a278ca77a124c7035c348aa4f2a560b5aa7eea2360f2a11a7c63dd4c191c6569` | 24619 | `25c37384345b2f795ca522f7e034f34a266cb152` |
| 4 | The keyboard keeps its place when something closes or ends | `04-A11Y-H-FOCUS-AFTER.patch` | `e37b81b048c768962c71a81925fe6faea1ede14a5ed302e8e7c0091d8a7670aa` | 13976 | `a6862e2c4a698356de443698b486aba8cd41ed9f` |
| 5 | The math answer box has an outline that can be seen | `05-A11Y-I-ANSWER-BOX.patch` | `fe9367bf1eed289989e553ee3cbac3ec2a525a373fc76730ee2c55e3db17281f` | 9948 | `3bd847cf69ac80b999a115d477eeec1c20577a3e` |
| 6 | At 200% zoom, More is a whole word | `06-A11Y-J-ZOOM-200.patch` | `70cec431728afc580b8cfcd1444d3f42345402e05e40e0730ffa7c2791f8d96d` | 4055 | `6288d91666caae953ce3c4511de8f08c684fe41a` |
| 7 | The edge of every text box and list can be seen | `07-A11Y-L-BOX-EDGES.patch` | `b8a1344203daf18d599906a26e5a3d7bc23862797c2ec1e7f704cc31aa72b3b2` | 7587 | `699329efb4bf4b0f8594319c8e1833e8bcaa1bcf` |
| 8 | After a worked example, the keyboard lands on the heading of the work | `08-A11Y-P-YOUR-TURN.patch` | `5502f19155a98c19057bc3a81c1850e8204cf13ae33d590c22ac2e94bbaa2705` | 11959 | `6ce5cf0ef1d9c5dbde36852af0508d84440264ab` |
| 9 | My Math Path: high contrast is dark on light throughout | `09-A11Y-S-PATH-HIGH-CONTRAST.patch` | `8bbfdb18bf925af73e3fe807e94bb184acbe269cad40d536a4c89d68d68ec290` | 3481 | `2399aea931d08cb1e2f20b06db8bbfdef181b227` |
| 10 | An open assignment has a main heading for a screen reader where its header is not drawn | `10-A11Y-T-ASSIGNMENT-HEADING.patch` | `bcb6461b961bd9cc3b00f92f2ada5bb4f753e9bbe89367aadd3b3d8496131b69` | 9945 | `ab3d9b7729eb7937d99b43443e95c7345ed5916b` |
| 11 | The Warm-Up banner leaves the page room with large text | `11-A11Y-U-WARMUP-BANNER.patch` | `cd9de85e7c81f06e32ccad36d1f359ffabc9828f0880753f6e47eed0e0b70fa2` | 6868 | `70dc87e98a7f77487d7a0254b0be0e9cc2625397` |
