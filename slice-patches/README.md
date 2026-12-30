# Patches from the content fixes lane

**Newest: [on-launch](on-launch/README.md)**, PR-10 to PR-12 and the grade 6 to 8 hints on the launch line. It replaces their rows below. PR-8, PR-9 and PR-13 are on main ([on-62ee0030](on-62ee0030/README.md)).

Each patch is a plain `git diff --binary`: apply it with `git apply --index` on the base named here. The tree is what you should have afterwards.

**Gated** means the full platform run, lint, build, first load and ledger are green for it. **Not yet gated** means those runs are still to come, and the patch may change if one goes red; its sha256 here changes with it. Audits may read either.

Each patch's ledger is exact on its own base. Put several in one pull request and the ledger wants one new set of records for them, as CONTENT-FIXES-1-MARKING-COMBINED has. Ask this lane for that file.

| Patch | Base | Commit in my checkout | Tree | sha256 | State | Delivery note |
|---|---|---|---|---|---|---|
| `ADDITIVE-INVERSE-QUESTION.patch` | main `870b3d781` | `14c48915a` | `dc2dc0b78` | `fbce7ccd241612d3e679f994fc9d89ca159fae5019184a299a2acba6c35b71a6` | gated; passed by audit ten | `docs/plans/additive-inverse-question.md` |
| `CONTENT-FIXES-1-MARKING-COMBINED.patch` | main `3c11bfcef` | `ab7428719` | `c929304be` | `60529ff86602c72b14562178a66a036c79860f388203ec4ea1f8bde241fe88b2` | the three parts are gated and passed by audit six; this tree has its ledger and 238 tests | `docs/plans/content-fixes-1-marking-combined.md` |
| `CONTENT-FIXES-1-LESSON-MARKING.patch` | main `4d3a1e29f` | `5b504088a` | `511a8a15c` | `5631867f97b1576450f8c7248f3c1363917a1fa908998b59e1c60bbc49a5a481` | gated | `docs/plans/content-fixes-1-marking.md` |
| `CONTENT-FIXES-1-PATH-MARKING.patch` | `CONTENT-FIXES-1-LESSON-MARKING` (`5b504088a`) | `3a3e79b3e` | `347418972` | `6be120570aeca624cfcac29f6f476484adabfdb6ebbf440c7481b837a06e6087` | gated | `docs/plans/content-fixes-1-path-marking.md` |
| `CONTENT-FIXES-1B-GRAPH-ESTIMATES.patch` | `CONTENT-FIXES-1-PATH-MARKING` (`3a3e79b3e`) | `d53583fbf` | `7572a17ad` | `98900d42b918de93ea77188a55d892ff58a9e51f4387d1b0b8ce704f06615e9e` | gated | `docs/plans/content-fixes-1b-graph-estimates.md` |
| `CONTENT-FIXES-2-COURSE.patch` | `CONTENT-FIXES-1B-GRAPH-ESTIMATES` (`d53583fbf`) | `cd85b1aa2` | `9a4e568d9` | `70b131577ec053eb414b114cf1948e99a8af7bb05583d70e3073c205745c4f5e` | gated | `docs/plans/content-fixes-2-course.md` |
| `SYSTEMS-3X3-LESSON.patch` | main `32a5b9bb4` | `d5181292f` | `1b973d894` | `968f4b89dca55ff7c1371e2fb6d2e2e3de7e9bd57d43cc376578953981a27d70` | gated | `docs/plans/systems-3x3-lesson.md` |
| `LESSON-FILES-NO-DISTRICT-NAME.patch` | `SYSTEMS-3X3-LESSON` (`d5181292f`); it also applies on main alone | `642956b13` | `77235d645` | `33f5b29051bcf1349d39b6fe309d8a98139a955a36bff7468b7971c3cf83f95a` | gated | `docs/plans/lesson-files-no-district-name.md` |
| `SYSTEMS-3X3-LESSON-TEST.patch` | `LESSON-FILES-NO-DISTRICT-NAME` (`642956b13`); it needs only `SYSTEMS-3X3-LESSON` | `db50150f5` | `c7aefb062` | `f93f0a3a613481b78f49d53abd94ef521f5c2b198f13aba498f63a373f51a03a` | test file only; gated | `docs/plans/systems-3x3-lesson-test.md` |
| `CONTENT-FIXES-3-WORDING.patch` | `CONTENT-FIXES-2-COURSE` (`cd85b1aa2`) | `dea1474e3` | `f03cd40c3` | `e6867112f622669cbdf29d5bea1469c33f8952402f0fc1e7643c98cbaec4a48c` | gated | `docs/plans/content-fixes-3-wording.md` |
| `CONTENT-FIXES-4-EXPLANATIONS.patch` | `CONTENT-FIXES-3-WORDING` (`dea1474e3`) | `9fb3b3740` | `b45030837` | `fe6c079eb7ba0f347580664ede1945aaeb225b12677fb6c22adfce705ca3e5ce` | gated | `docs/plans/content-fixes-4-explanations.md` |
| `CONTENT-FIXES-5-TAGS.patch` | `CONTENT-FIXES-4-EXPLANATIONS` (`9fb3b3740`) | `8747e2944` | `4cf852f9c` | `9f0936baad55bea64b327faa61978bf4e00b535039b1c4f060abe7130a9e9c71` | gated | `docs/plans/content-fixes-5-tags.md` |
| `CONTENT-FIXES-2-EXAM.patch` | `CONTENT-FIXES-5-TAGS` (`8747e2944`) | `e950912d9` | `986374b6a` | `55da3012f0787711dc034f6eee8328c87b580ba96121073703fdad51607ec652` | gated | `docs/plans/content-fixes-2-exam.md` |
| `CONTENT-FIXES-3-TO-5-EXAM.patch` | `CONTENT-FIXES-2-EXAM` (`e950912d9`) | `11f6f7968` | `c10508885` | `d12a05502937357b9912a677717593029461c895ddcb391bb3027e21c9e48e97` | gated | `docs/plans/content-fixes-3-to-5-exam.md` |
| `CONTENT-FIXES-6-OWN-POINT.patch` | `CONTENT-FIXES-3-TO-5-EXAM` (`11f6f7968`) | `5d8317f20` | `ef4c75f09` | `e163e8e30a122cfbee4cd43b91a23022c231dad11a9798f1f941a8925cc27fcc` | gated | `docs/plans/content-fixes-6-own-point.md` |
| `CONTENT-FIXES-7-AXIS-STEPS.patch` | `CONTENT-FIXES-6-OWN-POINT` (`5d8317f20`) | `db9dee346` | `681a4dfaa` | `7636f45679b1da69538a98033e55f70bd9b9bf0d51fd68587372719316715fa1` | gated | `docs/plans/content-fixes-7-axis-steps.md` |
| `CONTENT-FIXES-8-ROW-ORDER.patch` | `CONTENT-FIXES-7-AXIS-STEPS` (`db9dee346`) | `be6090aa2` | `ecadb00e6` | `15c990d873d08fb54ca65c38a33257bcdd4218cb497266df68840156e3262621` | gated | `docs/plans/content-fixes-8-row-order.md` |
| `CONTENT-FIXES-9-HINTS-ALGEBRA.patch` | `CONTENT-FIXES-8-ROW-ORDER` (`be6090aa2`) | `2e1ba3666` | `b5aad766c` | `fe41a86407b3093cdd3c49169d057123b41e8e9f2d85e0ea11f234e89ebbbc4a` | gated | `docs/plans/content-fixes-9-hints-algebra.md` |
| `CONTENT-FIXES-10-HINTS-ACT-TSIA2.patch` | `CONTENT-FIXES-9-HINTS-ALGEBRA` (`2e1ba3666`) | `7b4485f5c` | `ce967ee5f` | `a208902aa63f5822f41a94000daf8e8a08e55a64e574b9647195ae59aa338c49` | gated | `docs/plans/content-fixes-10-hints-exams.md` |
| `CONTENT-FIXES-11-HINTS-SAT-1.patch` | `CONTENT-FIXES-10-HINTS-ACT-TSIA2` (`7b4485f5c`) | `a651dee55` | `4cd1cc8f7` | `01c1708596c0b7d890e8afe691b92c0094b4eef5d32c51f6978434449eb07d42` | gated | `docs/plans/content-fixes-10-hints-exams.md` |
| `CONTENT-FIXES-11-HINTS-SAT-2.patch` | `CONTENT-FIXES-11-HINTS-SAT-1` (`a651dee55`) | `e3fe455f8` | `b31e52248` | `fa018c109685a854715c0e0177c8e3286e9ca7a0698bac861e2a97eb88ecb869` | gated | `docs/plans/content-fixes-10-hints-exams.md` |
| `CONTENT-FIXES-11-HINTS-SAT-3.patch` | `CONTENT-FIXES-11-HINTS-SAT-2` (`e3fe455f8`) | `38b83b530` | `61bf28aa9` | `1e028b0f60e2d46c72f0c9905eef34f09d478077ddb95d5fa3b3dac4cf717ef8` | gated | `docs/plans/content-fixes-10-hints-exams.md` |
| `CONTENT-FIXES-11-HINTS-SAT-4.patch` | `CONTENT-FIXES-11-HINTS-SAT-3` (`38b83b530`) | `84bbf02ce` | `470fb98b1` | `e2e21190bdd48d7974061ca559d6279074847d05e5fff85076c2331bd99bcb02` | gated | `docs/plans/content-fixes-10-hints-exams.md` |
| `CONTENT-FIXES-11-HINTS-SAT-5.patch` | `CONTENT-FIXES-11-HINTS-SAT-4` (`84bbf02ce`) | `a9d5fd1ef` | `698360528` | `551ab87b8dbf9d1d715391b23ec330737f9645e725704d2c6d2962051cdcb1c7` | gated | `docs/plans/content-fixes-10-hints-exams.md` |
| `CONTENT-FIXES-12-NUMBERS.patch` | `CONTENT-FIXES-11-HINTS-SAT-5` (`a9d5fd1ef`) | `5f31f694e` | `d798d9718` | `805410aeafb7861f68bf7b9e3033459daf4aa5fa44cc0077c9d8a2c2b9ebd195` | gated | `docs/plans/content-fixes-12-numbers.md` |
| `CONTENT-FIXES-13-EMPTY-BOXES.patch` | `CONTENT-FIXES-12-NUMBERS` (`5f31f694e`) | `3d705352a` | `426fd3b94` | `5f488a4d487262f088c46cef7f4fc185eefe77f7cd92d01f2904212a08aecc86` | gated | `docs/plans/content-fixes-13-empty-boxes.md` |
| `CONTENT-FIXES-14-TOOL-TESTS.patch` | `CONTENT-FIXES-13-EMPTY-BOXES` (`3d705352a`) | `145d09011` | `dbbc2e6c4` | `5fd4ec307badf068dc962f5cabae1bcf9886e6e8492e0d18ddf27c5a644bb21f` | tests only; gated; passed by audit ten | `docs/plans/content-fixes-14-tool-tests.md` |
| `CONTENT-FIXES-15-MARKED-POINT.patch` | `CONTENT-FIXES-14-TOOL-TESTS` (`145d09011`) | `af458f042` | `5ad87d239` | `b17f68882a362cf9d5b9ae178e5f3b7ab14d3bbfafeda53cfcf361925213237d` | gated; passed by audit ten | `docs/plans/content-fixes-15-marked-point.md` |
| `CONTENT-FIXES-16-HINT-WORDS.patch` | `CONTENT-FIXES-15-MARKED-POINT` (`af458f042`) | `ab265828f` | `fcce8f2f5` | `67dce39eb36208f2633765be5bc4a5e41b63dbae390b9608ea8b57de511d1337` | gated by the run on PR-8; passed by audit eight | `docs/plans/content-fixes-16-hint-words.md` |
| `HINTS-GRADES-6-TO-8-1.patch` | `CONTENT-FIXES-8-ROW-ORDER` (`0fee722e9`) | `6d4040013` | `f18f6d013` | `00d4858859aeacb2fd40366d7f3939cb0f5d000c45942b31799099c2401d2a4f` | will be cut again on the new patch 3 | `docs/plans/hints-grades-6-to-8.md` |
| `HINTS-GRADES-6-TO-8-2.patch` | `HINTS-GRADES-6-TO-8-1` (`6d4040013`) | `1db7e906b` | `cdf6d680a` | `08c66bc240262c3afb2c2fd1c3af642f289121c76c162894a3d8371f7f370723` | will be cut again on the new patch 3 | `docs/plans/hints-grades-6-to-8.md` |
| `HINTS-GRADES-6-TO-8-3.patch` | `HINTS-GRADES-6-TO-8-2` (`1db7e906b`) | `3348516f5` | `c8f2a9a76` | `bf83e5865e2a5a68104d3dfc95875d22402b30a7c7b327dd4fa27fa49bcc0de5` | will be cut again on the new patch 3 | `docs/plans/hints-grades-6-to-8.md` |
| `HINTS-GRADES-6-TO-8-4.patch` | `HINTS-GRADES-6-TO-8-3` (`3348516f5`) | `29a597d81` | `33fdd660b` | `234b86aaeca4aa936f8f1d72015af416f19ecccedd2d64ce1b777aa9425f3e0c` | will be cut again on the new patch 3 | `docs/plans/hints-grades-6-to-8.md` |
| `HINTS-GRADES-6-TO-8-5.patch` | `HINTS-GRADES-6-TO-8-4` (`29a597d81`) | `e6eebeae5` | `c553676e7` | `b86b23788f2049698eafa22d551479d67d03e2e443e205002c67ea366bd86ac7` | will be cut again on the new patch 3 | `docs/plans/hints-grades-6-to-8.md` |
| `HINTS-GRADES-6-TO-8-6.patch` | `HINTS-GRADES-6-TO-8-5` (`e6eebeae5`) | `49b31cc72` | `c1f0cc4a6` | `9a4c09dbaa7be28c7ee883b9fef831e710b293b4267f3ea9f190c814f60b3622` | will be cut again on the new patch 3 | `docs/plans/hints-grades-6-to-8.md` |

