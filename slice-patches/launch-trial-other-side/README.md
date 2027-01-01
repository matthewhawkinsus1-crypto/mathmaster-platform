# Trial: the other side's finished work, on this branch's tip

**The first step, 01 to 33b, is on this branch's line since 30 December 2026, and the second step, 34 to 53k, since 31 December 2026 (30 commits after `293a25167f`, tree `d2249d24ed55`); do not apply them again. The rest, from 54 on, goes on after them and is not on the line yet.** The first step without the second ends at `293a25167f`: the release of the first step is made from there, never from the line's end. Main `23f5bdcca` was merged into the line after the first step (30 December 2026). From 34 on the trees are counted with it, on tree `58c81d738f9b`, and the switch ledger from main `23f5bdcca`. The trial's base: `dbba8e702` (tree `1d5be06a6949`). Apply in number order with `git apply --index`; each file is
the change as it is after joining, so its sha256 is not the lane's own. The lane's own sha256 is in the column "From", and each was checked.

| # | sha256 | Tree after | From | Joined by hand |
| --- | --- | --- | --- | --- |
| `01-the-student-ID-box-cure` | `d9be806c2f457778592ce842391af77cf34176eaec395b291d3ba135ca5f0840` | `83e0f96de4a0` | `5b8824ff74ac` | nothing |
| `02-First-day-01-NEW-TEACHER-FIRST-DAY` | `4fddd221508d5d867a7ef44f6df6ce4462c3da1d4b23a63a9ed5b715ba6799ec` | `cf9507ff4a17` | `b7df0209a70b` | nothing |
| `03-First-day-02-VITE-SWITCH-LINE` | `238e2b7ab2be7bf68873a59d190b33e85ec80da2f25e38fb87b1660b31e9d109` | `125e83796ef9` | `32743edb2f54` | nothing |
| `04-First-day-03-FD4-LOOK-AROUND-WITH-NO-CLASS` | `db3b495011cbfad2df13b04648a15140b1a6ff779de5d71d547eefeaa3daec95` | `27b46d4e0f4c` | `afc90ec31027` | nothing |
| `05-First-day-04-NOBODY-LATE-BETWEEN-CLASSES` | `0b949e7ea8b8eb3cdc3d13a6255cd95d6084bd0e91edfe1d3e1fb9cccbb20d0f` | `59b1fc67f81f` | `4f020f7ca818` | nothing |
| `06-First-day-08-LATE-ANSWERS-CHECKED-AFTER-CLASS` | `a5a76cc85f673445838f0547546e69a17bf74bae60839f0b0cd387ee4a15b47a` | `1920edd3dd27` | `5fa1d371d0e9` | nothing |
| `07-First-day-09-OPENED-THEN-LEFT` | `4109277cc283dd1de9be501fd5e91885fcc6edeeb34b4299a46af6d350a88d78` | `475912071942` | `b2b48c0db59b` | nothing |
| `08-First-day-10-STARTER-LESSON-STANDARDS-AND-SIGNS` | `4b4e93a2afb7adb2ed74c7508858b6fba4896f030a00c151e6c6e935cc0467b2` | `d9e44ba13506` | `31bc8e02a023` | nothing |
| `09-Lightweight-01c-01b-02-03` | `4d5e3fcdbd293eef14f48229356a132d79c7286b7e16c08a062196b235f4b06c` | `020e7f0ae7af` | `4dcbc1ef23ad`, `5068f4ac7e55`, `2368440f5650`, `eb2c59e98655` | one line of `vite.config.js` (`rolldownOptions` holds the joined files and goal setting's treeshake rule) |
| `10-Goal-setting-tests-with-joined-first-load` | `1700112445411af0b0215b92915172906a87252ec6868a82e3de77d311d63a2d` | `c2e193d7cfed` | this lane's; audit four reads it | nothing |
| `11-New-district-set-up-screens-off` | `3c8cf7972e48807af7080336df8ffbe7a68f077a1ba7a1abc576beb33b235969` | `849a05dd367a` | `93b6c87aa15c`, `512f8d9f4431` | `vite.config.js`, two places, both sides kept; one ledger file |
| `12-Row-47-HELD-OWN-NUMBERS-KEEP-THE-ANSWER` | `bbb5bf71c11bd3b656c63fd27ad0d6b2d2a3f6a7277185dfa6d8386074712a53` | `347763d2639e` | `f4f4d0c823c2` | one ledger file |
| `13-Row-46-BLANK-SUBMIT-INEQUALITY-REWRITE` | `13fdc1bc903a6e024b07410698e18d86505618d580af8a50f85483e9b63f7fa6` | `2c3001e9a5eb` | `95e9757c70fc` | nothing |
| `14-Row-36-PATH-BANK-REGRESSION-TOLERANCE` | `f34b7e66430f86af1a31f71a034f79600c4c132a81ff336cb46b8c1211079ecf` | `25eb5b7f2513` | `f08f0574a3c7` | nothing |
| `15-Row-35-notices-journey-holds-its-notice-open` | `d1fc3afe695d4ae4101e12c62d87a85d1d5bde38d194643deb7444b457491951` | `a0f111b063a6` | `e2aec1a8308f` | nothing |
| `16-Row-35-rush-finish-says-what-was-heard` | `032b97fcff7ee1ad20487f8f4e3bb11c9f3753c929bdc422c7ed4bee21dceee3` | `e38cc44464a8` | `58072d77b664` | nothing |
| `17-Ledger-joined-records-for-11` | `275094b231dbc9621a658ffb380a9dcf476b3a905c27a6bfd12b96f21aa0b09d` | `f8b8b1179028` | this lane's, records only | nine records that release 1 and patch 11 now share |

**01 is on the line itself** since `430f229e6` (tests only, ahead of the rest). Apply from 02 there; the trees below do not change.

**Next in the order, after the seventeen** (each audited, owner's yes; not in the suites running on the seventeen, so run whole again with them).
Trees are on the tip `6d31bab28` with 01 to 17 applied, which is tree `ffabb94cc419`.

| # | sha256 | Tree after | From | Joined by hand |
| --- | --- | --- | --- | --- |
| `18-TEAMS-CARD-PART-NEVER-DONE` | `429c19798d7a330cc03f49deb95c92a5a0f2699ff2746d7ca4120da268766541` | `95ae9f0b29ae` | records lane, unchanged; Q711; audit six TAKE | nothing |
| `18b-TEAMS-MAKE-UP-AFTER-A-RECOVERY-ONLY` | `72a6f7e6fbb3990948cc469284caeadffd6370cbcb128f83b3d4403823089a62` | `1680fe9b03ae` | records lane, unchanged; Q725; audit six TAKE; goes with 18. Open with the integrator: a lower number a teacher typed by hand into such a blank is raised to the make-up score; if the owner wants it left alone, 18b is replaced | nothing |
| `19-TEST-SERVER-MARKED-ONLY` | `409363907d54385d8977119f0442252e8317ab161aa00611aeff32684ed62b9c` | `762de7cd366a` | built-in AI lane, unchanged; Q262; audit ten TAKE | nothing |
| `20-WRITE-IT-AS-A-ROOT` | `790ba1a5eabbda57fda39d726688958bd32481642c4dceb673aad54badc11944` | `17441ba76ecb` | built-in AI lane, unchanged; Q712; audit ten TAKE | nothing |
| `21-CORRECTIONS-ON-HOLD` | `7c5d602c645060c1a7febe84ce04404729e7420e290c9d66c104b48dc21cedce` | `8d2a1d681c12` | built-in AI lane, unchanged; Q712; audit ten TAKE (its page writes `7c5d602c645c`, a slip: this file gives the end tree it read, `695881437c57`) | nothing |
| `22-GRADEBOOK-SAYS-WHAT-IT-FOUND` | `517581c1f4bbf6e3899f47b642f3a9a042e1a0920039bf5e8d240f96aff481a1` | `608a44ed64b6` | Grab the Graph lane 1a, unchanged; audit eight TAKE | nothing |
| `23-INSPECT-A-RIGHT-ANSWER` | `f04cafcb7f0f7b30013cb7169d1883f516554ee9a61031c005d101303c22c9f0` | `281bb66d3f86` | Grab the Graph lane 1b, unchanged; audit eight TAKE | nothing |
| `24-GRAB-THE-GRAPH` | `cfa930dbaf9b9be4cbda844cba0eeae09d55c3d1feda459921ac9b1274899645` | `22c1a42dbc1c` | Grab the Graph lane, its cut of 1c for this trial, switch off; Q718; audit eight TAKE on 1c `f6006b38bc59`, whose added and removed lines are the same | nothing |
| `25-GRAB-THE-GRAPH-LEDGER-JOIN` | `b9f0f820fed8f6a98b3b70bef7e2b6a6f8cf814aec8020bd424e61ddb963fcc4` | `231efce317d3` | Grab the Graph lane 1d, records only, unchanged; audit eight TAKE | nothing |
| `28-Row-48-settling-in` | `d6947591edab7637e2f2962e6f869edaf930bac2b00b5585fb57e7e567cdc75f` | `763aa0e1c12c` | teacher view lane, its cut for this trial; Q347, Q720; audit nine TAKE on `7da88a0e5f42`, the same lines but for the ledger's | nothing |
| `29-Row-33-page-fills-the-window` | `53c2cd8a630eb5148ef8f8ba9b112ec0c19e247ca129bcb616b63580ec0000e6` | `956647e2a122` | teacher view lane, its cut for this trial; Q347; audit nine TAKE on `1c3842acc98d`, the same lines but for the ledger's | nothing |
| `30-Ledger-joined-record-for-28` | `343b908d815509c257dbc05b80fa480866fd54f18bc2825d7d44485f584b1ee6` | `ba772d9fd9ea` | this lane's, records only | one record |
| `31-REGRESSION-CALCULATOR-Y-COLUMN` | `3368213ac924bf213ac579040765fe90bae62dab53cb7778e7211f156370cf5e` | `0ffd6d03e252` | demo school administrator lane 01, unchanged; the integrator's word; audit six TAKE (its page names trees, not sums: this file gives `f1df8339e5ce` on `7e54fc738`, as there) | nothing |
| `32-SUPPORT-STATUS-LABEL` | `0811aa1ef24cde545a81de26dd38e8cdd539debf74c55e5e883ea6131a7df672` | `9cc9d750ae03` | the same lane's 02, unchanged; the integrator's word; audit six TAKE (`db79e879d1e8`, as there) | nothing |
| `33-THE-LAST-PLACES-FOLLOW-THE-DISTRICT` | `13cdbc315c31386911ef7e5a235a91db2060db645819d05e5176de6ffb7d4d33` | `b7f8c0199577` | the re-cut of first day 05 to 07, unchanged; asks `SCREENS_FOLLOW_DISTRICT` only, off; Q705; audit three TAKE. Owed: that lane's ten browser jobs | nothing |
| `33b-WORDS-THE-DISTRICT-DOES-NOT-HAVE` | `f3a88a63214a2fda7cbd35184862f86dd2cf663cecf24b233de6d1bb7fe6f964` | `b679f27f6333` | demo school administrator lane 03, cut after 33, unchanged; off; the integrator's word; audit six TAKE | nothing |

The first day (02 to 08) adds 95 bytes to teacher Home by itself, less than 09 takes off: the owner's yes to them is in (Q740).

**Order: by file name, as `LC_ALL=C ls` gives it** (18 before 18b, 33 before 33b).

**The first step ends at 33b**, tree `b679f27f6333`. **The second step is 34 to 53k, all off: the new student view's groups 5 to 9,
moving examples and notes, Plane Space's student work, two changes to CI, and the built-in AI's proposals for teacher settings**, tree `315becae9708`. **The third step is 54 to 57z9c, everything that acts with no
switch**: the server's refusals of what it cannot mark, step credit, the tool samples and typed fractions, excluded values, the teacher view's visitor set, the brackets hint, the saved Classic choice, the calculator on a short screen, simpler lines in examples, and Pre-Flight for Plane Space outside tests, tree `110e4319161e`.
**The third step, and what stands on it, is not released before the tool sample lane's patch 14 is in it.** With 57h a fraction box can lose the phone keypad, and with 57k
browser test pages without a stand-in would read the new setting from the live database: run no browser script on these trees unless outside addresses are blocked.
**The fourth step is 58 to 61, Live Challenge's three switches ON and no speed points without a clock**, tree `133c447b62b4`. 
**After track 3, a step of its own, "mends that act with no switch"; none is placed yet.** From the teacher view lane, all audit nine TAKE: `50f628aac953` (Log Out waits for the last draft; Q777, Q791, Q836, Q839), `5a647113dc7f` (the
integrity mark is not projected; Q790, Q839), `5a10e6a830ae` (nor the support panel; Q837), `729732d2b121` (a kept sign-in in every tab; Q838). From the blank-submit lane, the Test's pause: `9307405e110a`, `7224ac15c197`, `e8d69a10c1bf` (Q789, Q844, Q845; audit seven TAKE),
**released with the server before the website, or together, never the website first.** With them the polish lane's second student-view set. **Two conditions on the release that carries
`729732d2b121`: outside school hours, because a tab left open from before can be signed out when a second one is opened (load the old tab again, then the new one); and one real Google sign-in on the preview first, which no lane could try.**

**Not in this list: the new teacher view as the standard** (`4d8191449905`, audit nine TAKE). It goes on last, after track 3, joined again there by its lane; its release waits for the owner's own yes and its lane's date rule. No step waits for a later one; each has its own runs.

| # | sha256 | Tree after | From | Joined by hand |
| --- | --- | --- | --- | --- |
| `34-NEW-STUDENT-VIEW-GROUP-5-GRADES` | `b82518dbcb0888c38094ef0806b7781462f94b783e49e0dbcd2755bd5f49ce4d` | `ce58dcfb3a8a` | polish fixes lane, unchanged; off; Q704, Q723; audit six TAKE | nothing |
| `35-NEW-STUDENT-VIEW-GROUP-6-WAY-OUT-AND-LIVE` | `2ffda948bf05908deddf2b493ab74249af4002328ea12508ffe73f9e68849938` | `f56d6c8c287e` | polish fixes lane, unchanged; off; Q704, Q723; audit six TAKE | nothing |
| `36-NEW-STUDENT-VIEW-GROUP-7-PLACES` | `8951a2062b301f8338d3a5dc3165b9ca4316fb3b34fc877d184aee19bf549762` | `624747068c83` | polish fixes lane, unchanged; off; Q704, Q723; audit six TAKE | nothing |
| `37-NEW-STUDENT-VIEW-GROUP-8-HOME-ON-DEMAND` | `2fab8e6f0e12e4f2bdb239fefdb9c58c9a6805ef3165ff249e5f3a32dfb44c42` | `6ed4c4a3f6e6` | polish fixes lane, unchanged; off; Q704, Q723; audit six TAKE | nothing |
| `38-NEW-STUDENT-VIEW-GROUP-9-NEW-HOME` | `211a9dd3b73e81d65773c2797f6bdda31a869d7535aed8a96796ea8e630080fb` | `9a5ff2edbcd1` | polish fixes lane, unchanged; off; Q704, Q723; audit six TAKE | nothing |
| `39-NEW-STUDENT-VIEW-GROUP-9-LATE-ANSWERS-ON-HOME-OWNER` | `9b239e65cf1238d8dbd824cb22ba0630101ae0cf195c0c3c35df72350c1bd173` | `330d88528cb3` | polish fixes lane, unchanged; off; Q704, Q723; audit six TAKE | nothing |
| `40-NEW-STUDENT-VIEW-WALK-FIXES` | `c24f699862d5addba23fdb02675f7ffcfd6dbaff2c84819f926743ad9743e867` | `fd01be56233a` | polish fixes lane, unchanged; off; Q704, Q723; audit six TAKE | nothing |
| `41-NEW-STUDENT-VIEW-SAVED-WORDS-WHEN-CLOSED` | `f90c897d1bd894d36ff07f6ed7875dedad24c5d105f7788bf598b1b85a13a965` | `a64d73b36461` | polish fixes lane, unchanged; off; Q704, Q723; audit six TAKE | nothing |
| `42-NEW-STUDENT-VIEW-CALCULATOR-PLACE-LATER` | `00a2a6faf38d41655f6704e3b5614ed11e2d2497a52827a07e7b5a4bbc02ffa9` | `2a41a0524454` | polish fixes lane, unchanged; off; Q704, Q723; audit six TAKE | nothing |
| `43-NEW-STUDENT-VIEW-RECORDS-IF-TAKEN-TOGETHER` | `cf0eec58a5dd49af8c401ac8b486e88769110b213982a451966da26d51afa6e8` | `418727effc39` | polish fixes lane, unchanged; off; Q704, Q723; audit six TAKE | nothing |
| `44-NEW-STUDENT-VIEW-CALCULATOR-BEFORE-THE-FRAME` | `f252dfcfc223529432526b675f8e40dad80e6c80f608a45c372b2fe9e17f09a4` | `5f690fb637cd` | polish fixes lane, unchanged; off; Q704, Q723; audit six TAKE | nothing |
| `45-Ledger-joined-record-for-44` | `6f21d50e324ef764c526899c45a07bce46cb429c7c4d3a40a46141030d891fb9` | `4b817648e87d` | this lane's, records only | one record |
| `46-MOVING-NOTES-WATCH-IT` | `4572587f4be209eba09ca1254cc3acc40a519b3ea0baa6a0a8459d5f1317292c` | `7b995d3e2df8` | moving examples and notes lane, `59dae7994b94`; off; Q726, Q727, Q729, Q730; audit four TAKE | `QuestionEngine.jsx`'s ledger records |
| `47-MOVING-NOTES-WHO-FINISHED` | `7eafdad2d139735825a95d060d219ffcfcb6d7c043c5f8c5ae6b27bb3e3486b9` | `5cdfaee709bc` | moving examples and notes lane, `53ed41c4d7a2`; off; Q726, Q727, Q729, Q730; audit four TAKE | `AssignmentHub.jsx` imports, two test lists, ledger records |
| `48-MOVING-NOTES-WATCH-COUNTS-AS-HELP` | `71950d120bd7a11f81a47399c57a1f5902e078e579c6a8f02f58d46c0099adc5` | `9e84b17575f2` | moving examples and notes lane, `d650b38f5285`; off; Q726, Q727, Q729, Q730; audit four TAKE | `QuestionEngine.jsx`'s ledger records |
| `49-Ledger-joined-record-for-47` | `10dc609cc236b5f69c3302d1fdb4f7e4bbdc64cdaf963ff15b3e99edf1261d97` | `b39c52313a8d` | this lane's, records only | one record |
| `50-PLANE-SPACE-9-STUDENT-WORK` | `086d56e75eda18d18c181f800ca6d09e45662482fc1bf58ce3112d0059814018` | `264d33ef9a8a` | Plane Space lane, unchanged; off; Q722; audit ten TAKE | nothing |
| `51-PLANE-SPACE-10-WORDS` | `0cdc663c734e69b39d0ebb97ef38d3764c6167218b2da7ef720a803daf4047f1` | `cefc9d9d5de0` | Plane Space lane, unchanged; off; Q226; audit eleven TAKE | nothing |
| `52-PLANE-SPACE-11-STUDENT-WORK-OWED` | `ae5999a7e881f8ba7187438b17b1927eff14ad3b382889a430ef831c1e8c3547` | `10d8d0e25232` | Plane Space lane, unchanged; off; owed to 50; audit ten TAKE | nothing |
| `53-MOVING-NOTES-FINISH-THE-EXAMPLE` | `2687bf3c706d4dd3d5571e62c7a69dd4fa83718c3c1513a55d8570d9079a06a2` | `10b62da58aee` | moving examples and notes lane 04, `95b8856afa48`; off; Q728, Q729; audit four TAKE; its functions go out before any switch-on | `LessonPreflightModal.jsx`'s ledger records |
| `53b-CI-PLACES-STEP-MOVES-AND-HIDE-CORNER` | `7465da43ae5c466d758e1c5d637e634eb82704f5eff241928eb12cfedaabdbbf` | `b9a2ec3f310d` | student view places lane, unchanged; a workflow step moves job; Q756; audit eleven TAKE | nothing |
| `53c-CI-RUNS-THE-NEW-VIEWS-SCREENS` | `a6cb243e91f5975219903939302f7566da68dcaf6ec2b8fcc377ed4dfa7b51f0` | `169553c961ac` | CI repair lane, unchanged; one workflow step more, in place of row 45, never both; Q746; audit eleven TAKE | nothing |
| `53d-PLANE-SPACE-12-PICTURE-IN-PIECES` | `f20fa5e393754b57c0436184e7ff129e8abb0bbcc83bd509128b0cb3d9b9d6ed` | `9eb1982fda60` | Plane Space lane, unchanged; off; Q722, Q226; audit eleven TAKE | nothing |
| `53e-PLANE-SPACE-13-STATUS-BOX-HEARD` | `31e41bfe8c20a70126ad52ee3b11705288ce6171c5b9b6f41aecbe60b21b7f40` | `f14de43dd045` | Plane Space lane, unchanged; off; Q722, Q226; audit eleven TAKE | nothing |
| `53f-PLANE-SPACE-14-HEADING-SPACE` | `fa242274ec3e21247b41dc4188fd24582f97a9ebf51f36e88d3515abc8841e66` | `4a93a63212b6` | Plane Space lane, unchanged; off; Q722, Q226; audit eleven TAKE | nothing |
| `53g-TEACHER-SETTINGS-AI-1-PROPOSES` | `d9c9dd6ae5af00b6a5e9fd67eff3b04f41d7e69e6453ced30295195c08416a9c` | `883dd94cfd3c` | built-in AI lane, unchanged; off (`TEACHING_SETTINGS_AI`); Q588, Q589, Q771; audit ten TAKE | nothing |
| `53h-TEACHER-SETTINGS-AI-2-NAMES-AND-LOG` | `48ad734c98cb47f2038501ccb77ac090e7c6697f85b322a956b7f626075de11b` | `0597285986fa` | built-in AI lane, unchanged; off (`TEACHING_SETTINGS_AI`); Q588, Q589, Q771; audit ten TAKE | nothing |
| `53i-Ledger-joined-record-for-53g` | `9ac8d8f2d867a446af91ace25d5f3fa5f230e50523b09667af8082c3ed216fa6` | `370651a252c6` | this lane's, records only | one record |
| `53j-PLANE-SPACE-15-OUTSIDE-THE-BOX` | `68c7330bc96680a04e2c2da77340dc5304519bc5ac459d999cae571740f3e714` | `a63474da5a60` | Plane Space lane, unchanged; off; Q767; audit eleven TAKE | nothing |
| `53k-Grades-query-check-lists-53gs-call` | `232ce06dcce9fa37969479ce2d874da5f1d131aa3edc604edf4296c86c75f6e6` | `315becae9708` | this lane's, tests only; lists the call 53g added; audit ten TAKE | nothing |

**47 adds a server function, `getClassNotesProgress`: functions must be released with the website or before it.** It refuses while its switch is off.
53b goes with 53c or before it, never after a release of 53c alone: together they keep `pass3-student-screens` well inside its 35 minutes.

The third step, everything that acts once released:

| # | sha256 | Tree after | From | Joined by hand |
| --- | --- | --- | --- | --- |
| `54-BLANK-SUBMIT-AUDIT-SERVER-MARKED-ONLY` | `a85f8099025772878ffaca9da6977e8d67623b8e38b05492b57dd1ecafb8f622` | `461823dbf3c4` | blank-submit lane, unchanged; Q295, Q262, Q721; audit seven TAKE | nothing |
| `55-BLANK-SUBMIT-REPLACEMENT-ASKS-THE-SECTION` | `8c1c688cc92f1d5172f6a52e7ae81f925d0371cea0b55bd079b7d54a74457f74` | `28a9df13ae7e` | blank-submit lane, unchanged; Q721; audit seven TAKE | nothing |
| `56-BLANK-SUBMIT-LIVE-UPGRADE-SERVER-MARKED-ONLY` | `1dd5c9328a177780029e67a0a7a9d7b4f58f0fbe03d6165c4c777748af09de6a` | `b49ad5a249e6` | blank-submit lane, unchanged; Q721; audit seven TAKE | nothing |
| `57-BLANK-SUBMIT-TEACHER-REPAIR-SERVER-MARKED-ONLY` | `56e09163ef709e271e373165cfefc07eb0a1efac00512bb643fbc1e9d7b0014f` | `cdfa8fa580e5` | blank-submit lane, unchanged; the integrator's word; audit seven TAKE | nothing |
| `57b-STEP-CREDIT-1-RECOVERY-SCORE` | `5d55e441483ad8fd017cd786166ae5095e25a1786b0fae8b735580639d117cb6` | `46d35f2fd752` | demo district lane, unchanged; Q755; audit four TAKE | nothing |
| `57c-STEP-CREDIT-2-LOWERED-GRADE` | `ea4a26c1acc8814d3e9479d4b10609146df15b841d2de604e2dd7f4bd7f9c811` | `476c48194b06` | demo district lane, its copy for this list; Q754; audit four TAKE on `112ab5909be3`, the same lines but for the ledger's | nothing |
| `57d-STEP-CREDIT-3-NEW-DOL-QUESTION` | `053e9f5b21d2dd0e65e7f57c75c15b3a2a4dff9c9dbb36cc747c5a2997c7a154` | `965566e84018` | demo district lane, its copy for this list, unchanged; Q757; audit four TAKE on `cc227e211405`, the same lines but for the ledger's | nothing |
| `57e-TOOL-SAMPLE-1-ROW-549` | `7a03c14f918dd46c97ed9c734b04a9cfffe86873b78b5a3f6e5b365faad577b2` | `ed1894944258` | tool-sample lane, unchanged; no switch; Q715; audit ten TAKE | nothing |
| `57f-TOOL-SAMPLE-2-ROW-554` | `130678b0e34865e454c32685f1cee0da439138039ceb3495b20f1a0bbf148f28` | `c77a4c010a6b` | tool-sample lane, unchanged; no switch; Q715; audit ten TAKE | nothing |
| `57g-TOOL-SAMPLE-3-ROW-555` | `52a3552c3b557d382f5b508845492015b6208bbf911e8fba7d5fa7c890db87df` | `b0e919d2e7ed` | tool-sample lane, unchanged; no switch; Q715; audit ten TAKE | nothing |
| `57h-TOOL-SAMPLE-4-ROW-556` | `455b41326e2397ec54c7830e13164b997588d03b7808be88ada66a8e4c217d46` | `127454030324` | tool-sample lane, `27f09a86ac4e`; no switch; Q715; audit ten TAKE; **not without the lane's patch 14** | `TransformationsLab.jsx`: two imports, both kept; its ledger records |
| `57i-TOOL-SAMPLE-5-ROW-412-LAPTOP` | `0c66b440f3a14a9789cf1f09b22edd87842989a0628eabfa121f8e46ffadd016` | `41f77ad63c24` | tool-sample lane, `d79138061043`; no switch; Q715; audit ten TAKE | `src/App.css`'s ledger records |
| `57j-TOOL-SAMPLE-6-ROW-324` | `7658f9de9aee4439217edc4d7034a467eedd2227bd1dacf04efc311a35d65960` | `caa79bc4f27d` | tool-sample lane, `33a748beb182`; no switch; Q715; audit ten TAKE | `App.jsx`'s ledger records |
| `57k-TOOL-SAMPLE-7-NEVER-GRADED` | `75d5496e771f7a18bbad8fea4a41ad5271905b9cd10ce6f52ba29f06cb36a1b7` | `7ec3c7a62091` | tool-sample lane, `416f70ba4b1d`; the student half off, Import and Pre-Flight act; Q716, Q737 (74 bytes on student Home, 92 on teacher Home); audit ten TAKE; **not without the lane's patch 14** | `submissionIngestion.mjs`'s ledger records |
| `57l-TOOL-SAMPLE-8-ROW-343-TEST` | `39152a57139c5bbfed511b56e6c0b3ae3b0a19c6f10f98feffe7a8e37696a402` | `d9571b542d93` | tool-sample lane, unchanged; one test; audit ten TAKE | nothing |
| `57m-TOOL-SAMPLE-9-SIGN-ROUNDED-CANDIDATE` | `4d4361a9c70700af9f35bead7f9637ce991885cc6e5a23c0ef9c691516d48d85` | `b7bb2a86c8e7` | tool-sample lane, unchanged; no switch; Q738; audit ten TAKE | nothing |
| `57n-TOOL-SAMPLE-10-HALF-TYPED-INPUT` | `b7e6e30b49d9f98a1be1c7bc434ef688bcb1542c0f484723f133bfd5b0650d57` | `52f7be1fa103` | tool-sample lane, unchanged; no switch; Q738; audit ten TAKE | nothing |
| `57o-TOOL-SAMPLE-COUNT-2-FRACTION-SUM-KEYS` | `3e90ffd69251caef7befb4930643bf02066726d9a7ce11f42a219352705e155b` | `27cf6ba4fbcd` | tool-sample lane, the second count script (57k holds the first), unchanged; the app does not load it; Q738; audit ten TAKE | nothing |
| `57p-GRAB-THE-GRAPH-FRACTIONS` | `8fbb24a81d06444cebfb75ba9ec27e01347921114fad9ebd047a97628fe20491` | `9010bd7d6b73` | tool-sample lane, unchanged; acts only with Grab the Graph, off; Q737; audit ten TAKE | nothing |
| `57p2-Ledger-joined-records-for-57p` | `7fad3f0e44e651ede6baa0f6ffe3985888b94a014e71ff24c199db2cb929a49f` | `789b35fb4548` | this lane's, records only | two records |
| `57q-EXCLUDED-VALUES` | `54015cd57167a8544c7bbfd25879e40c1ebd4cdb858d54bd8b64a8e041029796` | `7b1f1ebd6a6f` | new courses lane, third cut, unchanged; no switch; Q758; audit ten TAKE | nothing |
| `57q2-Ledger-joined-record-for-57q` | `7119fd9d4ecfe20f1a130ea1a608437e6ef3b3e6d4150412881527a737530a23` | `3d1778288b1d` | new courses lane, records only | one record |
| `57r-TEACHER-VIEW-VISITOR-A-PLAIN-WORDS` | `2d29fb314b5fa2efab0d3a1d6137f925e5847572d24a51eb0f1b1df42c6b3de4` | `a0a12077c48f` | teacher view lane, unchanged; shows in the new teacher view only; Q739; audit nine TAKE | nothing |
| `57s-TEACHER-VIEW-VISITOR-B-WHICH-CLASS` | `ba94cc8aec64a8f4e355bce978b24c2839c2090d2ab1aebbe844dc6ae2f9870c` | `d8a4d74db6ae` | teacher view lane, unchanged; shows in the new teacher view only; Q739; audit nine TAKE | nothing |
| `57t-TEACHER-VIEW-VISITOR-C-ONE-TEAMS-CARD` | `8c27270393f72c8b70436e5d3b058a7330ad085f218704d29b7f4585d5edbd35` | `307eb463ed4d` | teacher view lane, unchanged; shows in the new teacher view only; Q739; audit nine TAKE | nothing |
| `57u-TEACHER-VIEW-VISITOR-D-ADMINISTRATION-LOOK` | `5371750503bd9ad501f075325e9ae06ca919292164dfb4201ff03b9096b1366c` | `70982b0a499e` | teacher view lane, unchanged; shows in the new teacher view only; Q739; audit nine TAKE | nothing |
| `57v-TEACHER-VIEW-VISITOR-E-TEAMS-CARD-TESTS` | `6f31e3460d18fdb07bdc352b54aef2c73e4e54060953229524e68d3869c1fa3c` | `d3c0641cf6ff` | teacher view lane, unchanged; tests only; Q739; audit nine TAKE | nothing |
| `57w-BRACKETS-HINT` | `e87e82feb6d8ee4668ebe3c35d403899677158de3ba522da581dc3eec4cebc5e` | `4e94ee1d4e4d` | new courses lane, unchanged; no switch; Q750, Q714; audit ten TAKE | nothing |
| `57x-CLASSIC-CHOICE-IS-SAVED` | `3c05e50c219d636ef60eeaf1a2d759ade779a771f38134ce1711b83e613a0838` | `2dd69b0f390b` | teacher view lane, unchanged; no switch; Q770; audit nine TAKE | nothing |
| `57y-TOOL-SAMPLE-12-READ-AFTER-REFUSING` | `0cf08f979519d63cd0fdd0057e1a0b9196ffd97c919e41fbe5c779812453dfb6` | `25cf2246c4f9` | tool sample lane, unchanged; mends 57k, a refused call reads nothing more; audit ten TAKE | nothing |
| `57y2-Ledger-joined-record-for-57y` | `76a2c4cdf6258428b08faff6d0993ff2dfae2312d8fc092ab2a7a427a9bce139` | `077c1c6eac9d` | tool sample lane, unchanged, records only | one record |
| `57z-CALCULATOR` | `3fa6f30d3867805cc0fde5d1595f80b4e5f3886c699cc8f0bdf940f896ff5d5f` | `9e1e3aba7464` | calculator lane, `a0afddc0765b`; no switch; Q768; audit six TAKE | the neighbouring lines of the workflow |
| `57z2-MOVING-NOTES-05` | `40e71ce6a1ca9ed82fd2eda5c4207999125d1e0ac95816bee383ab289d6f0e9f` | `c38eadedce28` | moving examples and notes lane, unchanged; no switch; Q749; audit four TAKE, always with the next | nothing |
| `57z3-MOVING-NOTES-05b-WORD-LIST` | `e5301002ad68fc4401738f2b624b7e9e89e9ddc1382cf71ab60677bfce0ef70e` | `9c601a63ef80` | moving examples and notes lane, unchanged; the list of long texts; audit four TAKE, always with the one before | nothing |
| `57z4-PLANE-SPACE-16-FIT-FOR-ONE-TRY` | `043a680251a86c946479dfa079e092e9d9429efa83b119a285b3930ffcb28e06` | `19bcad44c520` | Plane Space lane, `5478c9b90b99`; Pre-Flight only, `PLANE_SPACE` stays off; Q766; audits ten and eleven TAKE, eleven on the join | neighbouring rows of the switch table |
| `57z5-TEACHER-SETTINGS-AI-3-THE-PROOF-AND-ONEIL` | `a8b6eb68af0e7d09d5bafd9545057fbd0981267b0a8c43dad2e224e53cf8d2d3` | `fa68aadfb308` | built-in AI lane, its 04, unchanged; off (`TEACHING_SETTINGS_AI`); audit ten TAKE with the next, which mends its proof | nothing |
| `57z6-TEACHER-SETTINGS-AI-4-THE-PROOF-MENDED` | `23bb1f1c2aa78fde9e6b2f22f4fe9a0af20cf529b17cb30b025775dd6824a0a9` | `857b44073e28` | built-in AI lane, its 06, unchanged; the proof script only; audit ten TAKE | nothing |
| `57z7-TOOL-SAMPLE-13-BROWSER-CHECKS-FIND-THE-TEXT-BOXES` | `d16bb68262108e4e3338ab82332e8dd1560cae663662954e0383d08c63e8117f` | `9d1c79f0a314` | tool sample lane, its 13, unchanged; tests only; goes out with 57h, never apart; audit ten TAKE | nothing |
| `57z8-TOOL-SAMPLE-14A-BROWSER-SCRIPTS-STAY-HERE` | `9ea9135f4c37532131649c1add744315cfd752f13913e70613e17a3e70205c6a` | `d0b854155833` | `9ea9135f4c37` (`claude/lane-tool-sample-never-graded`); audit ten TAKE; tests only | nothing |
| `57z9-TOOL-SAMPLE-14B-TURNED-TABLET-KEEPS-THE-KEYPAD` | `2581df03da9e3f2be115197e74ff8e7b84bcc6fc0af90ffd6050489b82be2161` | `f88a0377992a` | `2581df03da9e` (`claude/lane-tool-sample-never-graded`); audit ten TAKE | nothing |
| `57z9b-LIST-14A-TWO-MORE-STAND-INS` | `cd6a83230b941c57a3acb03b1f27ff8c6f6446348dd15582dcae90aead83f5ec` | `3deb94eae441` | this lane's, sent to its audit as `57z10`; tests only; the opener check and the keyboard sweep; audit ten TAKE | nothing |
| `57z9c-LIST-14A-THE-ACCOMMODATION-PAGE-STAND-IN` | `e72bc4f16b30d60b6cba5d7ef1d366a1293a6ebd59c2113809b01354bead3e32` | `110e4319161e` | this lane's; tests only; the accommodation review page; audit ten TAKE | nothing |

- **The functions go out with the website or before it.** 57e to 57h, 57m, 57n and 57q change marks. 57b to 57d change grades: some that read too high go down. The functions and the website go out together for those.
- 54 to 57 go together, after 19. 57b and 57c only as a pair, 57d after them. 57r to 57v were cut without track 3. If track 3 goes first, the teacher view lane's `after-track-3/` copies replace them.
- 57l, 57o and 57v change nothing anyone sees, and 57p acts only with Grab the Graph, off. They stay with the set they belong to.

The fourth step:

| # | sha256 | Tree after | From | Joined by hand |
| --- | --- | --- | --- | --- |
| `58-LIVE-CHALLENGE-PROJECTOR-NAMES-AND-LOBBY` | `26a315fd21d0b21b5274dc9facd3132ba26b942c08f258be15926283e30a391d` | `f8b99ed5114c` | Live Challenge lane, unchanged; a visible change, no switch; Q760 to Q763; audit nine TAKE | nothing |
| `59-LIVE-CHALLENGE-THREE-SWITCHES-ON` | `d75843498fc5faa3411568a4c0e2c9e616fcab17fbb1a8e26902c83f888e3980` | `4f6edd37b522` | Live Challenge lane, `ff32cb215bb5`; turns on `LIVE_CHALLENGE_CAREFUL_CLOCK`, `LIVE_CHALLENGE_FAIR_GUESSING`, `LIVE_CHALLENGE_PACE`; Q760 to Q763; audit nine TAKE | `vite.config.js`: only the lines around the change differ |
| `60-LIVE-CHALLENGE-PACE-WORDS` | `64523b9ea9c8fc6adb9b88db56a24e5862cfc8178522b7e40ab94f5de2c54990` | `861f672ea79c` | Live Challenge lane, `280584b0c8f3`; new words; Q760 to Q763; audit nine TAKE | `LiveChallengeStudent.jsx`'s ledger record: only the lines around the change differ |
| `61-LIVE-CHALLENGE-NO-CLOCK-NO-SPEED-POINTS` | `6c7c7cdb782062aeffb1e33f691587ce811b82f6816925c302b6b04ee64731cc` | `133c447b62b4` | Live Challenge lane, unchanged; no switch of its own; Q763; audit nine TAKE | nothing |

**58 to 61 act when released: the server and the website go out together.** As built, 58 to 60 add 85 bytes to each Home and 61 none.

**The rules step, OFF the line: `pair-off-the-line/`.** Cut after 32; the trees count 18b.

| # | sha256 | Tree after 32, in order | From |
| --- | --- | --- | --- |
| `26-RULES-ONLY-past-classes-and-sign-in-off` | `e94e3c519ccf5a6d053cf55c9292d8999e008880cbce194929879ba782d8a082` | `d71c98747121` | teacher view lane 1b, unchanged; audit nine TAKE; changes `firestore.rules` |
| `26b-RULES-ONLY-a-roster-row-two-fields-only-the-server-may-set` | `7ce9d19bde675b2446218ebc29ea0f1fa05a231a29fd34082b0d4b72d46075b4` | `49f7d78eee42` | rules lane, unchanged; Q735; audit seven TAKE; changes `firestore.rules` |
| `27-past-classes-and-sign-in-off-on-the-screens` | `5bf8177201354e30c2ef17a298f17d31530afe2bf5c6ff5f2e54a733001bc8b1` | `bf83f2fa92a4` | teacher view lane 1, unchanged; Q719; audit nine TAKE |

- **27 must never ship before 26's rules are live.** 26 is a roster row: two fields only the server may set.
- **Which release:** not releases 1, 2 or 3 of this line, nor the piece after 2: none of them changes `firestore.rules`. 26 and 26b go in one rules release of their own (Q735).
  27 goes in the website release after that, once the live rules are read back. The rules lane's page has the steps: `slice-patches/roster-row/README.md` at `189de6162`.

**Left out:** first day 05 to 07 as first cut (the integrator: `SCREENS_FOLLOW_DISTRICT` is the one switch; 33 replaces them); track 3 (cut again after 33);
row 35's `573448a2eeda` and `c536611db0bd`, as this line already holds another cure of the same two chance failures; lightweight 02w (a workflow,
the integrator's to place). Row 35's `6f25abf7efde` and `566ca184d98d` are on this line already.

**Row 36 rebuilds the Path release identity.** Whatever else changes a question bank seed must be built again on top of it, not merged.

Switch ledger from the district chain's end `9c9f13f819e7`: exit 0 after 17 (after 11 to 16 it needs the joined records; from this folder's base those pass before 17).
