# Track 1, the demo, on the launch line

The same eighteen patches as `slice-patches/track-demo/`, stated on the integrator's launch line. What each patch does, and the owner's yes to it, is in that folder's README. Switches: `DEMO_FRONT` and `DEMO_STUDENT_FIRST_FIVE`, both off as shipped. 7 to 17 are not to be taken without 18.

**Base.** `af75ff2df5c7a46c3bf9a9b416c8037844d36873` on `claude/lane-after-release-set` (later commits up to `349b09c15` change only its README), with its trial folder `slice-patches/launch-trial-other-side` applied from 02:

| Base | Tree | Tree after the eighteen |
| --- | --- | --- |
| Both steps, 02 to 45 (without the pair 26 and 27, which its README keeps off the line) | `6b749e4c8a916961da3cf4cd67f9976dcee5e96e` | **`65ccb558d5837958ff5645ead4f1c2e64dbd6a9e`** |
| The first step alone, 02 to 33b | `eb7a89040fafb5a343718e52d2fd6a2aaa7fd482` | **`bdfa8dcedba4ce9d8d1118a8d511f5040432e549`** |

**On the first step alone,** take 1, 2, 4 and 5 from `first-step-end/` and the rest from here. Those four differ only in the lines around the change. Every file applies with plain `git apply --index`, in order, and gives the tree in its row.

`SHA256SUMS` lists every file. Switch ledger: `node scripts/switch-ledger.mjs --base 9c9f13f819e7` exits 0 after each patch, on both bases, and in one step over all eighteen.