## The same patches, cut for pull requests

Apply these in this order on `main` `5e709c6d2`. The trees from PR-2 on are the ones you get from there. On that `main`, PR-1 gives `569ba791c` and its fix `0ebe2423a`; the table shows PR-1 on its first base (`06dfdc163` with pull request 931) and the fix on 941's head. Each holds the same questions as the patches named, with one set of ledger records and the Path release identity rebuilt. If `main` changes a bank or the release identity first, they need a new cut.

| File | Holds | Commit | Tree | sha256 |
|---|---|---|---|---|
| `PR-1-MARKING.patch` | 1-MARKING-COMBINED | `bb339bd68` | `34cc6e751` | `f0c1b85d7a17996eb1d6ca709763832f80b21a57cfcabf63e59f7f438f52eaed` |
| `PR-1-FIX-RECORD.patch` | one commit for pull request 941, on its head `4242f0328` | `25c9ea58a` | `f63c0e9b5` | `24b1162daedc4aee085dcbd035ef2ec0b6d142a1efccda215a04f8484d430115` |
| `PR-2-COURSE.patch` | 2-COURSE | `8b9f11a27` | `07f42033f` | `09fce046389962c970b7786884e812b17613ee8532f80f796aa4fb941649ca25` |
| `PR-3-WORDING-AND-EXPLANATIONS.patch` | 3-WORDING and 4-EXPLANATIONS | `ed6e6b603` | `9dcac56f5` | `be117d605e63a9669610d80561df2458890e10d441ed28bb692db95bab8b2c6e` |
| `PR-4-TAGS.patch` | 5-TAGS | `3b416acc1` | `3c9616773` | `d2e6c769c2d06a2fa7fbb23406152f57f18f4a619092c1f1eb748fdf07a107e8` |
| `PR-5-TEST-PREP.patch` | 2-EXAM and 3-TO-5-EXAM, which have to land together | `3da5c2792` | `c5de64208` | `3b344eb0a0f760a8d8ff0f99037fe16900176247f6a1b1b6d9298bfd5b97eee0` |
| `PR-6-TOOLS.patch` | 6-OWN-POINT, 7-AXIS-STEPS, 8-ROW-ORDER, 14-TOOL-TESTS and 15-MARKED-POINT, without the hint patches | `7c6ebf884` | `4f63d0ec3` | `a7454dce8fd116f21a9babc0ffbc8bc6d13f1a525cf686811d3ced321b10e3a8` |
| `PR-7-HINTS.patch` | 9-HINTS-ALGEBRA, 10-HINTS-ACT-TSIA2, 11-HINTS-SAT-1 to 5 and 16-HINT-WORDS | `c46da1f7d` | `37914fcad` | `63d197397cf1cbc27267923ff4ee3703034fb8dbd2b386a79b9e1b9968db462c` |
| `PR-8-NUMBERS-AND-BOXES.patch` | 12-NUMBERS and 13-EMPTY-BOXES | `71db33a77` | `84964d12a` | `9e3157ab3827439ff37d7935d64ca324dbed21ed01e51441e891f3cf3aed2496` |
| `PR-9-FRACTION-FACTORS.patch` | a growth or decay factor as a fraction or to two decimal places; on PR-8 | `cf14d4f10` | `c59e4fd1a` | `46be2769f9d4725e20f987e3575194549e113bdd5aa9a1b04436d0c75fe02de2` |
| `PR-10-VERSION-OFF-MARK.patch` | the mark that turns off one version; on PR-9 | `b7a39c298` | `11f3248e1` | `2870a369ce2dd8fa7e7bc390441327366df8551e2cabdb05bf685a6c2a00924f` |
| `PR-11-ALGEBRA-2-BASES.patch` | 12 Algebra II versions, off; on PR-10 | `d5ab76b57` | `608184907` | `2dd30d861e658e714f342874b53972d8fc11c60ac5ed8ec2a86c635fb794be36` |
| `PR-12-ALGEBRA-1-PARTS.patch` | 26 Algebra I versions, off; on PR-11 | `5daefad8b` | `5454c5230` | `3a6378569178eb6f5eb346b2e5e74eaf6cecda639e827f9d3dcb070b323e2bc6` |
| `PR-13-FACTORED-AND-ZERO.patch` | two factoring keys and three zero draws; on PR-12 | `761e8862b` | `b6440ba6f` | `8b3f10e598ad5f5c826683d449995ce5a385412ac341a9fe31ae68ed62b10572` |

