# Set F: rows 21, 23, 24 and 26 joined (the owner's yes, Q555)

**Base** `92c7fee40ce24baabbc5dcf44386c213a37c425c`, tree `4332f4695177`. **End tree** `c5d8cfa666c82f4617c0413d8f36a37b364a794c`.

**If set B lands first, use `../set-f-after-set-b/`, not this folder.** It is the same set over set B.

One commit per file, `git am` in number order. Every added and removed line outside the ledger records is the lane's own, compared line by line; no code line was changed in the joining. Where a ledger record clashed, both sides' rows are kept in key order.

| File | sha256 of this file | sha256 of the lane's own file | From | Tree after it | Ledger records joined |
| --- | --- | --- | --- | --- | --- |
| `0001-TEST-CHECKS-TEN-LINES.patch` | `ebfb410c602ce920ad5c64ea7ffc2e717fdc97827caa09a0f38c4164ae8e0af6` | `3806584ef64c9999de447dde646a9f31885c9d5d1eac190a9984d45e89b74dbe` | row 21, this lane, `claude/lane-polish-fixes-teacher-data` at `2396b85522` | `f571c1bd3689` | none |
| `0002-WHAT-SET-A-LEAVES.patch` | `e5777f16bd43dab8bdc7de7b36bace740a4fe377ff5ea9203c6f3c688075d299` | `f7133bfe51b7488ee294ba32d417d355b3a1c2d4fb01d560459ea70a67fd0249` | row 21, this lane, `claude/lane-polish-fixes-teacher-data` at `2396b85522` | `38ed2b5e687e` | none |
| `0003-TEST-CHECKS-HEADINGS.patch` | `7f83343044ea40648d21fee2a75b14654f658b5c2c5594f16d54f9ce1e0382f4` | `0d4c75d9712395f36bfbb5f071eec7d1c9c427367ff1dbc245468f2a3a5ffd63` | row 21, this lane, `claude/lane-polish-fixes-teacher-data` at `2396b85522` | `ed03a16d13d0` | none |
| `0004-HOME-CARD-OWN-RETESTS.patch` | `ee290a8976932184b1956009c147acffb592fffb3a23885d4d864dcb4ded199e` | `841462363ded76d50138fcb5ea11adc297226ec04b456e533578c3998a252be1` | row 21, this lane, `claude/lane-polish-fixes-teacher-data` at `2396b85522` | `2dc12a509879` | none |
| `0005-STUDENT-ASSIGNMENTS-OPENS.patch` | `5e2c38c2584d3bcb5b3c065250ef0c36322fa83d78c4bcff45db7dd6aac2efeb` | `8e86b2601fce8178ed9a5ef834964424e79d9ddb58fba4ed649834bcef1e9482` | row 21, this lane, `claude/lane-polish-fixes-teacher-data` at `2396b85522` | `620348483169` | none |
| `0006-FAILURE-NOTICES-NOT-READ.patch` | `4e25660c84f0c5552257a00acd1ee5f4eda9eabbb0972bc634e573c93eef521d` | `095d1e32e6aff54958364ff89e266084d2be9ef747de201dbd99ba36c76414cb` | row 21, this lane, `claude/lane-polish-fixes-teacher-data` at `2396b85522` | `7435b32f6dfb` | none |
| `0007-CASE-REVIEW-WORDS.patch` | `b2abf07c2c5c17b60af4b43398b56ec248f05b1903ab749e48445ffa79c5ab9f` | `631e8b8000510eb100152cf1f31803d93d82e1eec8ee2c94b5669c069b4fc008` | row 21, this lane, `claude/lane-polish-fixes-teacher-data` at `2396b85522` | `78afa1ecf0a7` | none |
| `0008-TEACHER-SCREEN-WORDS.patch` | `a6e8e13cdf79dc2594cb5c95d059c9596560cd2ce77dfc86f35028721e8982b6` | `f6b9856681e4ee807a385b1c5737eddc032d042189e380d13d43a0823c216271` | row 21, this lane, `claude/lane-polish-fixes-teacher-data` at `2396b85522` | `13731ebc4c9e` | none |
| `0009-NOT-ENOUGH-WORK-YET-WORDS.patch` | `89f3923a3f72bb729124223042de430d3e1e040d1ae6365f97376b0ef6383226` | `56032660d91dcf2edc0ed0a18a695f5cd6954ddaf9dd3c35e6ef270ba6f6adbf` | row 21, this lane, `claude/lane-polish-fixes-teacher-data` at `2396b85522` | `e12a2c6d60ed` | `courseRigor.js.json` |
| `0010-GRADE-EXPORT-REASON-WORDS.patch` | `b4ce575732d763a89304c3b2d1ba399680fbc4286aaa137893b57b906b12cc57` | `250579aa6363a02896f2ff7ac1d30989e00ea43b28b2e0993476604f517353cb` | row 21, this lane, `claude/lane-polish-fixes-teacher-data` at `2396b85522` | `de8896e51e8a` | none |
| `0011-PROCTOR-MONITOR-WORDS.patch` | `1e21c8dc689870c1df70b914bc18f2e018115a0d799fa0490e0452d55fe00cd2` | `89d418f837d6ecac25e0e558bc602bc718c48ff222ef10803fc4e8515a174bf1` | row 21, this lane, `claude/lane-polish-fixes-teacher-data` at `2396b85522` | `8d9111963113` | none |
| `0012-STUDENTS-INTRO-WORDS.patch` | `7c73841b3d5c89b9570127b96fd1a5a7945a23e5d09760401267f0904fec3ac2` | `cf50b948af1831130cebdf577e82132322e1d71325ff3d1a2d0f4c3832fa3faf` | row 21, this lane, `claude/lane-polish-fixes-teacher-data` at `2396b85522` | `e32b94824cb2` | none |
| `0013-S6-PRACTICE-IN-RECOVERY.patch` | `2c21e3b59e7f5a30be822830760d000c88809a5ace719af0ef8f0ec9b1b8f900` | `49955366a1a4a367b3df58e86e1ce0231bdedcf4df2e2ce7970026a488de8fca` | row 23, `claude/lane-polish-student-screens`, `student-screens/set-three-ec2d0ec5/` | `f12c25aabe69` | `studentRecoveryModel.js.json` |
| `0014-N96-SECTION-NAMES-WHOLE.patch` | `f5a5835da2210233e5bf57a2f202dff49b43601f686de9d16b7f3e8cbdf714c3` | `e4e4fb2c4c4a4574abc5bba15b647601cc4c36863e5a23852faf08b23ee7b919` | row 23, `claude/lane-polish-student-screens`, `student-screens/set-three-ec2d0ec5/` | `8085fcdb520a` | none |
| `0015-TEST-TIME-WARNING-WORDS.patch` | `21d86e361084db895e23781939ee6f208886e17890efc209b99875b1e5b75c7a` | `64c64d0125f1b43e10a5be17475ce91c0078d1db91bcd65cc61f98ddd92ea861` | row 24, `claude/lane-review-student-chromebook-day` at `414cd3cfe`, `on-92c7fee4/` | `a307f2f41f90` | none |
| `0016-RETRY-A-FAILED-TEST-SAVE.patch` | `bd7f576d43d24da3b17a36a37831837ac5acf87382ca13bfb184d14490ec4306` | `3602d60439c0f39f4890d062e1cf89dc80c5ca112579cdc0a6e621ac092ebc26` | row 24, `claude/lane-review-student-chromebook-day` at `414cd3cfe`, `on-92c7fee4/` | `44ac3d16e747` | none |
| `0017-QUESTION-DIALOG-AFTER-LEAVING.patch` | `08c4d969e147c8c1d87031b82f0db9ae0b8b98c85b8ae125c3a6371f8c2178d2` | `4b63d36e7130b3271554abd62cc3d6e9537022259ae94e81bb1948cab8c21d7b` | row 26, `claude/lane-solver-anywhere-design` at `02ed92549`, `on-92c7fee4/` | `c5d8cfa666c8` | none |

**Workflow:** file 16 adds one step to `pass3-secure-screens` in `.github/workflows/student-runtime-browser-gates.yml`, with its entry in `scripts/lib/ciAreas.mjs` and its name in `pass3BrowserDriversInCi.test.mjs` (the Chromebook day lane's lines).

**Server:** file 1 only, `functions/shared/testCyclePreflight.mjs`: `preflightTestCycleAssignment`, `preflightTestCycleCandidate`, `assignTestCycleSessions`, `attachTestCycleContract`, `runTestCycleBulkAction`, `publishAssignmentToClassrooms`, `publishAssignmentToClassroom`. Release the functions first, then the site. No rule, no index.
