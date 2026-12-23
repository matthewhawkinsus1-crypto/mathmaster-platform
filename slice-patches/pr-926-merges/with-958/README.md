# #958 (answers after solutions, late arrivals) with #901, #925 and #926

On main `6cfea1a5890e`, #958 at `8070abae66d5`. #958 goes onto main with no stop. Each diff goes on top of the landed copy of the files in it, as in the README one folder up.

**What collides**

- **#901:** only the ledger list `src/TeacherHome.jsx.json`. Every record from both sides stays.
- **The wording pull request and #925:** nothing more.
- **#926:** `src/components/teacher/next/ToReview.jsx` and its ledger list. Both add a section at the same place and both change the opening comment. The order kept is Integrity reviews, Held Recoveries, late answers, Questions.
- **#926, not shown by git:** its journey `newTeacherViewParity` opens To review, which now calls `reviewLateAnswers`, and the browser harness had no such call: 16 findings. The join adds a stand-in with the server's rule for classes, and the journey now checks both sections and their order.

**The four pull requests first, #958 last**

| Step | Diff | Tree |
|---|---|---|
| the chain, as one folder up | | `8eaef71c3c09988d6cad305c0b19635f43f27841` |
| #958 | `958-last.diff` (`f3d350566794`) | `ac983cf65b583535c9cf28af39c7814b28206b66` |

**#958 first**

| Step | Diff | Tree |
|---|---|---|
| #958 | none | `2082d44fec3903a72578a5a0868c9aac8903021c` |
| #901 | `901-after-958.diff` (`2242a2e8eb9d`) | `1a79e14fc7e18d42c082b88dc302f1cc4ed721f2` |
| the wording pull request | none | `7f47e9e66fab84f4cf7e125ea8f247ed5ef03810` |
| #925 | `925-after-901-and-wording.diff`, unchanged | `92690e3303a5434b7690962498eec1139f057b5a` |
| #926 | `926-after-958.diff` (`938f432030cf`) | `4c79ccecf867594daaedb93e00748973bad2c1e9` |

**#958 in between:** after #901, after the wording, or after #925, it takes `958-after-901.diff` (`7014c7d424d5`) and gives the tree of the same line above. #926 is then as in the second table.

The two last trees differ in two ledger lines only: the box for the opening comment, whose key depends on what was there before.

**Checked:** ledger exit 0 at every step. On `ac983cf65b58`: lint, build, and `newTeacherViewParity`, `plainDistrictWalk`, `colleagueClass`, `proctorSubmit` exit 0; 1,963 related tests pass.

**Found in #958, not changed here:** with a colleague's class in the top bar, the root administrator's To review always says "Late answers could not be read." The server answers only for a class the caller teaches.