| # | Patch | sha256 on the old base | sha256 here | What changed | Tree after (02 to 45) | First step alone | Tree after (first step) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `01-DEMO-TEACHER-FIVE-MINUTES.patch` | `a5145971263d51e5cf7fdb6715a556a1d365095f43d79bb6aec40d56fb834243` | `abec8afe04b1f619f3749379516c67bba5259b607e1fa2c3f7af1ab3d2a099f1` | nearby lines moved; the test helper points at the switch that hides tools now | `9f1ec33e18f3d8c40be24bbaf7dd92446799f1fd` | `b9485919d4c083d72df19fd1f33a0aaab6f89045016ab61cc26823e4cb12e784` (own file) | `cbae94b671cb3b7fba39e5b4afab8973daf7cc90` |
| 2 | `02-VITE-SWITCH-LINE.patch` | `4263c75fc79cb765d7235be0b52ae7cc3fb26ed1f6c47d26d0bf78fb5aefdb28` | `4e5113e7d1aa4d3592b94c9d9536311ac1dfb58457635fcfa6fc0c1102943231` | **JOIN** in `vite.config.js` | `871df56d6141f81f6a28d9bdf560732a20de76c5` | `d742ce20b501220e1fb5af39d60b3c21eb7e80caadcc8c7eca7b98c7e6293e16` (own file) | `371921d5dbec8d734d574f7b2d729c8c4353d764` |
| 3 | `03-DEMO-IN-FRONT-MENUS.patch` | `5bfe5f9542a2798879c404add6f78dadfbc7d9d9c40f5f7ab0c397bb7ca5c4b0` | `20db2c51014c2628791a81588638a76fb7f8ddc01afc7a38248edfdaaa9af7ff` | nearby lines moved; its own ledger records made again; one test pointed at the switch that hides tools now | `d583168395907f4a07fc224246ae66b41b08af24` | same file | `baac2e49a8206ccb0ecf492cd1da6b7d5217c930` |
| 4 | `04-DEMO-STUDENT-FIRST-FIVE.patch` | `11906abdc779f641d1f99e7da1cf7b5674b0095735682bcd8ba006ae00a5e922` | `5f1c7644bbc8f6e334876c83d89616906d5dd036b9a7c747cd3163229a8d1dec` | nearby lines moved | `32db8193bb8e356e1f85a3fad72b51ff42c49803` | `2d03bd4a9f51403bb19d7e3c28abb13e8e8bbcd6cccdb54876bb748eb6b08020` (own file) | `5ab28e439d16d2c1ba9194302f87d1e01639c4eb` |
| 5 | `05-STUDENT-VITE-SWITCH-LINE.patch` | `6a6bfc7259567259e933196cf944f395cd4d40d64f0778b15befc4552c69b597` | `65a7bdd324710ac9262ef025a70eb5d80224acaee9f0c36dde61d5acd732178f` | nearby lines moved | `f63ab7225985b487d58852544715aa4228795664` | `f9a8ab369f39ec41561e60f8b3d677e0fb83f748141bddc06d16e980894d7887` (own file) | `58e94ebb97c55497163a19a4f4fc97cd8842e0ef` |
| 6 | `06-STUDENT-GUIDE-IN-DEMO-EXPERIENCE.patch` | `7451648cb0b87f18e3c6285dc87a67e9979de59dce7c92541ea6e4bddff4c18d` | the same | nothing | `018b1e07c656b19b6b2a0a307e908a3758a55033` | same file | `32cc5a129c85da46545ea74218530dd7054d2386` |
| 7 | `07-SCHOOL-MADE-UP-SCHOOL.patch` | `b2677f2ea0427fa1c552dfdf5e996a5c211839b4c2347f4ab3dd86d30c5ff5d6` | `7264706dccf9bec06eb48307dcaa368d2dc6f242403d1d29584dc2fa25b973e5` | **JOIN** in the test server | `b555cc8c2062f0e5ac1b679795570f367412c488` | same file | `9401c5ee79ce8db740ee2028211ba78d17693996` |
| 8 | `08-SCHOOL-NAMES-SIZES-SPREAD.patch` | `caf74996ecf56336403de9c52b456816b2a91bcf38cc4c6e0ec738a2a2bc8324` | the same | nothing | `11661068668da0b0060cb0d14e0c47a694440afc` | same file | `1af14622d40f0927d0745b593461eeb1c91e98c7` |
| 9 | `09-SCHOOL-DAILY-RECORDS.patch` | `9429fb652d24b9749b888eeb9018f30eca735eb75a3b320775a6b18ad2e46944` | the same | nothing | `821bfed9f026294bade9df618b6fdf84bae3230e` | same file | `0dfdd58b0477d7724bfc879571f6e80e1f79feb0` |
| 10 | `10-SCHOOL-TEST-AND-CHALLENGE.patch` | `08349fa5c48acad32c890cd8629dfa04192b21c3850d0c3f4f024ba1f3247c65` | `2ee44d5fa138a8c9d321a84731906b261ad9553ab2d4baae70023125a0254a8a` | nearby lines moved | `df20403b07ccfb56b23d4e2f8666633e08329211` | same file | `9c066ab1f474c7a39a2faa0fec220960689ce357` |
| 11 | `11-SCHOOL-KEPT-APART-PROOF.patch` | `46c2c475884c85dc48d7cee69af199aa3a0a05c5b6984c5d41820b762a69a227` | the same | nothing | `211a90fa6f79e7f49343f310b725fe74a7c837d8` | same file | `cceb013af2836cc9647785cdc901a044ea16da6b` |
| 12 | `12-SCHOOL-AUDIT-CHANGES.patch` | `5c56aed05452c409bf99f1e7b2382774e90c9ce05d3722d809401f9eda61942c` | the same | nothing | `ea512385acf8cd21fc622f3e3c4ebd91458d91e8` | same file | `b9c4581db43fe08012fba3e5345a75b877b55f3c` |
| 13 | `13-SCHOOL-ACTION-CENTER-WAITS.patch` | `c86e4c1a191bfd9c09f9c60439cd78d3065bfd8298048b47351e4ccc86b35795` | the same | nothing | `5958bcfbff54921c2c6eac42bfb04684198d6d23` | same file | `7a8be32965a9a588342ea1e69b463d5231abf067` |
| 14 | `14-OWNER-GATED-DM3-DEMO-EXPERIENCE-WHOLE-CLASSES.patch` | `d605d4231f3fd11f752c49f89ee714bfd2b052ec329e0c587f05d9534322e657` | the same | nothing | `1cf51fcf0126ce5faf81f9ab2d09a09a7abc7d2d` | same file | `560a0d95965d9f097165b38b261cdf90ad703ce7` |
| 15 | `15-OWNER-GATED-DM4-STUDENT-GUIDE-ON-LAST-CARD.patch` | `056bbebad7b4feb434da034dc6f1a32f038fbd66bb3606944a760a004119e0a3` | the same | nothing | `d7c599354b903a1247e649a75ff8405babd0f6a4` | same file | `545cfc78265461d1dd8566eda20f8bde07565977` |
| 16 | `16-SIGN-IN-NAMES-FROM-THE-DEMO.patch` | `a4b43298af73b21ab01f990c0f3bb13be3349c28a18738ac4479ff7f824e38fa` | the same | nothing | `0c8d3e99c4d7eabb904aafbeadba4dd85a330d10` | same file | `5d0ccd2a46c3ce5063b39b709d99a5bf38cbfbd8` |
| 17 | `17-NO-TWO-CLASSES-ALIKE.patch` | `42034330f78931980dacd06b9f523466e2627c0697eb5f0f36f4d85285bd4202` | the same | nothing | `1036a6dd7f3a3eab82f6b2edac352f2917b0c628` | same file | `c2f06c253d2170e8e2581fa0a15ee549c51a09c0` |
| 18 | `18-FOUND-BY-EVERY-SERVER.patch` | `c316699f9e5d681bfbd5542f667607b62350d4edb329ce37c1993363b60d1954` | the same | nothing | `65ccb558d5837958ff5645ead4f1c2e64dbd6a9e` | same file | `bdfa8dcedba4ce9d8d1118a8d511f5040432e549` |

