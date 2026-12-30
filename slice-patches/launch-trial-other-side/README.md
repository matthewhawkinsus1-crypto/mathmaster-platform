# Trial: the other side's finished work, on this branch's tip

**A trial. Not on this branch's line yet.** Base: `dbba8e702` (tree `1d5be06a6949`). Apply in number order with `git apply --index`; each file is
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
| `19-TEST-SERVER-MARKED-ONLY` | `409363907d54385d8977119f0442252e8317ab161aa00611aeff32684ed62b9c` | `af6f2d296a2c` | built-in AI lane, unchanged; Q262; audit ten TAKE | nothing |
| `20-WRITE-IT-AS-A-ROOT` | `790ba1a5eabbda57fda39d726688958bd32481642c4dceb673aad54badc11944` | `719bbc37555c` | built-in AI lane, unchanged; Q712; audit ten TAKE | nothing |
| `21-CORRECTIONS-ON-HOLD` | `7c5d602c645060c1a7febe84ce04404729e7420e290c9d66c104b48dc21cedce` | `44edc5c5e724` | built-in AI lane, unchanged; Q712; audit ten TAKE (its page writes `7c5d602c645c`, a slip: this file gives the end tree it read, `695881437c57`) | nothing |
| `22-GRADEBOOK-SAYS-WHAT-IT-FOUND` | `517581c1f4bbf6e3899f47b642f3a9a042e1a0920039bf5e8d240f96aff481a1` | `a6b8ce16a86e` | Grab the Graph lane 1a, unchanged; audit eight TAKE | nothing |
| `23-INSPECT-A-RIGHT-ANSWER` | `f04cafcb7f0f7b30013cb7169d1883f516554ee9a61031c005d101303c22c9f0` | `c31f09d596a5` | Grab the Graph lane 1b, unchanged; audit eight TAKE | nothing |
| `24-GRAB-THE-GRAPH` | `cfa930dbaf9b9be4cbda844cba0eeae09d55c3d1feda459921ac9b1274899645` | `57bdba7740c9` | Grab the Graph lane, its cut of 1c for this trial, switch off; Q718; audit eight TAKE on 1c `f6006b38bc59`, whose added and removed lines are the same | nothing |
| `25-GRAB-THE-GRAPH-LEDGER-JOIN` | `b9f0f820fed8f6a98b3b70bef7e2b6a6f8cf814aec8020bd424e61ddb963fcc4` | `139103f9221c` | Grab the Graph lane 1d, records only, unchanged; audit eight TAKE | nothing |
| `28-Row-48-settling-in` | `d6947591edab7637e2f2962e6f869edaf930bac2b00b5585fb57e7e567cdc75f` | `1571d5518863` | teacher view lane, its cut for this trial; Q347, Q720; audit nine TAKE on `7da88a0e5f42`, the same lines but for the ledger's | nothing |
| `29-Row-33-page-fills-the-window` | `53c2cd8a630eb5148ef8f8ba9b112ec0c19e247ca129bcb616b63580ec0000e6` | `52de80ed1bfb` | teacher view lane, its cut for this trial; Q347; audit nine TAKE on `1c3842acc98d`, the same lines but for the ledger's | nothing |
| `30-Ledger-joined-record-for-28` | `343b908d815509c257dbc05b80fa480866fd54f18bc2825d7d44485f584b1ee6` | `02221e7f2fed` | this lane's, records only | one record |
| `31-REGRESSION-CALCULATOR-Y-COLUMN` | `3368213ac924bf213ac579040765fe90bae62dab53cb7778e7211f156370cf5e` | `7035e7465773` | demo school administrator lane 01, unchanged; the integrator's word; audit six TAKE (its page names trees, not sums: this file gives `f1df8339e5ce` on `7e54fc738`, as there) | nothing |
| `32-SUPPORT-STATUS-LABEL` | `0811aa1ef24cde545a81de26dd38e8cdd539debf74c55e5e883ea6131a7df672` | `cf29e8ada983` | the same lane's 02, unchanged; the integrator's word; audit six TAKE (`db79e879d1e8`, as there) | nothing |
| `33-THE-LAST-PLACES-FOLLOW-THE-DISTRICT` | `13cdbc315c31386911ef7e5a235a91db2060db645819d05e5176de6ffb7d4d33` | `88667b38bf42` | the re-cut of first day 05 to 07, unchanged; asks `SCREENS_FOLLOW_DISTRICT` only, off; Q705; audit three TAKE. Owed: that lane's ten browser jobs | nothing |

The first day (02 to 08) adds 95 bytes to teacher Home by itself, less than 09 takes off: the list goes on the line only once the owner's yes to them is in by number (Q740).
18 does not go on the line without the records lane's second part (Q725).

**A pair kept OFF the line: `pair-off-the-line/`.** They apply after 32.

| # | sha256 | Tree after 32 | From |
| --- | --- | --- | --- |
| `26-RULES-ONLY-past-classes-and-sign-in-off` | `e94e3c519ccf5a6d053cf55c9292d8999e008880cbce194929879ba782d8a082` | `ba4024c3590d` | teacher view lane 1b, unchanged; audit nine TAKE; changes `firestore.rules` |
| `27-past-classes-and-sign-in-off-on-the-screens` | `5bf8177201354e30c2ef17a298f17d31530afe2bf5c6ff5f2e54a733001bc8b1` | `b8f57b0f8e47` | teacher view lane 1, unchanged; Q719; audit nine TAKE |

- **27 must never ship before 26's rules are live.** 26 is a roster row: two fields only the server may set.
- Straight after 26, off the line too, comes the rules lane's patch `7ce9d19bde67`, once audited: a roster row: two fields only the server may set.
- **Which release:** not releases 1, 2 or 3 of this line, nor the piece after 2: none of them changes `firestore.rules`. 26 goes in a rules release of its own,
  the first after them for which the integrator has the owner's yes for the rules, by number. 27 goes in the website release after that, once the live rules are read back.

**Waiting for the owner's yes, not on the list:** the tool-sample lane's set (`claude/lane-tool-sample-never-graded` at `9cb900912`; audit ten TAKE). Its 1 to 8
add bytes to the first loads, asked as Q737; its 9, 10 and two counts, Q738. Tried after 32: 1 to 8 join, with both sides kept in
`TransformationsLab.jsx` (two imports) and its ledger record; tree `c965e90e0821`.

**Ready, waiting for the integrator's word, not on the list:** the new student view's groups 5 to 9, off (`claude/lane-polish-fixes` at `85b2832933`,
`slice-patches/new-student-view/`, 1 to 11 with 1 from `on-the-trial-line/`; audit six TAKE). Tried after 33: all eleven apply; tree `a44b416b39e3`.
From `9c9f13f81` one joined ledger record is owed, in `StudentNextAssignment.jsx`; this lane writes it.

**Left out:** first day 05 to 07 as first cut (the integrator: `SCREENS_FOLLOW_DISTRICT` is the one switch; 33 replaces them); track 3 (cut again after 33);
row 35's `573448a2eeda` and `c536611db0bd`, as this line already holds another cure of the same two chance failures; lightweight 02w (a workflow,
the integrator's to place). Row 35's `6f25abf7efde` and `566ca184d98d` are on this line already.

**Row 36 rebuilds the Path release identity.** Whatever else changes a question bank seed must be built again on top of it, not merged.

Switch ledger from the district chain's end `9c9f13f819e7`: exit 0 after 17 (after 11 to 16 it needs the joined records; from this folder's base those pass before 17).