**PR-3 was cut again.** Its first cut, `c35b4dc3fc75`, must not land. In the Absolute Value Transformations Bridge lesson, practice question 8 gives each student their own numbers, but the worked answer was written for one set. It was wrong for 33 of 40 students. Audit two found it. PR-7 was cut again too, for line positions only; PR-4, 5, 6 and 8 are the same files. `CONTENT-FIXES-4-EXPLANATIONS` in the first list still has the fault: land PR-3, not that file.

**Files 4, 5 and 7 were cut again on 23 December, and file 1 has a fix commit.** A test that runs only against an emulator (`answerFormKeyServerUnchanged`) keeps a stored copy of one lesson and a recording of what four server calls answer, write and read with it. These files correct that lesson, and another test makes the stored copy follow. The recording had not followed. It does now. On the code before the answer-form check (`cbd6565cf^`) and on today's code, the recordings are the same, byte for byte. Against the old recording, files 1 and 4 change only the fingerprints of the stored lesson. Files 5 and 7 also correct question 14, which the test sends, so the `planHash` in the answers and the fingerprints of the version event and the repair history change too. Audit ten takes the fix and all three recordings. The trees from PR-2 on are now on `main` `5e709c6d2` with file 1 and its fix.

**PR-8 was cut again on 23 December, to land after the tool-sample lane's patch 14.** The two edit one test file, `algebra1Module3InequalityLessons.test.mjs`. Only that file differs from the cut before (`478eb597102b`): it now reads the example above a box, as patch 14 shows it. PR-8's tree in the table is on `main` `0d0883f23` with files 1 to 7 and patch 14 (`1f2faadd45e9`), whose tree is `33b442481`. A full run on it is clean: 22,698 tests, 22,696 pass, 0 fail, 2 skipped as on `main`; lint, build, first load and ledger too. The three emulator suites that use lessons or Path banks (callable boundaries, Path release, My Math Path) pass, 124 of 124. Audit ten takes it.

