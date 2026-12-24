# All 21 patches on main after polish set A (24 December)

**Base:** tree `3641bbfb520f`: main `8397800f1`, then #990, #991, #992, LATE-ANSWERS-ON-RESULTS, #955, #960, #962 and polish set A. Every tree on the way is the one the integrator gave.

| Order | Patch | File | sha256 | Tree after it |
| --- | --- | --- | --- | --- |
| 1 | TEST-QUESTIONS-APART-2 | **cut again**, this folder | `f9d05a6d0751842ce25dd04d98b2ff91bc00254ef86afcdd83b21a78d0e4b650` | `e28789df918d` |
| 2 | TEST-QUESTIONS-APART-3 | **cut again**, this folder | `a390cf10a5cc02a1d559917c5552f8599e8b54183ca9d9b3fba348782795bb67` | `e6f2344f64d9` |
| 3 | TEST-QUESTIONS-APART-4 | **cut again**, this folder | `bf9d317e89d4f2b46c7a2e42d9514ac9e722435391e00e85e43adc33fc63bbee` | `5c68f777e7c5` |
| 4 | PROVIDER-MOVE | **cut again**, this folder | `dae9e8423e8bf270fdd76ec8c78e470caf0199606a3bb1e1b737081ec65e2bb2` | `6fddcea4cdd0` |
| 5 | LESSON-LINKS | **cut again**, this folder | `6afb6e236266a70d5c80f3818ee4ef10fd409e59558e6f2ea65c398cbc76b3c7` | `ad84d274a69d` |
| 6 | INSTRUCTION-ALARMS | unchanged, `slice-patches/` | `3cb53d5aba292b1348d477a0a8e825dc7fe7048d3f3db8b47256e9c54ef1fd8b` | `32f44223c507` |
| 7 | TEST-NETWORK-GUARD | unchanged, `slice-patches/` | `70f96d8e281f197122f63ac8855c76acc7dab43fdc87212c11ab4d96f48ad645` | `9245f7a58ad5` |
| 8 | AUTHORING-CARDS | unchanged, `slice-patches/` | `128a482e4a7e199e1727498064d82941ff1160fd4bed65c2efde435f730ab3b8` | `7a16ccf3fe66` |
| 9 | CARDS-CORRECTIONS | unchanged, `slice-patches/` | `a1ba7488203661ccec23acfdfbb6423b3b1f44f58435e2b0cb24af8ba1c855d1` | `94d501438a14` |
| 10 | ANSWER-CHECK | unchanged, `slice-patches/` | `97d5c7d44137645b7571e97c642c70208563e024bf29a601dcfaba6b2a29407b` | `c178bf27bd72` |
| 11 | ANSWER-CHECK-2 | unchanged, `slice-patches/` | `9134298edc59916e28eeb143386eb6edaa015864d7e9228010732ed344f70d57` | `06bde838a90c` |
| 12 | CARDS-PREDICT | unchanged, `slice-patches/` | `56cb68c043c7850af5ac79dee558128a9ed41a2a0a7664227363e43cb9c54485` | `15ce0808d89c` |
| 13 | ANSWER-CHECK-3 | unchanged, `slice-patches/` | `f255823de046f07acd03f92394775b9c09f37c5dba7215e2571c8c1609cfc2c6` | `79bda257a04f` |
| 14 | ANSWER-CHECK-4 | unchanged, `slice-patches/` | `dc3352d3ea77279710bf732529a3e59325bc4d0cb7f6afdeb87daf0ec0b1a4e1` | `1bff60c4b413` |
| 15 | ANSWER-CHECK-5 | unchanged, `slice-patches/` | `c2ec15b00235b210fab9d529d255e7e13b79e718fa6a50014831ae237115ac9e` | `7e33de2a3c2a` |
| 16 | ANSWER-CHECK-6 | unchanged, `slice-patches/` | `8f3d38ba48b2ebcf04bbbde70f75d4efa15572fd412117f82469555117d05bcc` | `62c058024266` |
| 17 | ANSWER-CHECK-7 | unchanged, `slice-patches/` | `e7fdb9e60646c35cb0ec35cf713d3ef9f0b05dc590c647b4a32c14ffd6c35892` | `ecc1d67e201b` |
| 18 | ANSWER-CHECK-8 | unchanged, `slice-patches/` | `a87985795e4464cf27c4398f8a4c2439579fa33e4cab9f53385ce2d11fa99016` | `0dcb14eb8978` |
| 19 | ANSWER-CHECK-9 | unchanged, `slice-patches/` | `946e4a7e76122409d4625decfc767cb5af2279ee013a6db7a1e290ddc04746c7` | `588368524458` |
| 20 | ANSWER-CHECK-10 | unchanged, `slice-patches/` | `c6c0364ecce2120943c4dce76feb1f129b0e33114f86010e92d94814bd16caf9` | `0d0617c7e1d5` |
| 21 | CARDS-SMALL-VALUES | unchanged, `slice-patches/` | `4bc9169d47b61032a9e51f115f71c2c0ba397fe9c1a7f5509f4debf2533d1a47` | `987c43dcb341` |

**Five are cut again, in records only.** Code, tests and notes add and remove the same lines as before.

- TEST-QUESTIONS-APART-2: two ledger lists, and `docs/commercial/data-map.md`, written again by its own script because #988 also adds a collection.
- TEST-QUESTIONS-APART-3: three ledger lists. TEST-QUESTIONS-APART-4: two.
- PROVIDER-MOVE: three ledger lists (`authoringFunctions.js`, `entry.js`, `lib/assignmentAi.js`).
- LESSON-LINKS: two ledger lists.

**Tests removed: none.** TEST-QUESTIONS-APART-2 renames four tests in `sharedBankRules.test.mjs`, which now check three collections and not two. The other twenty remove no test name.

**Checks here:** ledger 0 after each, lint 0, 1,779 of 1,779 tests in the 178 nearest files. **No full run on these trees.** The nearest is `f37f1bf6f61c` (`slice-patches/trial/`), clean, before #991, #992, LATE-ANSWERS-ON-RESULTS and set A were in the order.

#934 and #961 are not in the base. Every switch is off.