## The joins, line by line

1. **Patch 2, `vite.config.js`.** The line's `'globalThis.__PACING_CALENDARS__'` entry (with its two comment lines) and ours, `'globalThis.__DEMO_FRONT__'` (with its one comment line), were added at the same spot. Both are kept, theirs first. Nothing else in the file is touched: `rolldownOptions` is as the line has it.
2. **Patch 7, `tests/browser/teacherWorkflow/fakeFunctions.js`** (the browser tests' stand-in server). `Object.assign(handlers, districtSetupCallables);` is the line's, `if (DEMO_ADMINISTRATOR_PAGE) Object.assign(handlers, administratorHandlers);` is ours. Both are kept, theirs first.
3. **Patch 3, two ledger record files** (`docs/plans/switch-ledger/src/`): the line's records are kept as they are, and this patch's own are made again by the ledger's script.

## Lines an audit must read: one of our own tests points at another switch

The old base hid a district's missing tools with `HIDE_SWITCHED_OFF_TOOLS`. The launch line does it with `SCREENS_FOLLOW_DISTRICT`, so the old switch is not there to test. Only our own new files change; no test that was there before is edited.

- **Patch 1, `tests/platform/helpers/demoFrontLoaded.mjs`:** `hideTools` is now `lacksTools`. It loads the menus as built with `SCREENS_FOLLOW_DISTRICT` on, for a made-up district with none of the optional tools.
- **Patch 3, `tests/platform/demoInFrontMenus.test.mjs`,** "on, for a teacher whose district lacks the optional tools: those are gone, and it is still right after Home". It now also checks that exactly the two tabs that need a tool leave the classic menu, and that both are gone from the new view.
- **Patch 3, `src/TeacherSidebar.jsx`:** one comment says "for whichever district's list that is". No code differs.

Broken on purpose, at patch 3, each in turn:

| What was broken | Result |
| --- | --- |
| Nothing | 3 of 3 pass |
| The classic menu no longer hides a missing tool | that test fails |
| The new view no longer hides a missing tool | that test fails |
| Demo Experience is not put after Home | that test and "on: right after Home in both views" fail |

## Checks on `65ccb558d583`

First load, gzip bytes (sign-in / student Home / teacher Home), `measure.mjs`:

| Build | Bytes | Change |
| --- | --- | --- |
| Base, 02 to 45 | 133,820 / 628,908 / 758,421 | |
| With the eighteen, both switches off | 133,820 / 628,908 / 758,421 | +0 / +0 / +0 |
| Both switches on | 133,820 / 629,185 / 758,773 | +0 / +277 / +352 |

| Check | Result |
| --- | --- |
| `firstLoadChunks.test.mjs` (track 4), file unchanged | passes |
| The tests these patches touch, and the ledger's | 167 of 167 |
| The same on the first step's end, `bdfa8dcedba4` | 166 of 166 |
| `demoSchoolAdministrator`, clock at 23:50 and 00:05 UTC, both ends | 11 of 11 each time |
| Teacher's walk, sealed browser | 60 of 60 |
| Student's five minutes, sealed browser | 117 of 117 |
| `WORKFLOW-03-DEMO-TEACHER-TOUR.patch` (from `slice-patches/track-demo/`, unchanged) | applies; its tests 170 of 170 |
| Whole platform suite | 25,858 tests: 25,856 pass, 0 fail, 2 skipped |
| `tests/tools` | 2,165 of 2,165 |
| CI's browser jobs that open the demo: `browser-accessibility-keyboard-and-names`, `browser-accessibility-new-teacher-view`, `polish-screens`, `teacher-new-view`, `work-view-matrix` | 5 of 5 |
| The plain checks (release data, authoring, lint, colours, both builds, first-load limit) | 20 of 20 |

**Audits:** student-polish audit, 1 to 6, 15 and 16, `first-step-end/` too: TAKE (`6cd9ac6129`). Audit two, 7 to 14, 17 and 18: TAKE once the suite and browser jobs were green, which they are (`40c0cfdad3`).

## On the line as it has grown, 02 to 52

At `0a79d6cda89c7fe9e5f96cb8154c5e475e1ee1a5`, whose trial folder runs to 52 (tree `1d456c1f318e5351edcbcacf1feb1a77d48be837`), the eighteen files of this folder (not `first-step-end/`) apply with no change. End: **`94aef0d0a377169725af0a522b120e8496c903ed`**. Lane 1b got the same tree on its own. There: ledger 0 in one step; the near tests 167 of 167; first load, switches off, +0 / +0 / +0; teacher's walk 60 of 60, student's 117 of 117; the workflow patch applies. The whole suite and CI's browser jobs were not run there.

**When track 3's new cut is also on the line,** 1, 2, 3 and 5 stop on neighbouring lines (found by the student-polish audit): one more join for whichever lands second.

The first step's end has had the ledger and the 166 tests above, not the whole suite and no browser.
