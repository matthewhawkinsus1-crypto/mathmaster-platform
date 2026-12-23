# #958 (answers after solutions, late arrivals) with #901, #925 and #926

On main `716113f5d045` (after #949), #958 at `8070abae66d5`. #958 goes onto main with no stop. Each diff goes on top of the landed copy of the files in it, as in the README one folder up.

**What collides**

- **#901:** only the ledger list `src/TeacherHome.jsx.json`. Every record from both sides stays.
- **The wording pull request and #925:** nothing more.
- **#926:** `src/components/teacher/next/ToReview.jsx` and its ledger list. Both add a section at the same place and both change the opening comment. The order kept is Integrity reviews, Held Recoveries, late answers, Questions.
- **#926, not shown by git:** its journey `newTeacherViewParity` opens To review, which now calls `reviewLateAnswers`, and the browser harness had no such call: 16 findings. The join adds a stand-in with the server's rule for classes, and the journey now checks both sections and their order.

**The four pull requests first, #958 last**

| Step | Diff | Tree |
|---|---|---|
| the chain, as one folder up | | `964c60d1acb7cc6f89c4c4b9379197fd46f65423` |
| #958 | `958-last.diff` (`574f59f48f4e`) | `19ab1854d9b65ed59ecdc29fa97a217853629b69` |

**#958 first**

| Step | Diff | Tree |
|---|---|---|
| #958 | none | `3a0319a015bd663fec3c3f70318430c1101db363` |
| #901 | `901-after-958.diff` (`2242a2e8eb9d`) | `5ef05328beeb1073b97099f2dbd63f49f52bdff0` |
| the wording pull request | none | `536c8eb6ff96b160e868643e8592c538c2e0a079` |
| #925 | `925-after-901-and-wording.diff`, unchanged | `ce64ee5909040a9aaae6937c57165b6e17fea863` |
| #926 | `926-after-958.diff` (`05e4eae7ad76`) | `1b90c71b71d5a51cd383de4603277fb4ee452e06` |

**#958 in between:** after #901, after the wording, or after #925, it takes `958-after-901.diff` (`7014c7d424d5`) and gives the tree of the same line above. #926 is then as in the second table.

The two last trees differ in two ledger lines only: the box for the opening comment, whose key depends on what was there before.

**Checked:** ledger exit 0 at every step. The join passed the full suite on main `6cfea1a5890e` (tree `ac983cf65b58`): 24,576 pass, 0 fail, 2 skipped. After that only the harness's stand-in changed, and main took #949, which shares no file with these. On `19ab1854d9b6`: lint and build exit 0, and with CI's fonts `colleagueClass` and the four To review journeys of `newTeacherViewParity` pass.

**Corrected.** An earlier version of this page named a fault in #958: a root administrator's To review saying that late answers could not be read. That was the harness, not the product. The server lets the root administrator read any class (`requireClassTeacher`, `functions/functionsCommon.js`), and the stand-in now does too.
