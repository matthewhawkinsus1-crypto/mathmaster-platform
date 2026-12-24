# All 21 patches on main after polish set A (24 December)

**Base:** tree `245a6ade783e`: main `8397800f1`, then #990, #991, #992, LATE-ANSWERS-ON-RESULTS (`770f174d30e3`), #955, #960, #962, polish set A (tree `e583a335b045`, the integrator's), #961 (`508e9d130471`) and #993. Every tree up to set A is the one the integrator gave. #993 may land earlier: it is one test file, and the end is the same.

**The patch files are the ones made earlier the same day on `3641bbfb520f`**, byte for byte. Only the trees moved.

| Order | Patch | File | sha256 | Tree after it |
| --- | --- | --- | --- | --- |
| 1 | TEST-QUESTIONS-APART-2 | **cut again**, this folder | `f9d05a6d0751842ce25dd04d98b2ff91bc00254ef86afcdd83b21a78d0e4b650` | `866b062c174b` |
| 2 | TEST-QUESTIONS-APART-3 | **cut again**, this folder | `a390cf10a5cc02a1d559917c5552f8599e8b54183ca9d9b3fba348782795bb67` | `ca1516674ed6` |
| 3 | TEST-QUESTIONS-APART-4 | **cut again**, this folder | `bf9d317e89d4f2b46c7a2e42d9514ac9e722435391e00e85e43adc33fc63bbee` | `c43b8871aad5` |
| 4 | PROVIDER-MOVE | **cut again**, this folder | `dae9e8423e8bf270fdd76ec8c78e470caf0199606a3bb1e1b737081ec65e2bb2` | `4400778bd51b` |
| 5 | LESSON-LINKS | **cut again**, this folder | `6afb6e236266a70d5c80f3818ee4ef10fd409e59558e6f2ea65c398cbc76b3c7` | `affc7e15afd0` |
| 6 | INSTRUCTION-ALARMS | unchanged, `slice-patches/` | `3cb53d5aba292b1348d477a0a8e825dc7fe7048d3f3db8b47256e9c54ef1fd8b` | `4a6b6c84f69d` |
| 7 | TEST-NETWORK-GUARD | unchanged, `slice-patches/` | `70f96d8e281f197122f63ac8855c76acc7dab43fdc87212c11ab4d96f48ad645` | `716dd38c77f6` |
| 8 | AUTHORING-CARDS | unchanged, `slice-patches/` | `128a482e4a7e199e1727498064d82941ff1160fd4bed65c2efde435f730ab3b8` | `1e6a6937b756` |
| 9 | CARDS-CORRECTIONS | unchanged, `slice-patches/` | `a1ba7488203661ccec23acfdfbb6423b3b1f44f58435e2b0cb24af8ba1c855d1` | `e473701134fa` |
| 10 | ANSWER-CHECK | unchanged, `slice-patches/` | `97d5c7d44137645b7571e97c642c70208563e024bf29a601dcfaba6b2a29407b` | `f371608e5a1c` |
| 11 | ANSWER-CHECK-2 | unchanged, `slice-patches/` | `9134298edc59916e28eeb143386eb6edaa015864d7e9228010732ed344f70d57` | `1c284486c393` |
| 12 | CARDS-PREDICT | unchanged, `slice-patches/` | `56cb68c043c7850af5ac79dee558128a9ed41a2a0a7664227363e43cb9c54485` | `6fcbe7c3a809` |
| 13 | ANSWER-CHECK-3 | unchanged, `slice-patches/` | `f255823de046f07acd03f92394775b9c09f37c5dba7215e2571c8c1609cfc2c6` | `2f3924e885da` |
| 14 | ANSWER-CHECK-4 | unchanged, `slice-patches/` | `dc3352d3ea77279710bf732529a3e59325bc4d0cb7f6afdeb87daf0ec0b1a4e1` | `8e90a2637eeb` |
| 15 | ANSWER-CHECK-5 | unchanged, `slice-patches/` | `c2ec15b00235b210fab9d529d255e7e13b79e718fa6a50014831ae237115ac9e` | `943eec0420bd` |
| 16 | ANSWER-CHECK-6 | unchanged, `slice-patches/` | `8f3d38ba48b2ebcf04bbbde70f75d4efa15572fd412117f82469555117d05bcc` | `b06f5e16ec2c` |
| 17 | ANSWER-CHECK-7 | unchanged, `slice-patches/` | `e7fdb9e60646c35cb0ec35cf713d3ef9f0b05dc590c647b4a32c14ffd6c35892` | `5cc6bb873ce5` |
| 18 | ANSWER-CHECK-8 | unchanged, `slice-patches/` | `a87985795e4464cf27c4398f8a4c2439579fa33e4cab9f53385ce2d11fa99016` | `bf91e5e4a98b` |
| 19 | ANSWER-CHECK-9 | unchanged, `slice-patches/` | `946e4a7e76122409d4625decfc767cb5af2279ee013a6db7a1e290ddc04746c7` | `e1232cc697f9` |
| 20 | ANSWER-CHECK-10 | unchanged, `slice-patches/` | `c6c0364ecce2120943c4dce76feb1f129b0e33114f86010e92d94814bd16caf9` | `2016eafcb3a9` |
| 21 | CARDS-SMALL-VALUES | unchanged, `slice-patches/` | `4bc9169d47b61032a9e51f115f71c2c0ba397fe9c1a7f5509f4debf2533d1a47` | `c24ae26021cf` |

**Five are cut again.** Against the cuts made earlier on 24 December, only records differ.

**Against the cut audit ten had first taken (`c9351909dc35`), TEST-QUESTIONS-APART-3 has one more program line**, in `functions/lib/studentKeptRecords.js`: the log entry for removing old Test questions is not about a student. It also has one count in a test and a note. Audits four and ten have both read it and take it. An earlier version of this page said "records only", which was wrong for that patch.

- TEST-QUESTIONS-APART-2: two ledger lists, and `docs/commercial/data-map.md`, written again by its own script because #988 also adds a collection.
- TEST-QUESTIONS-APART-3: three ledger lists. TEST-QUESTIONS-APART-4: two.
- PROVIDER-MOVE: three ledger lists (`authoringFunctions.js`, `entry.js`, `lib/assignmentAi.js`).
- LESSON-LINKS: two ledger lists.

**Tests removed: none.** TEST-QUESTIONS-APART-2 renames four tests in `sharedBankRules.test.mjs`, which now check three collections and not two. The other twenty remove no test name.

**Full run on the end tree `c24ae26021cf`: clean** (24 December). 23,418 tests, 23,416 pass, 0 fail, 2 skipped. With the emulator: My Math Path 53 of 53, callable isolation 5 of 5, rules 481 of 481, challenge finish 754 of 754, callable boundaries 152 of 152, student deletion 78 of 78. Ledger 0 after each, lint 0, build 0. The browser drivers were not run here.

**Audits:** ten takes all 21, and four takes TEST-QUESTIONS-APART-2, -3 and -4. Both waited only for this run. Those three go in one pull request.

**Next:** TEST-QUESTIONS-APART lands right after #974, which is a real join (`PathCoverageAudit.jsx`, `rolePolicy.test.mjs`). It is cut when the integrator calls that base, and audit ten reads it. The eighteen are line 5 of the priority list.

#934 is not in the base. Every switch is off.