**Gates.** On the tree of the PR-8 before that cut (`d319e6020`), which holds all eight files and the fix, on `main` `5e709c6d2`:

- `npm run -s test:platform`: 22,622 tests, 22,620 pass, 0 fail, 2 skipped as on `main`.
- Every other test command of `full-platform-suite.yml`, the emulator suites included: 38 commands, 1,654 tests, 0 fail. They ran on the same tree without the last comment in file 5.
- Lint and build exit 0, and first load is within the baseline.
- The ledger exits 0 for each file on the one before it.

The browser suites were not run here. They run in each pull request's own checks.

## Files 3 to 7 as commits on pull request 959

`PR-1` merged on 23 December. `PR-2` is pull request 959 (`17e621a3c`, tree `c2f467374`). Apply these on it in order, one commit each. The switch ledger exits 0 against `main` (`c31cb695c`) after every one.

| File | Tree after it | sha256 |
|---|---|---|
| `PR-959-THEN-3-WORDING-AND-EXPLANATIONS.patch` | `d3d052e90` | `9af385e32a88fa605008e2d5aaee41a7c237fc5d68e953c6b57507895ff183a8` |
| `PR-959-THEN-4-TAGS.patch` | `6322f9325` | `bf9d14084ba56eae2e33fdf99cdee1571daf3d6232b5ce34949b97933ee56160` |
| `PR-959-THEN-5-TEST-PREP.patch` | `e1caecfa6` | `3b344eb0a0f760a8d8ff0f99037fe16900176247f6a1b1b6d9298bfd5b97eee0` |
| `PR-959-THEN-6-TOOLS.patch` | `4d3e71415` | `a7454dce8fd116f21a9babc0ffbc8bc6d13f1a525cf686811d3ced321b10e3a8` |
| `PR-959-THEN-7-HINTS.patch` | `813f89e25` | `52834b51fa937e6d1d20673ae14cbfc028c868e2a471ce019e87834650d28da0` |
| `PR-959-THEN-FIX-TOOL-TEST.patch`, on 959's head `81455e25d` | `443052eec` | `14c36660ad0b66ec2acb741d2d27d4cf81c66b17cce15846e168df3d9318c5f9` |

