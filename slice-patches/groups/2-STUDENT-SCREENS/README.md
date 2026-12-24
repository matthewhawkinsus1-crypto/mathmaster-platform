# Group 2: one commit per fix

**Ready to merge.** Audit eight, 24 December: TAKE on `3713db813b64`, nothing owed. The owner's yes: Q476.

**Cut for the firm base of 24 December, commit `0ebb7031917e`, tree `62ee00308b54f8d055a51159b085b55af858cb23` (main after polish set A).** Every tree below is on it.

**Against the cut audit eight took (`a5d3027cc1f9`): one browser case changed, F3 in `02` (C); nothing else.** On a machine loaded by two full suites F3 failed 2 of its first 9 runs. It checked the answer before the question's Language tools had arrived; they came after, and pushed the result down behind the button. It now waits for them. It passes with the tools held back 3 seconds, and is red without the fix.

Base: the firm base above. "Main after set A" below is an earlier order of it, tree `c8c7f3daa0b0`; the results marked with it and with `3641bbfb520f` are from cuts that differ only in ledger joins and in F3. Apply these in order, one commit each; or `../A11Y-GROUP-2-STUDENT-SCREENS.patch` for all of them at once. Both give tree `6d1deff789f46e333ee41745fd8d91409867c2ba`.
What each one changes, with pictures: `docs/handoffs/lanes/accessibility-fixes/delivery.md`, section by letter.

The one-file patch: sha256 `3713db813b64f6e1021f97eab4ce5f440a4684784e548a36559214f9d7f155f6`.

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
| 1 | Choose a question: an arrow key looks through the list and stays on the question | `01-A11Y-B-QUESTION-CHOOSER.patch` | `bb341ce4c990fffd6e219763d6c626267be08578f7e561605388b6c077c33023` | 16190 | `8f14a6ce7d155a2f075290f392bca7dc89db119c` |
| 2 | My Math Path: a result is clear of the button on a short screen | `02-A11Y-C-MY-MATH-PATH.patch` | `c89bc1cc6034a10b86942705b9aa542bc87b5580fea7925895123931add80e71` | 8733 | `29ab71a6c98e0c295244b189613f30120d7a07a7` |
| 3 | Live Challenge: the last seconds, the result and the end are read aloud | `03-A11Y-G-LIVE-CHALLENGE.patch` | `a278ca77a124c7035c348aa4f2a560b5aa7eea2360f2a11a7c63dd4c191c6569` | 24619 | `275a960553aea16a05fb5a4b1d886430bc623aab` |
| 4 | The keyboard keeps its place when something closes or ends | `04-A11Y-H-FOCUS-AFTER.patch` | `8e2a7796b5763b3114450191d7c4004ae111f67c8f9c88fbd70523d3054f5580` | 13407 | `9e5abe6aff9c9949245fb92c50788b23932c1e36` |
| 5 | The math answer box has an outline that can be seen | `05-A11Y-I-ANSWER-BOX.patch` | `fe9367bf1eed289989e553ee3cbac3ec2a525a373fc76730ee2c55e3db17281f` | 9948 | `a3b32367ad1f01165743e9ab3501be5172fc1131` |
| 6 | At 200% zoom, More is a whole word | `06-A11Y-J-ZOOM-200.patch` | `70cec431728afc580b8cfcd1444d3f42345402e05e40e0730ffa7c2791f8d96d` | 4055 | `64fd549a003193349a244673d0e18b77f05abadd` |
| 7 | The edge of every text box and list can be seen | `07-A11Y-L-BOX-EDGES.patch` | `b8a1344203daf18d599906a26e5a3d7bc23862797c2ec1e7f704cc31aa72b3b2` | 7587 | `1052be3769cc3aaaebde72ed6b73257205a66572` |
| 8 | After a worked example, the keyboard lands on the heading of the work | `08-A11Y-P-YOUR-TURN.patch` | `5502f19155a98c19057bc3a81c1850e8204cf13ae33d590c22ac2e94bbaa2705` | 11959 | `54ea2c62332ebd031a016a4002679dfdef4f2f2a` |
| 9 | My Math Path: high contrast is dark on light throughout | `09-A11Y-S-PATH-HIGH-CONTRAST.patch` | `8bbfdb18bf925af73e3fe807e94bb184acbe269cad40d536a4c89d68d68ec290` | 3481 | `33f40cc2bd476a6d20bcae2c729f02b2da20e3cd` |
| 10 | An open assignment has a main heading for a screen reader where its header is not drawn | `10-A11Y-T-ASSIGNMENT-HEADING.patch` | `7e6d589c8c83aa651b6692179bf00e3f21d67057e8197836acee535cb9b6de79` | 9943 | `ff144416af0b0faba1c221be98d76cb955f76884` |
| 11 | The Warm-Up banner leaves the page room with large text | `11-A11Y-U-WARMUP-BANNER.patch` | `cd9de85e7c81f06e32ccad36d1f359ffabc9828f0880753f6e47eed0e0b70fa2` | 6868 | `6d1deff789f46e333ee41745fd8d91409867c2ba` |
