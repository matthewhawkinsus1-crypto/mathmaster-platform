# READY ON MAIN (built-in AI lane)

Cut on `main` `ec2d0ec5700a` (tree `0147c2c7e2c7`), 25 December. The files are the ones the audits took; they apply unchanged.

## One mend on top of #1013: EXACT-ENDS

The lesson answer check wrote an end such as 11/3 as 3.6667. The marking rightly refuses that, so a good question was reported as unusable. Students were always marked rightly, and no bad question got through. Nothing loads the check yet.

| File | sha256 | Base | Tree after it |
| --- | --- | --- | --- |
| `slice-patches/EXACT-ENDS.patch` | `9f9ef8081877742838ff610a600b8e312211cd3398228f182f2bf59eca75b2a8` | `6a770f227557` on `claude/pr-approved-set-25-december` (#1013) | `50d2cb61c73f` |

- **Reproduced first:** 674 of 2,000 made-up one-sided inequalities were refused. So were 283 of 600 with two ends or an absolute value, and 306 of 600 absolute value **equations**. The equations are a second fault of the same kind, in how a candidate is named. After the mend: none of 7,400.
- **The other five files:** `lessonHalfPlanes`, `lessonPolynomials`, `lessonSecondWay`, `lessonBoxes` and `lessonRadicals` do not round this way. They needed no change. About 5,000 made-up questions through the systems, half planes, roots and polynomial divisions gave no wrong refusal. `lessonBoxes` was read, not run over made-up questions.
- **Tests:** 563 made-up questions, and one that a key of 3.6667 is still refused. Putting back the low end, the high end or the candidate, one at a time, turns a test red. Putting back the rounded inequality in words does not, because the marking takes a rounded one there.
- Switch ledger from `main` in one step: exit 0. Lint 0. Build 0. The document and ledger tests: 2,345 of 2,345. The CI job `polish-screens`: 58 of 58. Lint, build, the document tests and `polish-screens` ran on the commit before the base (`3ddc815015ae`); the base differs from it by one line of one emulator test. The ledger and the answer check tests ran on the end tree itself.
- **The owner's yes: to be asked by number. Audit ten: TAKE.**
- Best placed inside #1013, where nothing more is owed. As its own pull request after #1013 it needs 4 ledger records first.
- Still to do, and there before this patch: `|x - 2| <= 0` (answer x = 2) is reported as unusable. No wrong question gets through by it.

## Set 1: secure Test questions stay out of practice and live games

One pull request, three commits, in this order. **The owner's yes: Q326** (merge only; release, import and the button are each their own yes). **Audits four and ten: TAKE.**

| Order | File | sha256 | Tree after it |
| --- | --- | --- | --- |
| 1 | `slice-patches/after-set-a/TEST-QUESTIONS-APART-2.patch` | `f9d05a6d0751842ce25dd04d98b2ff91bc00254ef86afcdd83b21a78d0e4b650` | `612637dac7e6` |
| 2 | `slice-patches/after-set-a/TEST-QUESTIONS-APART-3.patch` | `a390cf10a5cc02a1d559917c5552f8599e8b54183ca9d9b3fba348782795bb67` | `c90d7d060e20` |
| 3 | `slice-patches/after-set-a/TEST-QUESTIONS-APART-4.patch` | `bf9d317e89d4f2b46c7a2e42d9514ac9e722435391e00e85e43adc33fc63bbee` | `268e92a689ac` |

It does not need #974. #974 clashes with `main` by itself and needs its own join; whichever goes second joins `PathCoverageAudit.jsx` and `rolePolicy.test.mjs`. Deploy, when the owner says so: database rules, Functions, then Hosting. **Nobody imports new Test numbers before that release.**

## Set 2: the eighteen AI patches, every switch off

**The owner's yes: Q341, Q383 and Q423** (merge only; each switch, the key and each release are their own yes). **Audit ten: TAKE on all eighteen.** Line 5 of the priority list.

| Order | File | sha256 | Tree after set 1 | Tree without set 1 |
| --- | --- | --- | --- | --- |
| 1 | `slice-patches/after-set-a/PROVIDER-MOVE.patch` | `dae9e8423e8bf270fdd76ec8c78e470caf0199606a3bb1e1b737081ec65e2bb2` | `5c8c1bb55899` | `a7fe62e51ae0` |
| 2 | `slice-patches/after-set-a/LESSON-LINKS.patch` | `6afb6e236266a70d5c80f3818ee4ef10fd409e59558e6f2ea65c398cbc76b3c7` | `df12237d706c` | `14fb98df0b40` |
| 3 | `slice-patches/INSTRUCTION-ALARMS.patch` | `3cb53d5aba292b1348d477a0a8e825dc7fe7048d3f3db8b47256e9c54ef1fd8b` | `e7012ce5dbab` | `818b446f702b` |
| 4 | `slice-patches/TEST-NETWORK-GUARD.patch` | `70f96d8e281f197122f63ac8855c76acc7dab43fdc87212c11ab4d96f48ad645` | `edcf5a112646` | `d8f99eee6b7a` |
| 5 | `slice-patches/AUTHORING-CARDS.patch` | `128a482e4a7e199e1727498064d82941ff1160fd4bed65c2efde435f730ab3b8` | `1093a6f25429` | `aab6b77ced78` |
| 6 | `slice-patches/CARDS-CORRECTIONS.patch` | `a1ba7488203661ccec23acfdfbb6423b3b1f44f58435e2b0cb24af8ba1c855d1` | `70aa258db00f` | `96aab9f66ee4` |
| 7 | `slice-patches/ANSWER-CHECK.patch` | `97d5c7d44137645b7571e97c642c70208563e024bf29a601dcfaba6b2a29407b` | `92a485a8ea86` | `4ec96cc4b4f9` |
| 8 | `slice-patches/ANSWER-CHECK-2.patch` | `9134298edc59916e28eeb143386eb6edaa015864d7e9228010732ed344f70d57` | `6832e35eb7f9` | `39cb429e9d6e` |
| 9 | `slice-patches/CARDS-PREDICT.patch` | `56cb68c043c7850af5ac79dee558128a9ed41a2a0a7664227363e43cb9c54485` | `806430be7d8a` | `6d5d3802cf0f` |
| 10 | `slice-patches/ANSWER-CHECK-3.patch` | `f255823de046f07acd03f92394775b9c09f37c5dba7215e2571c8c1609cfc2c6` | `5c65f7ba13fb` | `2a74b58af955` |
| 11 | `slice-patches/ANSWER-CHECK-4.patch` | `dc3352d3ea77279710bf732529a3e59325bc4d0cb7f6afdeb87daf0ec0b1a4e1` | `0b279d9b9bcf` | `859d5d7427d3` |
| 12 | `slice-patches/ANSWER-CHECK-5.patch` | `c2ec15b00235b210fab9d529d255e7e13b79e718fa6a50014831ae237115ac9e` | `23c86fcaa9ad` | `01cbc4572b0b` |
| 13 | `slice-patches/ANSWER-CHECK-6.patch` | `8f3d38ba48b2ebcf04bbbde70f75d4efa15572fd412117f82469555117d05bcc` | `2e509ea5889b` | `b2989b3a3532` |
| 14 | `slice-patches/ANSWER-CHECK-7.patch` | `e7fdb9e60646c35cb0ec35cf713d3ef9f0b05dc590c647b4a32c14ffd6c35892` | `1b631df2f0ed` | `f4b9999e41ec` |
| 15 | `slice-patches/ANSWER-CHECK-8.patch` | `a87985795e4464cf27c4398f8a4c2439579fa33e4cab9f53385ce2d11fa99016` | `b931797b9212` | `74e6d75e5685` |
| 16 | `slice-patches/ANSWER-CHECK-9.patch` | `946e4a7e76122409d4625decfc767cb5af2279ee013a6db7a1e290ddc04746c7` | `9bf522959c4f` | `fca97acc6eee` |
| 17 | `slice-patches/ANSWER-CHECK-10.patch` | `c6c0364ecce2120943c4dce76feb1f129b0e33114f86010e92d94814bd16caf9` | `392236226793` | `5b931b5fc526` |
| 18 | `slice-patches/CARDS-SMALL-VALUES.patch` | `4bc9169d47b61032a9e51f115f71c2c0ba397fe9c1a7f5509f4debf2533d1a47` | `24a90f937eb4` | `8afd36811b92` |

## Checks

The ledger is measured on the end tree `24a90f937eb4` (both sets). The other checks ran on the same patches over `bbd2fce5a9fd` (end tree `3692da905215`), before #1006 merged. #1006 shares no file with them.

- The CI job `polish-screens`, every step run here: 54 of 54.
- Switch ledger from `main` over the whole set in one step: exit 0. Set 1 alone: exit 0. Set 2 alone: exit 0. Nothing without a box.
- Emulator: My Math Path 53 of 53, callable isolation 5 of 5, rules 481 of 481, callable boundaries 152 of 152, student deletion 78 of 78.
- 1,823 of 1,823 tests in the nearest files, lint 0. No test name lost; four are renamed.
- The last full run was on `c24ae26021cf`, before #996 to #1004 were on `main`: clean, 23,418 tests. No program line of mine has changed since, so there is no new full run.

## To know

- `AUTHORING_CARDS` stays off until the small-value marking fixes (bridge, sequence and the eight more tools) are released. The cards need no line for those eight tools: the marking itself is mended.
- Nothing has ever been sent to Anthropic from these patches.
- **Claims: none beyond EXACT-ENDS above.**