**The last row fixes a red check.** `tests/tools/composedStageReasonAllowlist.test.mjs` found its question by the words "gym charges". File 2 made it a studio, because visits are whole numbers and the graph is a solid line. The key is the same. The test now looks for "charges a one-time sign-up fee" and wants exactly one such question. Every other check in it is as it was, and it fails when the reason it guards against is let through. Audit ten takes it. `tests/tools` in full: 2,031 of 2,031 on 959 with it, and 2,047 of 2,047 with 954 and PR-8 as well. Every other command of the "Tool tests, audits, builds and lint" job is clean on both.

The full runs named on this page before 23 December, 18:41 UTC, left out `tests/tools` and that job's audits.

Against the files `PR-3` to `PR-7`, only ledger records differ. No other line does. Files 5 and 6 are the same bytes. Where two files edit one spot, `main` sees one change, and it has one record that says so.

`PR-8-NUMBERS-AND-BOXES.patch` is now `9e3157ab3827439ff37d7935d64ca324dbed21ed01e51441e891f3cf3aed2496`, to land after 959 and 954. Again only ledger records differ from the cut audit ten took (`542569f43db1`). On both of them (tree `bb64e74b7`) its tree is `84964d12a`. A full run on that tree is clean: 22,799 tests, 22,797 pass, 0 fail, 2 skipped as on `main`; lint, build, first load and ledger too. Merged with `main` `6cfea1a58`, the three emulator suites that use lessons or Path banks pass, 129 of 129.

**With pull request 954 as it stood later that day** (`96ae078d0`, twenty more commits) and `main` `6cfea1a58`: PR-8 applies unchanged, on tree `93af76c1c88e`, and gives `573ff5351c6d`. A full run on it is clean: 22,844 tests, 22,842 pass, 0 fail, 2 skipped as on `main`; lint, build, first load and ledger too.

## For the tool-sample lane

The integrator ruled that ROW-343 is dropped, because PR-3 already corrects that question, and that patch 14 lands before PR-8.
