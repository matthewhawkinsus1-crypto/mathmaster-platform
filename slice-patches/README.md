# Patches from the content fixes lane

Each patch is a plain `git diff --binary`: apply it with `git apply --index` on the base named here. The tree is what you should have afterwards.

**Gated** means the full platform run, lint, build, first load and ledger are green for it. **Not yet gated** means those runs are still to come, and the patch may change if one goes red; its sha256 here changes with it. Audits may read either.

Each patch's ledger is exact on its own base. Put several in one pull request and the ledger wants one new set of records for them, as CONTENT-FIXES-1-MARKING-COMBINED has. Ask this lane for that file.

| Patch | Base | Commit in my checkout | Tree | sha256 | State | Delivery note |
|---|---|---|---|---|---|---|
| `CONTENT-FIXES-1-MARKING-COMBINED.patch` | main `3c11bfcef` | `ab7428719` | `c929304be` | `60529ff86602c72b14562178a66a036c79860f388203ec4ea1f8bde241fe88b2` | the three parts are gated and passed by audit six; this tree has its ledger and 238 tests | `docs/plans/content-fixes-1-marking-combined.md` |
| `CONTENT-FIXES-1-LESSON-MARKING.patch` | main `4d3a1e29f` | `5b504088a` | `511a8a15c` | `5631867f97b1576450f8c7248f3c1363917a1fa908998b59e1c60bbc49a5a481` | gated | `docs/plans/content-fixes-1-marking.md` |
| `CONTENT-FIXES-1-PATH-MARKING.patch` | `CONTENT-FIXES-1-LESSON-MARKING` (`5b504088a`) | `3a3e79b3e` | `347418972` | `6be120570aeca624cfcac29f6f476484adabfdb6ebbf440c7481b837a06e6087` | gated | `docs/plans/content-fixes-1-path-marking.md` |
| `CONTENT-FIXES-1B-GRAPH-ESTIMATES.patch` | `CONTENT-FIXES-1-PATH-MARKING` (`3a3e79b3e`) | `d53583fbf` | `7572a17ad` | `98900d42b918de93ea77188a55d892ff58a9e51f4387d1b0b8ce704f06615e9e` | gated | `docs/plans/content-fixes-1b-graph-estimates.md` |
| `CONTENT-FIXES-2-COURSE.patch` | `CONTENT-FIXES-1B-GRAPH-ESTIMATES` (`d53583fbf`) | `cd85b1aa2` | `9a4e568d9` | `70b131577ec053eb414b114cf1948e99a8af7bb05583d70e3073c205745c4f5e` | gated | `docs/plans/content-fixes-2-course.md` |
| `SYSTEMS-3X3-LESSON.patch` | main `32a5b9bb4` | `d5181292f` | `1b973d894` | `968f4b89dca55ff7c1371e2fb6d2e2e3de7e9bd57d43cc376578953981a27d70` | gated | `docs/plans/systems-3x3-lesson.md` |
| `LESSON-FILES-NO-DISTRICT-NAME.patch` | `SYSTEMS-3X3-LESSON` (`d5181292f`); it also applies on main alone | `642956b13` | `77235d645` | `33f5b29051bcf1349d39b6fe309d8a98139a955a36bff7468b7971c3cf83f95a` | gated | `docs/plans/lesson-files-no-district-name.md` |
| `SYSTEMS-3X3-LESSON-TEST.patch` | `LESSON-FILES-NO-DISTRICT-NAME` (`642956b13`); it needs only `SYSTEMS-3X3-LESSON` | `db50150f5` | `c7aefb062` | `f93f0a3a613481b78f49d53abd94ef521f5c2b198f13aba498f63a373f51a03a` | test file only; not yet in a full run | `docs/plans/systems-3x3-lesson-test.md` |
| `CONTENT-FIXES-3-WORDING.patch` | `CONTENT-FIXES-2-COURSE` (`cd85b1aa2`) | `a23cd91d2` | `bf18bda3c` | `fcf3825ec402898585a8bb7074f2433f429574448b20f77f4721057095466eec` | gated | `docs/plans/content-fixes-3-wording.md` |
| `CONTENT-FIXES-4-EXPLANATIONS.patch` | `CONTENT-FIXES-3-WORDING` (`a23cd91d2`) | `f62ef18f8` | `b7f028ee0` | `7080f2d4ed8032f48fe9af0c6ad167bc449d68fb8cfd71d92b9aea80f8c2f0aa` | gated | `docs/plans/content-fixes-4-explanations.md` |
| `CONTENT-FIXES-5-TAGS.patch` | `CONTENT-FIXES-4-EXPLANATIONS` (`f62ef18f8`) | `4b94b26e7` | `ba618da98` | `8adae35af667a6de8076c7e5961c3a4fe4d3f87f26672616583be0bc5ef341fb` | gated | `docs/plans/content-fixes-5-tags.md` |
| `CONTENT-FIXES-2-EXAM.patch` | `CONTENT-FIXES-5-TAGS` (`4b94b26e7`) | `5e07faa5a` | `4f769cc8e` | `55da3012f0787711dc034f6eee8328c87b580ba96121073703fdad51607ec652` | gated | `docs/plans/content-fixes-2-exam.md` |
| `CONTENT-FIXES-3-TO-5-EXAM.patch` | `CONTENT-FIXES-2-EXAM` (`5e07faa5a`) | `e45bcd9c5` | `51f801c67` | `3fdced84e4c995596d8dd7c7047ad7e54da5b996ef2ffae4bdf5ecea841b6973` | gated | `docs/plans/content-fixes-3-to-5-exam.md` |
| `CONTENT-FIXES-6-OWN-POINT.patch` | `CONTENT-FIXES-3-TO-5-EXAM` (`e45bcd9c5`) | `c2c6be16e` | `e229ff1ee` | `5e4e59c474fcf0b5afc42c441181d7ef22db8e3b5b5f98388cd349d0a142b748` | not yet gated | `docs/plans/content-fixes-6-own-point.md` |
| `CONTENT-FIXES-7-AXIS-STEPS.patch` | `CONTENT-FIXES-6-OWN-POINT` (`c2c6be16e`) | `470562a25` | `2aff3c050` | `7636f45679b1da69538a98033e55f70bd9b9bf0d51fd68587372719316715fa1` | not yet gated | `docs/plans/content-fixes-7-axis-steps.md` |
| `CONTENT-FIXES-8-ROW-ORDER.patch` | `CONTENT-FIXES-7-AXIS-STEPS` (`470562a25`) | `0fee722e9` | `016a2c1ad` | `15c990d873d08fb54ca65c38a33257bcdd4218cb497266df68840156e3262621` | not yet gated | `docs/plans/content-fixes-8-row-order.md` |
| `CONTENT-FIXES-9-HINTS-ALGEBRA.patch` | `CONTENT-FIXES-8-ROW-ORDER` (`0fee722e9`) | `f9ef18189` | `31828ba12` | `190510092ce9c3f5e8caf6ed3d3b11e99a436668f83bd46844e40de10538433f` | not yet gated | `docs/plans/content-fixes-9-hints-algebra.md` |
| `CONTENT-FIXES-10-HINTS-ACT-TSIA2.patch` | `CONTENT-FIXES-9-HINTS-ALGEBRA` (`f9ef18189`) | `c7f7d9aad` | `27f3c1d5f` | `3ee51c69e75271a2a048b5e1ae493393678484439063add00dd3468bc61b5a29` | not yet gated | `docs/plans/content-fixes-10-hints-exams.md` |
| `CONTENT-FIXES-11-HINTS-SAT-1.patch` | `CONTENT-FIXES-10-HINTS-ACT-TSIA2` (`c7f7d9aad`) | `767305151` | `90f73a0af` | `e7ba2ccbd27c0b7a929418b0cfe8f1e390b48c2e2b095dc641ced567c777cd02` | not yet gated | `docs/plans/content-fixes-10-hints-exams.md` |
| `CONTENT-FIXES-11-HINTS-SAT-2.patch` | `CONTENT-FIXES-11-HINTS-SAT-1` (`767305151`) | `a93127986` | `61474005f` | `28407d825fd87b3185e67ef6abb84d283354c317846addc7a536b539d8925b80` | not yet gated | `docs/plans/content-fixes-10-hints-exams.md` |
| `CONTENT-FIXES-11-HINTS-SAT-3.patch` | `CONTENT-FIXES-11-HINTS-SAT-2` (`a93127986`) | `c12429f9c` | `932117be9` | `59f59f709baa9b06c0c102010d76849db72f661f2d346135a68e35fa30ae1118` | not yet gated | `docs/plans/content-fixes-10-hints-exams.md` |
| `CONTENT-FIXES-11-HINTS-SAT-4.patch` | `CONTENT-FIXES-11-HINTS-SAT-3` (`c12429f9c`) | `0e4f61529` | `d62087d53` | `3470e3a5da35e560bf1d5cc3ecf4119a1bfdd9e256b3f34ed605e956c4b1e2a7` | not yet gated | `docs/plans/content-fixes-10-hints-exams.md` |
| `CONTENT-FIXES-11-HINTS-SAT-5.patch` | `CONTENT-FIXES-11-HINTS-SAT-4` (`0e4f61529`) | `ca8e5ed20` | `d7b48be2f` | `713dc6f1d45b1a261bc83a38584fe612173272ba5d11bea6f9c558a8c7747854` | not yet gated | `docs/plans/content-fixes-10-hints-exams.md` |
| `HINTS-GRADES-6-TO-8-1.patch` | `CONTENT-FIXES-8-ROW-ORDER` (`0fee722e9`) | `6d4040013` | `f18f6d013` | `00d4858859aeacb2fd40366d7f3939cb0f5d000c45942b31799099c2401d2a4f` | not yet gated; will be cut again | `docs/plans/hints-grades-6-to-8.md` |
| `HINTS-GRADES-6-TO-8-2.patch` | `HINTS-GRADES-6-TO-8-1` (`6d4040013`) | `1db7e906b` | `cdf6d680a` | `08c66bc240262c3afb2c2fd1c3af642f289121c76c162894a3d8371f7f370723` | not yet gated; will be cut again | `docs/plans/hints-grades-6-to-8.md` |
| `HINTS-GRADES-6-TO-8-3.patch` | `HINTS-GRADES-6-TO-8-2` (`1db7e906b`) | `3348516f5` | `c8f2a9a76` | `bf83e5865e2a5a68104d3dfc95875d22402b30a7c7b327dd4fa27fa49bcc0de5` | not yet gated; will be cut again | `docs/plans/hints-grades-6-to-8.md` |
| `HINTS-GRADES-6-TO-8-4.patch` | `HINTS-GRADES-6-TO-8-3` (`3348516f5`) | `29a597d81` | `33fdd660b` | `234b86aaeca4aa936f8f1d72015af416f19ecccedd2d64ce1b777aa9425f3e0c` | not yet gated; will be cut again | `docs/plans/hints-grades-6-to-8.md` |
| `HINTS-GRADES-6-TO-8-5.patch` | `HINTS-GRADES-6-TO-8-4` (`29a597d81`) | `e6eebeae5` | `c553676e7` | `b86b23788f2049698eafa22d551479d67d03e2e443e205002c67ea366bd86ac7` | not yet gated; will be cut again | `docs/plans/hints-grades-6-to-8.md` |
| `HINTS-GRADES-6-TO-8-6.patch` | `HINTS-GRADES-6-TO-8-5` (`e6eebeae5`) | `49b31cc72` | `c1f0cc4a6` | `9a4c09dbaa7be28c7ee883b9fef831e710b293b4267f3ea9f190c814f60b3622` | not yet gated; will be cut again | `docs/plans/hints-grades-6-to-8.md` |
