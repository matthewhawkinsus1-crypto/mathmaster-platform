# Gate Rider: thirteen patches

**New, 24 December: `GATE-RIDER-9E-BUTTON-WORDS.patch`, after 9D, and a new cut of the join.** Not yet read by audit one. Where a press costs no try the button now says "Check my work", as other tools do; it said "Submit". Where a press costs a try nothing changes.

- **9E:** sha256 `04a4e9177dfbf72deeb1de0e766b64bbee5efc095396b6d5a59a3b4b4c0c149c`; cut on main `5083a3cd6aac95c48951c8bc15d2cf4bf755cd4c` with 1 to 9D (tree `08506121dc53dfbe3e845b74aabc52cf2b63e2a6`); tree after it `17db7b715de4ff42ad77fb3d725375059e314e34`. One word in `src/tools/gateRider/GateRider.jsx`, one new test file, one ledger row and a note. No existing test changes: the browser check that expects "Submit" presses a button that costs a try. Server functions: none.
- **The join with 9E:** `GATE-RIDER-JOIN-RECORDS-with-9E.patch`, sha256 `cf422226580a050152ee64cb00513965a33c38cd32a3207fa3ccfef3fa162c3f`. It takes the place of `GATE-RIDER-JOIN-RECORDS.patch` (`d467b0cf…`), which no longer fits, because it holds one record for the whole of `GateRider.jsx`. It differs from the old join in that one file only: 9E's row joins the rows it takes away, and the key of the row it leaves.
- **Order:** 1 to 9D, 9E, EXIT-TICKET-TIMING-ENDS (`06b166a7…`), 5, the join. Trees: EXIT-TICKET-TIMING-ENDS `3eaf81b1e05316b9f983f5f2bb81abebc5596c56`; 5 `2365c0ff3e3804b90974c4d7f16e508874e195c9`; with the join `704226a16817230cd4db7e0d5430a29332016c04`, the same when laid a second time from main. `ledger:switches` 0 after each patch, 1 on the whole stack without the join, 0 with it.
- **Switched off, 1 to 9E build main's site byte for byte (785 files).** Switched on, first load against main `5083a3cd6`: +11 bytes at sign-in, +212 student home, +220 teacher home, the same as without 9E. The budget check passes both ways.
- **What ran:** the new test, 2 of 2; with the old word back, 1 of the 2 red; with the cost never shown, the other red. On the whole stack, this tool's tests, `studentToolWords`, the exit ticket tests, the switch ledger test and `testsAffected`, 120 of 120. Lint: no error. **Not run yet on these bytes:** the browser job that opens the tool with the switch on (`pass3-student-screens-2`), queued after the last list; the full platform suite, which last ran on the stack without 9E.

**9C and the join are new cuts (23 December, 12:26 UTC).** Do not take the earlier ones: 9C `2bc0e322…`, join `2df2c602…`. Audit one found that on a phone with reduced motion the platform's words after a miss could end off the screen.

**Patch 6 must not go in without 9A.** Audit one took patch 6 on what this lane's test page showed; in the real app it was wrong in two cases. 9A corrects them. Audit one has withdrawn its TAKE of 6 on its own until 9A is in.

**First load: the student Home has only 989 compressed bytes left on main before the first-load check fails, and Gate Rider with the switch on adds about 199 of them** (off, it adds none). The 989 is the lanes lead's figure, 23 December, before main `c9734b4b6`, whose student Home is about 6,100 bytes smaller by content. On that main the switch adds +11 to sign-in, +213 to the student's first load and +223 to the teacher's.

**The switch must not go on before both of these have landed: patch 3 here, and EXIT-TICKET-TIMING-ENDS** (sha256 `864c9a38683a55e7a1c9dbfec26bc58dbff9bbea2760efb919fe8d270f7104d0`, or on main `c9734b4b6` its new cut `ec991bd7…0ded`, branch `claude/lane-polish-fixes-assignments-library`). Without the second, a teacher who leaves the Exit Ticket question out of a timed lesson can have a Gate Rider question timed as the Exit Ticket.

**What the change that turns the switch on must carry.** Found on 23 December, after audit one met it on another tool. With the switch on, in a scratch copy of the whole stack on `5083a3cd6`:

- **As it stands the sweep finds no saved work for Gate Rider, and so goes red itself.** Run 23 Dec, 22:57 to 23:07 UTC, on main `5083a3cd6` with the whole stack and the switch on, in CI's job `student-runtime-browser-gates/pass3-student-screens`: `toolDraftSyncSweep.mjs` exit 1 with one finding, `[gateRider] the sweep produced no stored record for this tool, so its runtime state was never checked against the sanitizer`. The other 26 tools were clean, and the job's other four browser commands exit 0. Why: The sweep types, taps graph planes and presses buttons whose names start with words like Check, Add or Submit. A peg here is moved with a button named "−" or "+", or by key or drag. The sweep would press only Submit, with nothing moved, and the tool then saves nothing. The sweep needs a journey of its own for this tool, as two other tools have, and the contract test's list of those tools grows by one. The lanes lead ruled at 20:46 UTC that this is a held patch of this lane's, and at 00:27 UTC on 24 December that it carries everything the switch needs and is named `HELD-GATE-RIDER-SWITCH-ON`: in no landing order, only for the change that turns the switch on, with the findings file `--write` makes. It is cut after the last round of suites and the last browser list. It edits two existing checks, `tests/browser/toolDraftSyncSweep.mjs` and `tests/platform/toolDraftSyncContract.test.mjs`; both become stricter.
- **With the switch on, 20 platform tests go red** (24 December, 00:20 UTC, whole stack on main `5083a3cd6`: `tests/platform` 22,544 tests, 22,522 pass, 20 fail, 2 skipped; `tests/tools` 2,062 of 2,062; the 18 plain checks exit 0). With the switch off none is red. In five groups, all files under `tests/platform/`:
  1. **Say "off", and must be turned round with the switch (9):** `gateRiderSwitch.test.mjs`, 5; `gateRiderTeacherSideOff.test.mjs`, 3; `switchLedger.test.mjs`, 1 (the switch's own row says off).
  2. **Need a file made again with the switch on (3):** `toolDraftSyncContract.test.mjs` (the sweep, below); `enterContractSurvey.test.mjs` (`tests/browser/enterContractSurvey.mjs --write`, a browser run, not yet tried); `serverGradingCoverageGate.test.mjs`, the coverage document (`scripts/report-server-grading-coverage.mjs --write`, tried: three count lines and one row).
  3. **Need Gate Rider added to a list, or see the tool list only as text (6):** `accessibilityCertificationContract.test.mjs` counts 26 lab tools, now 27; `toolUndoDamagedRestore.test.mjs` lists the tools that keep an Undo history; `assignmentKeySplitCoverageGate.test.mjs` needs an example question, and **then a second test in it goes red**: it wants one written decision on which of the tool's fields a student's device may hold: for the integrator. `drawnQuestionKind.test.mjs`, `toolDraftPersistenceContract.test.mjs` and `serverGradingCoverageGate.test.mjs` (the loader) read `toolRegistry.js` as text and cannot see a tool added inside a switch: the line `gateRider: () => import('./gateRider/GateRider.jsx'),` in the list itself turns them green, and `gateRiderRegistration.test.mjs`, which holds the switched line, then changes with it.
  4. **Needs a ruling (1):** `serverGradingCoverageGate.test.mjs`, "every Work View tool is declared": it takes every tool exempt from the Work View to be read-only and ungraded. Gate Rider is exempt for another reason (its picture already fills the window) and is graded.
  5. **A real fault in the tool (1):** `studentToolWords.test.mjs`. Where a press costs no try (the Math Tools Lab, a teacher's preview, a stage of a composed question) every other tool's button says "Check"; Gate Rider's says "Submit". Put right by 9E.
  Groups 2 (the document), 3 and 5 were tried together in scratch: with them, of the 73 tests in the eight files, the three still red are the second key-split test, the registration test and the ruling in group 4. A test stops at its first failure, so the others were not seen beyond it.

Nothing here is applied to this branch's tree. The integrator gave its go-ahead by file on 23 December 2026, 01:10 UTC. Audit one took patches 1, 2 and 4, and patch 3 switched off, at `ed75f6a2d`; patches 3 and 4 have changed since, and patch 1 only in its place in the switch table.

Base commit: main `44403d0d1fe9c7bdb7b7d87ab6cc6a39e4b5615e`. Switch: `GATE_RIDER`, off. Landing order is the order below. Apply each with `git apply --index`; `git write-tree` then gives the tree. In `submissionIngestion.mjs` Gate Rider lands after #929, TOOL-FEEDBACK, BLANK-SUBMIT-SPENDS-NO-TRY, REPLACEMENT-ASKS-THE-SECTION, the server guard 2A, Grab the Graph and Plane Space, so another re-cut is likely.

**What to take on main `5083a3cd6`, the newest at the time of writing (23 December, 20:20 UTC): the same patches, in the same order, as on `c31cb695c` below, but with the new cut of EXIT-TICKET-TIMING-ENDS**, sha256 `06b166a781464343d50d13452285291f313f1af66f6225466c50957e098914cb`, branch `claude/lane-polish-fixes-assignments-library` at `ecfba12f5`. The old one (`bd7687ec…`) does not apply: #901 added rows to a ledger record it also changes. Its other lines are the same. It is with audit three. Trees: EXIT-TICKET-TIMING-ENDS `834f77fe98a1a055659b4dedff487fa081d24b83`; 5 `533cace9889f752cb41101d879506eb97a4934e0`; with the join `d68dc796faf39b287282ac4b340c434635cd9c4d`; 1 `ea0be18522b2e50f9d55efb5b885e6b18e49f981`; 2 `7f14fcac0c5929a6ea620f8d8129ea5907be4028`; 3 `ab61bb918567d634d6351f26dc69556c9fabadbc`; 4 `909947a68466b7684819706e827e247cd0510021`; 6 `63f1749629bd8e8cac5d4e1a77164391518d7522`; 7 `635e0a0c99f1da9105e33cc10ee8b572590ce1fc`; 8 `50b82f4d0bb5fb6510103b06207ba382e1368f2d`; 9A `51607b561fa153427f289e5150d5c76217b5491a`; 9B `624257b7946b4ff43470a8ee3979fc3a5e323cc6`; 9C `c14bb22353a6db093b111d628117cc8f18bd52c4`; 9D `08506121dc53dfbe3e845b74aabc52cf2b63e2a6`. `ledger:switches` exits 0 after each patch, 1 on the whole stack without the join, 0 with it. This tool's tests, the exit ticket tests, the switch ledger test and #901's platform tests: 123 of 123.

**On main `7ce89961f`: the same patches, in the same order.** #951 touches none of their files. Trees: 1 `7cbfa139dc2fffa28d4e6a7183fe2cb899eb8cae`; 2 `d0cd12111e9f2814ad04a9b9557ce5e534ae19ea`; 3 `5059b20c8d4abd6556571269c15043bc8e17e26f`; 4 `33e8372b98909cdfaba2b3d66de6300429e573a5`; 6 `bbd572428c4ffdd8be82563955d54135953290a9`; 7 `83a33b19e1a58de0e4f993b7edb0cffe26491488`; 8 `37068d783c2a88ca90692f4c1da0f9ef3702bf79`; 9A `9b958a1ad26b5e7e22d0282945d2795deb65e9d8`; 9B `d94c6dbbf4963d466ef75ab7614a61847ed31b3d`; 9C `9e471b905128c6161985275b4135fa6eb01f91d7`; 9D `6cd19d66c3f6d86c6e511e0e012960c9a9bca9cc`; EXIT-TICKET-TIMING-ENDS `c7d26b2d432342774d4c98da2af9904744c8740b`; 5 `6d60d611706ea3a31a911a94d75908ae2a285f07`; with the join `1dd9fd74319cfd78ae241e1749c1ea1980719353`. `ledger:switches` exits 0 after each patch, 1 on the whole stack without the join, 0 with it. This tool's tests, the switch ledger test and the six test files #951 added or changed: 220 of 220.

**On main `716113f5d`: the same patches, in the same order.** #949 touches none of their files. Trees: 1 `240cbb7d2b9cea04bdf8122c0e7063cc59465c2c`; 2 `8573b94ba362b58e4dcbc40ad7953fc262eda8eb`; 3 `506dd9a1d4a36922fbae57a6b13dba64815f10dd`; 4 `5f3c09007bf0e326041a236cdc1189e47034ba59`; 6 `ffe5a3d5ff2e6fc647566f25a23817e3dbb9d0bc`; 7 `c5e2e35ee55f7771011e63a255c77b6cf6151bce`; 8 `b1a14e9a5f75d293927ab0e3de03b33055af67e9`; 9A `e743270e297dbdde1c1afcb7a37456e1d45894bf`; 9B `e75cbeacff0ad0c5d4a14675e5bc83255004547e`; 9C `85dae0ab432cb58a3ea9081aba5b75c116c1cd9f`; 9D `722e983aaf3b9bdd955a3e05e7413a1e9e48628f`; EXIT-TICKET-TIMING-ENDS `8ba0f39221b529c4c96b969436521564f541d388`; 5 `f8826603aab37a3b005cb05f919d52d91f94ea66`; with the join `85d76ba9303972b3a0f752e8c58f09cb347180f5`. `ledger:switches` exits 0 after each patch, 1 on the whole stack without the join, 0 with it. This tool's tests, the switch ledger test and #949's new test: 102 of 102.

**On main `6cfea1a58`: the same patches, in the same order.** #952 touches none of their files. Trees: 1 `676f7c2100f1b172766246703de9c0f0d97bfa13`; 2 `9c51a5ed2be31ecedfd471245bfe79dd695c095d`; 3 `9517316757d15e73308e51162da271e26fbd22ae`; 4 `ea4c79a305f5b57fa6f11f501a3c9fb600b3cb75`; 6 `6a3423315bc5542b842b1e27a8285f62674afc19`; 7 `993e327ce64f7c6e9d342d5c9ee2f1e441e13c6b`; 8 `09249def03c8e6bf50818f8dc044921434b89e1a`; 9A `46ab2d997683916bdddf92d71605a5c1f5ab0079`; 9B `395c8078c9a4be2293233347bb525377d558edf8`; 9C `e18d2cfb3fe62c3ee6f5f28c76e61917524a50a2`; 9D `5541f38538075a6b3a2044933d834aafff973f6d`; EXIT-TICKET-TIMING-ENDS `98f6f817f434eee0a8b433604d9456135828fb66`; 5 `4461071b2cbb60da2263972305b058b4b3e9cd82`; with the join `7f75f46ed7aa1c0f880bc020bfb18b573772d49d`. `ledger:switches` exits 0 after each patch, 1 on the whole stack without the join, 0 with it. This tool's tests, the switch ledger test and the three platform tests #952 changed: 123 of 123.

**What to take on main `c31cb695c`, in this order:** `GATE-RIDER-1-SWITCH-on-474dd9eef.patch`, `GATE-RIDER-2-GRADING-on-c31cb695c.patch`, `GATE-RIDER-3-TOOL-on-dc8f618d2.patch`, `GATE-RIDER-4-CI-on-474dd9eef.patch`, 6, 7, 8, 9A, 9B, 9C, 9D, EXIT-TICKET-TIMING-ENDS (`bd7687ec…`), 5; and `GATE-RIDER-JOIN-RECORDS.patch` last if they land as one pull request. #948 changed `submissionIngestion.mjs`, which patch 2 also changes. The code does not clash: #948 works in `decideSubmissionIngestion`, patch 2 adds an import and one test in `buildIngestedAttempt`. Only that file's ledger record clashed, so 2 is cut again from main's record with this lane's two rows added; every line it adds is the same as before. Trees: 1 `99fa90bdc251f3c0eb706be2c2e788101f9a8b75`; 2 `105c053fb97167f2f050938194315f768498f6f9`; 3 `e2967ce4284a1857452d161174a8329521b8623e`; 4 `d25f8d2b2a3c44fdc6ecff4140c66cc598ef1f94`; 6 `479d92f79fdcf406045f74fb243873aa692b482a`; 7 `777abf0f869d2772d2193b73c2370721d563424f`; 8 `ef3b0875d6129de0ffd5c6e0751cc8c0303fe6e9`; 9A `989887df10ec5433982f34cbfbdb7bbf2f192604`; 9B `52dfecd668862fdd5b801943bee046934f863b53`; 9C `fab80ff1674efc50ad2fd23ddd26a9dc0c312815`; 9D `adb7c6457b98720db6632494b569a82839c64736`; EXIT-TICKET-TIMING-ENDS `bbfa6a24cae51d372920fefc9a7d18b639c4b138`; 5 `374b487ffdbee7665bee90396f4bca2e40f4e82f`; with the join `b37f52b75077eca50eff49deb880f0a076d11868`. `ledger:switches` exits 0 after each patch, 1 on the whole stack without the join, 0 with it. On the whole stack: this tool's tests with main's ingestion, Warm-Up and switch ledger tests, 261 of 261; this tool's server tests on the emulator, 6 of 6. The full suites are queued there.

**On main `dc8f618d2`, in this order:** `GATE-RIDER-1-SWITCH-on-474dd9eef.patch`, `GATE-RIDER-2-GRADING-on-c9734b4b6.patch`, `GATE-RIDER-3-TOOL-on-dc8f618d2.patch`, `GATE-RIDER-4-CI-on-474dd9eef.patch`, 6, 7, 8, 9A, 9B, 9C, 9D, EXIT-TICKET-TIMING-ENDS (`bd7687ec…`), 5; and `GATE-RIDER-JOIN-RECORDS.patch` last if they land as one pull request. #946 added its own ledger file for `authoringIntentV5Core.js`, which patch 3 also adds, so 3 is cut again for that record alone; its code is the same, line for line, and stands clear of #946's change to how a "solve for a letter" question is read. Trees: 1 `26c198a33b326368a0073a4d7ddee35898900921`; 2 `1cfe13af45c766efedf48fff96662ed600a056b6`; 3 `64e879adff690a900c551e6388fc7a41e79e0bf8`; 4 `d8185c9f7d4a2e9a342d476ea1780b2f46fad0e7`; 6 `25873365f7ccca42ef8760a72ec85dc9e7d74886`; 7 `2cb229711af8c5d639333786b4f90bda568a41c6`; 8 `d936535fee929837a0a0ec05c6127646fa8efe96`; 9A `5c80f2ccb76f4c1c1f4fc4e28c8ef5f7f8a98d06`; 9B `326e63fc40456ae914010459101f8234912bd7c7`; 9C `2204f1d10c623b5bf1590bb37a4e6621d26f26c9`; 9D `9a085a1497d608352ae320dd9b080cb5918daf01`; EXIT-TICKET-TIMING-ENDS `89699d11711031a3311dd30cdbd2668cc0f0e0df`; 5 `bc76eeb838c5be755ceed1da52d31964db877956`; with the join `c9cdf3c3cf821105077054d9706ab02785fc9a43`. `ledger:switches` exits 0 after each patch, 1 on the whole stack without the join, 0 with it. This tool's tests, exit ticket timing and `switchLedger.test.mjs`: 104 of 104. The suites and all 83 browser jobs are running on this main.

**What to take on main `474dd9eef5ed`, in this order:** `GATE-RIDER-1-SWITCH-on-474dd9eef.patch`, `GATE-RIDER-2-GRADING-on-c9734b4b6.patch`, 3, `GATE-RIDER-4-CI-on-474dd9eef.patch`, 6, 7, 8, 9A, 9B, 9C, 9D, EXIT-TICKET-TIMING-ENDS (`ec991bd7…`), 5; and `GATE-RIDER-JOIN-RECORDS.patch` last if they land as one pull request. #942 moved the lines around this lane's in `vite.config.js` and `scripts/lib/ciAreas.mjs`, so 1 and 4 are cut again; their own lines are the same. Trees: 1 `2adf2bdce2e63570774d603ae9f27a49eb2cf907`; 2 `ce0b64ed11b45f59bb4ebfc2cc4bfe1dbb550ae3`; 3 `c9893564891e4f4b3ab5400bec03c35144a43266`; 4 `d2203a1c603a77c4016869cca2be61a1af25ab9b`; 6 `124a893ec02b736de81a6738bcffb549033b6aae`; 7 `dbdc7bd6e9dd08558c617b7178b20a8c4d1932f5`; 8 `a277fa1cfb25c534746144fee9194cf424ab0aa6`; 9A `29387b033b862ab01ea60c8d345ce895b4e15ae7`; 9B `36a56b8f2fcf7bb2303715b8535a504566c1e189`; 9C `ebb2c6072477b12932c2fde88ec628d06b844137`; 9D `fa523df589ff4ae0d58fc9be1b764bb315057112`; EXIT-TICKET-TIMING-ENDS `3700ef6a3f4bdde2a6c3363cf1f033c77225ebd0`; 5 `59acdbf103cbe11abe72bb69865adae0fbfdd64b`; with the join `45d1775a9e3777972483c0137c69e971244d83b0`. `ledger:switches` exits 0 after each patch on the one before it, 1 on the whole stack without the join, 0 with it; `switchLedger.test.mjs`, 14 of 14. What was run on this main: see What was run.

**On main `0d0883f23` (13:30 UTC):** 1 to 9D and the join apply unchanged, `ledger:switches` exit 0 after each and exit 0 for all of them with the join (tree `d2596d51e07221c578b0ef0a8a149310d5911d64`). **EXIT-TICKET-TIMING-ENDS must be its lane's cut for this main,** `bd7687ecd7ad186b260c2be27496e35568110e2df8973f2d10eba41c84793fe3` (the same code as `ec991bd7…`, which does not apply): tree after it `74b3e236f2774e0c6bf00915e4a06d964ac5fa6c`, then 5 `7b3f24267166eb90a196bc1d1d1f07bbea663635`, then the join `c302f3b4b6472447a4e02ae76fbeff5bfb219ca6`. `ledger:switches` on the whole stack against main: 1 without the join, 0 with it. This tool's tests, exit ticket timing and `switchLedger.test.mjs` there: 104 of 104. Trees: 1 `fd6194af2f8cb7a580ae29a0964688035ff84034`; 2 `8725da8254033c532ab335a487670440850f5411`; 3 `0f65bd8bca86b8e7d44efd687995a3aa49a01cbb`; 4 `ebaf5b624a96fa1b00d7b45b7f2929df2e7bc95b`; 6 `27a1406e1e8076b48c8b466fb131cf1334e271b3`; 7 `22932103b0da8c24fef03023915ee0f924bb93f9`; 8 `83a6cccbef3bd82b2ac87b287e7d88243f80ba88`; 9A `8c309cf7d2a575911686b85f0406e82d1deb80fd`; 9B `5ed8dbd385c5837cda755695d1a2bcd3e46032f5`; 9C `f1b62f80079be51cce241c20aba41f81bc986088`; 9D `1b8fdd27c64451e42101d628634cec09f3c26248`. 8 of CI's 83 browser jobs passed on this main, none red, before the run moved to the next one.

**On main `c9734b4b6`, in this order:** `GATE-RIDER-1-SWITCH-on-c9734b4b6.patch`, `GATE-RIDER-2-GRADING-on-c9734b4b6.patch`, 3, `GATE-RIDER-4-CI-on-e9327740c.patch`, 6, 7, 8, 9A, 9B, 9C, 9D. The first two are new cuts for two record files only: main added other lines at the same places in the switch table and in one ledger file. Their code is the same, line for line. Then, EXIT-TICKET-TIMING-ENDS as re-cut by its own lane for this main (`ec991bd71a0746d029ed3517098756ed819909054ed446582718e09fd6180ded`), tree `4fb8556f64699cc72187ac3f8baff7128a855891`, and 5, tree `23b4b839b5e234b944141531a852877f87ae9d34`. Of this lane's files the merges touched two of code: `functions/shared/submissionIngestion.mjs` and `vite.config.js`. **What was run on this main so far is little (see What was run); READY needs the full list there.**

**Main moved again, to `5e709c6d2` (#940, 23 December, 11:21 UTC).** The same patches in the same order apply unchanged. Trees: 1 `bc1fcccd819d901d90f3bfb954c4c4886fafa282`; 2 `8d4f652c644c3e9b60c434a2daccc30528cfd454`; 3 `b66698d44a81f73217c3eb8ea922fe9dfa77fecd`; 4 `915eb9900d49976b949d896df2ab1eddb2148e15`; 6 `cee6d6119fa937e2911f3a73adeb2541f60e59b5`; 7 `a42a024396b16a5ec44a8644de774074d53d6d57`; 8 `b724bf1d1a083d1d955bb7d8260aacb8256d6dbc`; 9A `1776f329dbe510c7f42efaad8af85209221f81d7`; 9B `e9ddcfb74973770bdecc8352f9ecfcc80f6f53d6`; 9C `f570b7e990654e206bffd7d210642b523b7b45c6`; 9D `416eac2c9da900bef60f9e580d2a57a103b17e63`; EXIT-TICKET-TIMING-ENDS `9ec1e41d60dd227073a51ac440e0f7e5c9a2fe51`; 5 `5cb7293990ff866ae32e7c1cdb9de094a2955cbd`. `switchLedger.test.mjs` on the last: 14 of 14.

**And a third time, to `480698680` (#943 and #902, 12:49 UTC).** Every patch and the join apply unchanged, in the same order. Trees: 1 `0ef94d3f775044874f91a34c7001693bb8c830e1`; 2 `30b4082e772cfc59a337b773cbcd87c2ac2ff45d`; 3 `e80f22012b1a321a05e500578ad2ab6cb39185e0`; 4 `4e4040b50db942b31051317b892328fad18db68c`; 6 `45c9c943c1e198bcce95e95f44c29d91999229e6`; 7 `37209a1a7ecd1bef1a0853c2c35a300080d5788d`; 8 `e16cee5194cf3bd7da495f4de86f15e58a75e978`; 9A `5cace3b8541e56e81ac08ffe29653f1788295353`; 9B `72acb8ad0c17ea697be76c5a58f792b2922db2cb`; 9C `15f60e75e6827f5ca0d5e6e95b0a936a4a71f182`; 9D `4ae0f54620efffcc2913cf3ce8ae3b172e9970b6`; EXIT-TICKET-TIMING-ENDS `686411a93156032fb5c162b47543c51932948464`; 5 `2c4b8b66bbbb1a6196a851baedff052cac4f0069`; with the join `ccc846d12275e884ff573a533202290cf2c05063`. `ledger:switches` exits 0 after each patch on the one before it, 1 on the whole stack without the join and 0 with it. The stack touches none of the files the two merges changed; it does touch `functions/`, so the rules suite and the emulator suites run again, on the main after it.

**One pull request, or one patch at a time?** `npm run ledger:switches` exits 0 after each patch on the one before it, and **1 on the whole stack as one branch** (six hunks without a box, 70 records gone), because later patches change lines that earlier ones added. So if they land together, add `GATE-RIDER-JOIN-RECORDS.patch` last. It changes ledger records only. With it: exit 0 on 1 to 9D (tree `428455dcc7e38b2bd6cb9451dd6dda48e9f71039`) and on 1 to 9D with EXIT-TICKET-TIMING-ENDS and 5 (tree `b36a962b6341b8f791f7e6d602fd4350af1a5691`), both on `5e709c6d2`. Landed one at a time, leave it out.

**On main `2e9ff54b9`, in this order:** 1, `GATE-RIDER-2-GRADING-on-2e9ff54b9.patch`, 3, `GATE-RIDER-4-CI-on-e9327740c.patch`, 6, 7, then EXIT-TICKET-TIMING-ENDS and 5. Then 8, 9A, 9B, 9C and 9D, in that order, held; they may also go on before EXIT-TICKET-TIMING-ENDS and 5. **Do not take the patch in `ahead/`:** it holds a test that is red on purpose. The first patch 4 stopped applying at `e9327740c`, where another step was added at the same place. The first patch 2 stopped applying at `2e9ff54b9` (#929), which adds the same ledger file; the code in it is the same, line for line.

| Patch | Goes on | What it holds | Tree after | sha256 |
| --- | --- | --- | --- | --- |
| `GATE-RIDER-1-SWITCH.patch` | main `44403d0d1fe9` | The switch, off; the arithmetic; `vite.config.js`; the switch table | `0c09c495c3932352b876d760f1ac9c74302df6e1` | `94d9794500be0846fb877feb0816ee77ae1385fd7d662d38f22aa00618684407` |
| `GATE-RIDER-2-GRADING.patch` | GATE-RIDER-1-SWITCH | **Integrator's files:** `gradingManifest.mjs`, `toolGraders.mjs`, `submissionIngestion.mjs`, the new declaration and grader; the emulator tests | `9f80124fee310ecb73be201701a023d62c77bfda` | `40f9e57d9a864fb1269fb9f687f6a73ee803d3a337e7df4de9bfa8e9176a6e2c` |
| `GATE-RIDER-3-TOOL.patch` | GATE-RIDER-2-GRADING | The tool, its registration, authoring, Pre-Flight, Full Assignment Audit, View Student Work, the browser check | `adb5edd9a6f96810bfe56b095434b6f76d4ef845` | `b228a338dfc1cf09279ec83c3c9d148555d693cb57d93cb3b38e326e6e3ba1a5` |
| `GATE-RIDER-4-CI.patch` | GATE-RIDER-3-TOOL | **Integrator's files:** `student-runtime-browser-gates.yml`, `scripts/lib/ciAreas.mjs` | `39522f28102dfe506097058bf6916b55270ee556` | `1f15029647a85e57b9df092d4693ac60f018313eb449c25fa5f5a42291cb3a4e` |
| `GATE-RIDER-5-TIMING-TEST.patch` | GATE-RIDER-4-CI, then EXIT-TICKET-TIMING-ENDS (`864c9a38…04d0`) | One test. **Red without EXIT-TICKET-TIMING-ENDS**, so it lands after it | `347c8f39b41c9dd2d88a1fa5f7b29de095fc1077` | `0c9ffe5cd09d7a00884e4078015cade3eaa2db130715d8c5c25569b7964e43bb` |
| `GATE-RIDER-6-RIDE-IN-VIEW.patch` | main `761c10b81bf7` + patches 1 to 4 | The picture stays on screen while the cart rides, and then the page moves on to what comes next; its browser check. Needs only patch 3 under it, and goes before or after 4 and 5 | `5a655d7035773aadd9be9374910113680ea5ef77` | `934e1f1561596d078321cd66b5a8de8a4fa58800898e1e0e917d7262ccdb4b56` |
| `GATE-RIDER-7-YOUR-OWN-TRACK.patch` | main `761c10b81bf7` + patches 1 to 4 and 6 | **Integrator's file:** one label in `functions/shared/serverGrading/tools/gateRider.mjs`. **And the tool's own `GateRider.jsx`:** no dead "Skip the ride" on a closed question. Their tests. After 6 | `8f1820bc8c9bb5070f7898bc7cc0056fdbba99b3` | `4206e51cd3eb5aac89aa30fc54167524caa5db0f502418ea6c29573111ac9b4b` |
| `GATE-RIDER-8-METHOD-LINES.patch` | main `2e9ff54b9` + 1 to 4, 6 and 7 as listed above | **Held.** The method lines for a closed question, written and called by nothing; their test. Both builds, switch off and on, are byte for byte the same with it and without | `c7fcb55205fcdcf4f4bd2f7bf33c1dbfbe9ed9d9` | `18f31659f8a1517748c2f82fbc827932089358a2f568025004798110619f319c` |
| `GATE-RIDER-9A-REAL-APP.patch` | the same + 8 | **Held. Corrects patch 6, which was audited.** After the third miss with reduced motion the page goes on to the closed card, and after a right answer to "Correct!". The browser check in the real app | `d0e4eae53f893f77ca757226e332859ee4b3a042` | `632d0c58d277e47ef6e782d60f6a6dfab1b6bac4bf5a0f44312ef6934a68e31a` |
| `GATE-RIDER-9B-THE-RIDE.patch` | the same + 9A | **Held.** The cart only where the track is; the result seen when the cart has stopped | `16c1a126c6c7bd76a3758adfaa5af1ba1b59fd7f` | `e1fb0494d20500ad201760304ae23622a91a3770261c70d8846d49dc5031cffa` |
| `GATE-RIDER-9C-ROOM.patch` | the same + 9B | **Held.** The layout at all five sizes, with the reference sheet and at 200% text; the ride on a phone; the "nothing moved" sentence brought into view | `6e9d6a1002db2d107d04af2a866cf57a9c75aa16` | `e5147cd046ef6e7d0d57af876feb10a4618e3abee822db80096611afb97d4b2e` |
| `GATE-RIDER-9D-METHOD-NOTE.patch` | the same + 9C | **Held.** The note and test of patch 8, corrected as ruled. No code | `a2083394687789cb85ed693154d1f575d9dc673a` | `9716ac8aedbb6fef260aeb525d9ca2dd8985fbc8a0853114702512af81d2381d` |
| `ahead/GATE-RIDER-10-METHOD-TEST-AHEAD.patch` | the same + 9D | **Not to be taken.** One test, red until a screen calls the lines. Was number 9; now also holds a question whose lines name all three pegs | `1b33360eb1b7bc1623ad2b8a6a85136c19a159ad` | `f7ecc282c511f0b857c66c82e58ced516eedc95c2d0e58b2e47e1e71b8bf63fd` |
| `GATE-RIDER-2-GRADING-on-2e9ff54b9.patch` | main `2e9ff54b9` + patch 1 | Patch 2 for that main: its two ledger lines join #929's file | `4adfc8d291c9ed84483470ad3b1b6825470a4b0d` | `dbcdf439b4c8a78476e566ed68138565c58af2ce0a52588ccc51c834b0b018bc` |
| `GATE-RIDER-1-SWITCH-on-474dd9eef.patch` | main `474dd9eef` | Patch 1 for that main, whose imports in `vite.config.js` are in another order | `2adf2bdce2e63570774d603ae9f27a49eb2cf907` | `6db5f0b00b4b411934f9e4519fa8ccf428a9bb87fabe0e8301083c681ce62e0f` |
| `GATE-RIDER-4-CI-on-474dd9eef.patch` | the same + 1 to 3 | Patch 4 for that main, which adds a line beside this one in `ciAreas.mjs` | `d2203a1c603a77c4016869cca2be61a1af25ab9b` | `46e85519deefaf6c5616252785c5a1e26647eb36d734d01a450d8c80a06636a5` |
| `GATE-RIDER-3-TOOL-on-dc8f618d2.patch` | main `dc8f618d2` + 1 and 2 | Patch 3 for that main: its ledger records join main's in one file | `64e879adff690a900c551e6388fc7a41e79e0bf8` | `e10029f6080b56117a5d6451722cb6e40bb45852f8f071487fc4eb0d94945bab` |
| `GATE-RIDER-2-GRADING-on-c31cb695c.patch` | main `c31cb695c` + 1 | Patch 2 for that main: its two ledger lines join #948's | `105c053fb97167f2f050938194315f768498f6f9` | `bbee6394bf6cb2671a67cfa5701327cb48848bec39d541db02cdb16efed65931` |
| `GATE-RIDER-JOIN-RECORDS.patch` | main `5e709c6d2` + the whole stack, or 1 to 9D | Ledger records only, for landing them as one pull request | `b36a962b6341b8f791f7e6d602fd4350af1a5691` | `d467b0cfb4e8048b19f99fa7969d8c6a4f3a2ac2ab84e119408064d863fd7068` |
| `GATE-RIDER-1-SWITCH-on-c9734b4b6.patch` | main `c9734b4b6` | Patch 1 for that main: its line joins two new ones in the switch table | `680b32c6109035690795338e1bc9cfbcd37cb41a` | `f3e914cab4afc8ae177e0465c3d2b8e9b54a385c246d8d96807d8e1f34edc035` |
| `GATE-RIDER-2-GRADING-on-c9734b4b6.patch` | the same + that patch 1 | Patch 2 for that main: its two ledger lines join main's new ones | `96769296893a717f4e30bab6798f315d552feabe` | `faf3d360dbefcbcf9a965c18018f7099ec2dab9ae3f90a53a9c42d13cba94460` |
| `GATE-RIDER-4-CI-on-e9327740c.patch` | main `e9327740c` + patches 1 to 3 | Patch 4 for that main and later | `dc3496781ce220cce9652546f78cfed5e71bbc3e` | `c3f3843aaf67f9aa330baaef52a2bc04929044fd212d543495a345cd50c612f0` |

Trees after each on `c9734b4b6`, each with the switch ledger and `tests/platform/switchLedger.test.mjs` (14 of 14) at exit 0: 1 `680b32c6109035690795338e1bc9cfbcd37cb41a`; 2 `96769296893a717f4e30bab6798f315d552feabe`; 3 `14d6f242150fa9fce789329e5d5ac1244cbf724d`; 4 `2e9ffb9ea1881723353d2ee4f9626551b7bc01f4`; 6 `7d46f1184459ead8ad1502f34523e713997c7bbe`; 7 `f1ddc32ce744a26eaf9287df867915d2759bf0d9`; 8 `bf50c6c3aaab8c8f038b288ff2cab35c8778133b`; 9A `624c8dee34ee42a6b496217a01d6654715378cab`; 9B `6cb1aa14c8afe59505083f4ac45f743c284bc3ae`; 9C `d0d8d6a5b23006b2220eb2bbfc62db98e3930aab`; 9D `4e9d3f6ea1b201fdede1ee1a8e2ba098381fcae3`. On `2e9ff54b9`: 8 `c7fcb55205fcdcf4f4bd2f7bf33c1dbfbe9ed9d9`, then 9A to 9D as in the table above.

Trees after each of 1 to 7, on the three mains before it. The switch ledger exits 0 at every step on `2e9ff54b9`; on the two earlier mains it was run up to patch 6.

| After | on `761c10b81bf7` | on `e9327740c` | on `2e9ff54b9` |
| --- | --- | --- | --- |
| 1 | `22bd3ed71ec6e0516d61e6e5eb51d4ef35c0fae0` | `9bb53132e8552f67473a598b50493207739baad1` | `99d87492129868c372e6392ccab654de7c90b2d1` |
| 2 (on `2e9ff54b9`, the new cut) | `57da3cef929165e6a1ae4a32ed2a91cc872006d0` | `8d42696a2a1cb09ace66dc2fea76ad71d5a5762d` | `4adfc8d291c9ed84483470ad3b1b6825470a4b0d` |
| 3 | `135dec85fc4777418ff4e4ebf705c8f2e8240117` | `c6b30531236aae18124d62c913a65e71b09e73a3` | `83c3f7e56c358171bd97254745814c47777ffc87` |
| 4 (from `e9327740c`, the new cut) | `278bc9b079c444d0d3bd17f6a7cf4c2793297335` | `dc3496781ce220cce9652546f78cfed5e71bbc3e` | `e38eff232b7bd3c416c4084f565edbe0efe46bfd` |
| 6 | `5a655d7035773aadd9be9374910113680ea5ef77` | `6144eb075239d91b3dcb5e4c47593171c0485d6f` | `955b301190c27367078ea7f94a295ce712441551` |
| 7 | `8f1820bc8c9bb5070f7898bc7cc0056fdbba99b3` | `59b66750a0f06750cd504571c5d5e2101f886ead` | `1efefbe8801b59c16b2a062f1cea209561749fbb` |
| EXIT-TICKET-TIMING-ENDS | `5b21c53e53fb049f5fc6bc153ea77be6d371dc58` | `1a83332e4546dadf6c280a7b8363ca33c5cb2533` | `3ac934c0d7e328be6f75a1696ddac185744019ac` |
| 5 | `ab37b6aa64f1e8bff9a3a16d5e95984ffdc86925` | `26f63fbb571b4a266e76de3f589e89eb5a74dca6` | `f63932457d181609fc6eb3291d2dc95d81cbe721` |

On `761c10b81bf7`, taking 5 before 6 and 7 ends on the same tree.

## Patch 6: the ride stays in view, and then the page moves on

Do not take the earlier cuts: `d13c723b…`, `1aa5d169…` and `edd40bc4…`. None of them noticed a student scrolling with a finger, which audit one found. The second also had a fault this lane found itself: under reduced motion the page moved to the closed card at once, the card then grew by 32 pixels as its mathematics was set, and its last line slid under the bottom bar. The page now follows the card for up to two seconds while it settles.

After Submit the page scrolls to the words of the verdict, and at 1366 by 768 that took the top of the picture under the app's bars. Now the picture and the tool's own verdict stay in view while the cart rides. When it stops, the page goes as far as it must to show what comes next (the lanes lead's ruling, 23 December, 04:43 UTC). Measured on the test page with a copy of the lesson's bars (`gateRider.html?shell=app`), the same from the top of the page and with the tool scrolled up to work on it:

**Wrong in two cases, found later in the real app; patch 9A corrects both.** The test page lacks the second row the lesson's bottom bar grows when a question closes: in the real app, at 1366 by 768, the platform's "Correct!" was hidden behind it, not 92% in view as below. And with reduced motion on, a question missed three times stopped at the first line of its closed card.

| Outcome | Picture during the ride, before this patch | Picture during the ride, now | The tool's verdict during the ride | The platform's words during the ride, then after it | What comes next, and is it in view after the ride |
| --- | --- | --- | --- | --- | --- |
| Right | 95% | 100% | 100% | 92%, 92% | Next, on the lesson's bar: yes. Nothing moves; the picture stays at 100% |
| First miss | 100% | 100% | 100% | 100%, 100% | Submit, for another try: yes. Nothing moves; the picture stays at 100% |
| Second miss, which offers a hint | 71% | 100% | 100% | 66%, 100% | "Show a hint": yes. The picture is then at 71% |
| The miss that closes the question | 87% | 100% | 100% | 0%, 100% | The whole closed card, with its worked solution panel: yes. The picture is then off screen |

- **Reduced motion:** no ride plays, so the page goes to what comes next at once, in one step, with no smooth scroll.
- **The focus does not move** when the page does. After the closing miss the platform itself puts it on the closed card, as it did before. "Skip the ride" goes away when it is used; a keyboard user's focus used to be lost with it and now goes to the first peg.
- **A student who scrolls during the ride**, by wheel, key or finger, is left where they went, and the page stops following the closed card as soon as they do. Dragging the scroll bar is not noticed.
- The change is in the tool's own two files. Nothing of the platform's is edited.

## Patch 7: the track's label, and no dead button

It touches two product files: the grader, for the label, and `GateRider.jsx`, for the button. The first cut, `bfac08ca…`, held only the label.

**The label.** After the last try, the closed card lists the student's work under "Your answers". The track was labelled "The track the student built", which is how one speaks to a teacher. That label is the only thing changed in the grader.

**The words are the owner's.** Two candidates:

1. **"The track"** (this lane's pick, and what the patch holds). The teacher sees the same label in the student's work, where it reads right too, and View Student Work already says "The track".
2. **"Your track"**. Warmer for the student, but wrong on the teacher's screen.

`tests/platform/gateRiderSpeaksToTheStudent.test.mjs` holds that no word the grader gives back, and none written in a file the student's screen draws from, speaks of "the student". The teacher's own note in the tool is the one exception. It was shown red with the old label put back, and with such a sentence added to the tool.

**The button.** The platform locks the whole tool the moment a question closes, after a right answer as well as the last miss, so "Skip the ride" was drawn there greyed out. It is no longer drawn on a closed question. The ride lasts at most three seconds, and a student can scroll on at any time. Where the button is still offered, it goes away when the ride ends; a keyboard focus on it then moves to the first peg, whether the student used it or the ride ended by itself. The browser check holds both, and that a question closed from the keyboard leaves the focus on what comes next: the bar's Next, or the closed card. The first two were shown red with their lines removed; the last is the platform's own behaviour, now held.

## Patch 8 and the test written ahead: the method lines

The design and its two conditions: [build-gate-rider-worked-solution.md](../../docs/handoffs/lanes/build-gate-rider-worked-solution.md). It waits for the integrator's design check before a screen may call the lines.

- **Patch 8** adds `functions/shared/toolMath/gateRider/gateRiderMethod.mjs` and its six tests. Three mutations each turned them red. `tests/tools`, whole folder: 2,058 of 2,058. On `2e9ff54b9` with patches 1 to 8 and EXIT-TICKET-TIMING-ENDS (tree `acf2712ef1c8221452a41f02868861cf58027b45`): the full platform suite, once, alone: 22,224 tests, 22,222 pass, 0 fail, 2 skipped.
- **`ahead/GATE-RIDER-10`** (was number 9): 10 of its 14 cases pass and 4 fail, on purpose. Each state is tried on two questions, one of them the question whose lines name all three pegs. In a scratch copy that calls the lines, 14 of 14 pass; shown too early, the eight open cases fail; shown while the result is held back as well, all ten fail.

## Patches 9A to 9D: what the walk in the real app found

**9A corrects patch 6, which had been audited.** The two cases audit one's own run could not see, because this lane's test page could open on the third try and its bottom bar never grew:

1. **Three misses from the first, with reduced motion on.** The tool is told of a miss that offers a hint, and a moment later of a question that has closed. The page went to the hint and stayed, with one line of the closed card showing. It now goes on.
2. **A right answer at 1366 by 768.** The lesson's bottom bar grows a second row as the question closes, over "Correct!". The page now moves on to it.

**9B, the ride.** The cart is drawn only where all of it stands on the track inside the picture. "The cart stopped." and "Every gate cleared." are seen once it has stopped; a screen reader has them at once, as before. The page then rests one second before it moves on. A ride lasts between 1.2 and 3 seconds.

**9C, room.** The layout follows the tool's own width and the student's text size. No name is cut and every button can be pressed at all five sizes, at 200% text at all five, and with the reference sheet open. Below 1000 pixels wide the app lays the sheet over the work of every tool, so there it was opened and closed again. On a phone the picture stays in view while the cart rides, though the lesson itself scrolls back to Submit.

**No new words.** A student who presses Submit with nothing moved is told what they were told before: "Nothing has been moved yet. Slide a peg or change the stretch first." It is now brought into view each time.

**What 9C does not fix, on a phone held sideways (844 by 390).** The lesson's own bars leave about 150 to 175 pixels. The closed card and the platform's "Not quite" box with "Show a hint" are taller than that, so they show from their first line and the rest needs a scroll. After the last miss the row of numbers under the picture is cut while the cart rides.

**9D** changes the note and the test of patch 8, and no code: the lines of some questions together name every peg.

Pictures after the change, drawn in CI's fonts: [laptop](../../docs/handoffs/lanes/build-gate-rider-walk/after-laptop.png), [phone](../../docs/handoffs/lanes/build-gate-rider-walk/after-phone.png), [phone held sideways](../../docs/handoffs/lanes/build-gate-rider-walk/after-phone-sideways.png). The pictures before are in the same folder, drawn in Inter.

**The second cut of 9C.** On a phone the lesson gives the focus back to Submit as the verdict comes, and scrolls to it one frame later. 9C undid that only while a cart rode, and with reduced motion no cart rides. It now also does so while the page settles on what comes next. This lane's check had passed because its browser said it was offline: the lesson then draws "Waiting for connection", which made the page scroll once more and hid the fault. The check now says it is online, with a no-connection case beside it.

| Two misses with reduced motion, 8 lessons a size, 390x844 and 844x390 | Old cut: looks where the words were off screen | New cut |
| --- | --- | --- |
| Online, normal speed | 24 of 32 | 0 of 32 |
| Online, processor four times slower | 16 of 32 | 0 of 32 |
| No connection, normal speed | 0 of 32 | 0 of 32 |
| No connection, four times slower | 2 of 32 | 0 of 32 |

### Existing checks these patches edit

| Check | Patch | What changed | Main's own copy on the patched code |
| --- | --- | --- | --- |
| `tests/platform/forcedColorsStylesheet.test.mjs` | 3 | One line added to the list of drawings: Gate Rider's picture. No expectation changed | exit 0, 28 of 28 |
| `tests/platform/fixtures/toolDraftScenes.mjs` and `helpers/toolDraftRender.mjs` | 3 | A scene for Gate Rider, and its switch. No expectation changed | `toolDraftRestoreSweep`: exit 1, one of 4: "every field a tool keeps in its draft is rendered by a scene". That is the test asking for the scene. `toolDraftDamagedRestore` and `moduleDraftDamagedRestore`: exit 0 |
| `tests/browser/gateRider.mjs`, this lane's own, not on main | 9A | The section INVIEW is retired, as the lanes lead ruled: its page could start at the third try. The same things and more are now checked in `gateRiderApp.mjs` | Not on main. Patch 8's copy of INVIEW on the patched code: exit 1, at its first miss, "the cart was still rolling at every look", because 9B makes a short ride shorter. It stops there; its later cases were not reached |
| `tests/browser/gateRiderApp.mjs`, this lane's own | 9C | Three more sizes, a new section, more checks. At 844 by 390 only, "all in view" became "from its first line, as much as fits", for the reason above | Not on main |
| `tests/tools/gateRiderMethod.test.mjs`, this lane's own | 9D | One title, "no line holds a right track" to "no line writes out a right track", and one new test | Not on main |

## Exit Tickets, Quizzes and Tests (the owner, Q257)

**Which patch could let a Gate Rider question into one: only patch 3.** It registers the tool, reads the `gateRider` block and holds the check. Patches 1 and 2 give a teacher nothing to add; 4 and 5 are CI and a test.

Every way in found so far, with the switch on, and the earlier patch 3s that allowed it. Take none of the earlier ones: `6ee0d428…`, `8f1f0989…`, `69d525f4…`, `89059f14…`, `60ca5d23…`.

| How one got in | First patch 3, `6ee0d428…` | Second patch 3, `8f1f0989…` | Now |
| --- | --- | --- | --- |
| A question marked "classwork" in an Exit Ticket, Quiz or Test section | yes | no | no |
| A section role the platform does not know ("exitTicket", "exam"), the question saying the same | yes | no | no |
| The same, the question saying "classwork": Pre-Flight rewrites the section's role before any check sees it (found by the Balance lane) | yes | yes | no |
| One inside another question, as a version or a stage | yes | no | no |
| An assignment whose instructional purpose is Assessment, a choice on the set-up screen (found by the Balance lane) | yes | yes | no |
| A classwork question marked `isDOL`, which makes it the Exit Ticket | yes | yes | no |
| A classwork section titled Exit Ticket, DOL, Quiz or Test | yes | yes | no |
| One titled another way: "Quiz 3", "Unit 2 Test", "Exit slip", "exit-ticket", "Final Exam" (found by the Balance lane) | yes | yes | no |
| An assignment whose own title reads that way | yes | yes | no |
| A repair pasted into Full Assignment Audit, by either of its two buttons (found by audit one) | yes | yes | no |

The check is a list of where it may go: Warm-Up, Classwork and Practice, by the section's role, the role as handed in and the question's own. The purposes are a list of what is allowed as well. `tests/platform/gateRiderKeptOutOfTests.test.mjs` tries every row, every purpose the set-up screen offers, and missing and repeated ids.

**Every screen that sends question content was looked for, and each asks before it sends:** create, set-up, the question editor, copy, "Repair from the library" and "Apply Corrected Question" run the whole of Pre-Flight. Full Assignment Audit runs no Pre-Flight, so patch 3 adds this one check to it, inside the switch, before "Apply Selected Repairs" and before "Create corrected release" (`FullAssignmentAudit.jsx`). The content upgrade screen sends no content of its own. Twenty-eight mutations of the rule and of those screens each turned a test red.

**The list of cases is the same as The Balance's** at `043a0330f`: the same roles, titles, purposes, marks, nesting, ids and screens, and the title rule letter for letter. Its test file, renamed for Gate Rider, passed 13 of 14 against this check; the other compares The Balance's own wording. Gate Rider's test adds the title "DOL / Exit Ticket", the purpose "exam", Full Assignment Audit and "Apply Corrected Question", which The Balance's did not have at that commit.

### Note for the owner: a title is a sign, not a guarantee

The check reads titles only to catch a section that was mistyped or named as a test. It catches "Exit Ticket", "Quiz 3", "Unit 2 Test" and "Final Exam". It does not catch every name a teacher may choose: "Quiz #3", "Polynomials Test", "DOL3" and "Retest" pass. What decides is the section's type. A section whose type is Exit Ticket, Quiz or Test is always refused; a Classwork section named "Polynomials Test" still runs as classwork, with three tries.

### What this does not cover

- The server does not refuse to mark a Gate Rider answer in an Exit Ticket stored some other way, such as by a script.
- A pasted lesson with a section type the platform does not know, and a title that says nothing, becomes a real Classwork section for every tool, and may hold one.
- Exit ticket timing: see the top of this page.

## What was run

**On main `474dd9eef`**, the whole stack with the join (tree `45d1775a9e3777972483c0137c69e971244d83b0`), every number below with 0 failed:

| Check | Result |
| --- | --- |
| The full platform suite | 22,321 tests, 22,319 pass, 2 skipped |
| `tests/tools` | 2,062 of 2,062 |
| The 18 plain checks of `full-platform-suite.yml`, `ledger:switches` and lint among them | each exit 0 |
| The Firestore rules suite | 481 of 481 |
| Emulator suites: `test:challenge-finish` (all of `tests/integration/*.test.mjs`), callable boundaries, callable isolation, Warm-Up reopen, My Path journey, secure exam auto-finalize | 714, 108, 5, 1, 12 and 11, all pass |
| Patches 1 to 9D, switched off | byte for byte that main's, 784 files |
| First load by content, switch on | +11 sign-in, +213 student, +223 teacher |

The other emulator suites of that workflow, mostly the district ones, were not run.

**In CI's fonts** (23 December, whole stack with the join on main `0d0883f23`, tree `c302f3b4b6472447a4e02ae76fbeff5bfb219ca6`): the real app, 329 checks, 0 failed; the older page, 828 checks, 0 failed; both with the formula fonts loading too. **Every browser result below was drawn in Inter, which is narrower than CI's DejaVu Sans, so none of its layout measurements count** (the lanes lead's ruling, 14:12 UTC).

**The second cut of 9C** (23 December, whole stack with the join on main `5e709c6d2`, tree `b36a962b6341b8f791f7e6d602fd4350af1a5691`; what is below this was run on the first cut, which differs in three lines of `GateRider.jsx` and in the check):

- The real app, `gateRiderApp.mjs`, ten times, in two streams, in the shared rig's sealed network, browser online: 329 checks, 0 failed, each time. The older test page: 828 checks, 0 failed.
- Ten mutations of 9C, each red at its own place, with the browser online.
- 118 of 118 node tests (this tool's, exit ticket timing, forced colours). `ledger:switches` exits 1 without the join and 0 with it. `switchLedger.test.mjs`, 14 of 14. Lint and the writing check pass.
- Patches 1 to 9D switched off: byte for byte that main's (784 files). First load by content, switch on: +11, +213 and +223.
- **Not run again on this cut:** the full platform suite, `tests/tools` and the other plain checks.

**With patches 9A to 9D** (23 December, main `2e9ff54b9`):

- **The real app** (`tests/browser/gateRiderApp.mjs`; `gateRider.mjs` runs it too, so CI's step does): the platform's own signed-in student screen on the repository's made-up school, a lesson of made-up Gate Rider questions, every try sent from the first, at 1366x768, 1024x768, 768x1024, 390x844 and 844x390: 299 checks, 0 failed (**run offline without meaning to; see the second cut of 9C**). No request left the machine. The database there is the repository's in-memory stand-in, not the emulators.
- The older test page at 1366 by 768: 828 checks, 0 failed.
- **Mutations.** 9A: ten, each red. 9B: five, each red. 9C: thirteen, each red; seven of them ran before the last simplification, which left the code they break as it was. Three more did not turn a check red, and the code they touched was taken out.
- Off build with everything: byte for byte main's (784 files). First load by content, switch on: +10 sign-in, +198 student, +207 teacher, as before 9A; off, 0. The budget check passes on both builds.
- This tool's tests in node, 78 of 78. `tests/tools`, whole folder: 2,060 of 2,060. The full platform suite with EXIT-TICKET-TIMING-ENDS and 5 (tree `3187b68e11d7a0189ae99af3b49e4505fb532790`): 22,224 tests, 22,222 pass, 0 fail, 2 skipped, run beside the browser jobs.
- The plain checks of `full-platform-suite.yml`, on that tree: 17 commands, each exit 0 (Path release, Algebra seeds, release authority, the three Challenge audits, SAT, ACT, TSIA2 and CCMR seeds, the authoring validator, the authoring boundary, legacy source, theme colours, answer acceptance, lint). On main alone they were not run here; CI's run 51261092933 on that commit passed. The ledger exits 0 for each patch.
- Not run for 9A to 9D: the emulator suites and the functions manifest. No server file changes; 9D changes a comment in one shared file nothing calls.
- **On main `716113f5d`**, the whole stack with the join (tree `85d76ba9303972b3a0f752e8c58f09cb347180f5`): the 31 emulator suites of `full-platform-suite.yml` that earlier lists here leave out, 362 of 362; `build:firebase`, exit 0; the rules suite, 481 of 481; the other six emulator suites, 858 of 858; `tests/tools`, 2,062 of 2,062; 18 plain checks at exit 0. With 1 to 9D alone and the switch off, the build is byte for byte that main's (784 files). First load with the switch on, by content: sign-in +10, student +211, teacher +219. The full platform suite: 22,518 tests, 22,516 pass, 0 fail, 2 skipped. CI's browser jobs: the lane's status file.
- **On main `dc8f618d2`**, the whole stack with the join (tree `c9cdf3c3cf821105077054d9706ab02785fc9a43`): the full platform suite, 22,383 tests, 22,381 pass, 0 fail, 2 skipped; `tests/tools`, 2,062 of 2,062; 18 plain checks at exit 0; the rules suite, 481 of 481; six emulator suites, 853 of 853. With 1 to 9D alone and the switch off, the build is byte for byte that main's (784 files). First load with the switch on, by content: sign-in +10, student +211, teacher +219. CI's browser jobs: the lane's status file.
- **On main `c9734b4b6`**, patches 1 to 9D: this tool's tests with main's own `serverDecidesEveryMark`, the forced-colours test and `testsAffected`, 119 of 119; the emulator tests, 6 of 6; the off build byte for byte that main's (784 files); first load by content, switch on, +11, +213 and +223, off 0; lint exit 0; with the re-cut EXIT-TICKET-TIMING-ENDS and 5, 59 of 59. With EXIT-TICKET-TIMING-ENDS and 5: the full platform suite, 22,276 tests, 22,274 pass, 0 fail, 2 skipped; `tests/tools`, 2,060 of 2,060; 17 of the 18 plain checks exit 0, and the eighteenth, `ledger:switches`, exits 1 on the whole stack without the join. Its new rule, that the server keeps no device's mark for a question it can mark, suits Gate Rider: the server marks every try, and holds work it cannot read.
- **On main `5e709c6d2`**, the whole stack: `tests/tools`, 2,062 of 2,062; the plain checks as above, and `ledger:switches` exits 0 with the join; the real app, 299 checks, and the older page, 828, 0 failed; patches 1 to 9D switched off, byte for byte that main's (784 files); first load by content, switch on, +11, +213 and +223. EXIT-TICKET-TIMING-ENDS is not behind this switch, so with it the off build differs from main's, as it should. The platform suite was not run again on this main, whose four changed files are not used here.
- **CI's browser jobs**: the table is in the [status page](../../docs/handoffs/lanes/build-gate-rider.md#cis-browser-checks).


**With patches 6 and 7** (23 December):

- Browser check on `2e9ff54b9` with everything: 10 sections, 947 checks, all pass. No request left the machine. The new section, INVIEW, was shown red by eleven mutations: no scroll margin, moving on too early, never moving on, not following the card as it grows, smooth scrolling under reduced motion, the student's own scroll by wheel, by key and by finger not noticed, the dead button back, and the focus lost with the button when skipped and when the ride ends. The first eight were run on the cuts before; the code they break has not changed.
- The test page now moves the question's record on after each try, as the app does; before, a third miss did not close the question there.
- Off build on `2e9ff54b9`, patches 1 to 4, 6 and 7: byte for byte main's (784 files). First load by content, switch on: +10 sign-in, +198 student, +207 teacher; patches 6 and 7 add nothing measurable to it.
- On `2e9ff54b9` with all seven and EXIT-TICKET-TIMING-ENDS: this tool's tests, the timing tests, the forced-colours test and the CI plan tests, 188 of 188. The emulator tests, 6 of 6, and #929's own emulator test beside patch 2, 3 of 3. The full platform suite, once, alone: 22,224 tests, 22,222 pass, 0 fail, 2 skipped.
- Lint, the writing check and the theme-colour audit pass.
- Not run again: the functions manifest. In the grader, patch 7 changes one label that `ingestStudentSubmissions` stores; no function is added or removed.

**On the first cut, main `44403d0d1fe9`, patches 1 to 5:**

- Each patch applied from its file in order gives the tree above; the switch ledger exits 0 for each. Lint, the writing check and the theme-colour audit pass.
- This tool's platform tests: 45 of 45 on patches 1 to 4. With EXIT-TICKET-TIMING-ENDS and patch 5, and that patch's own test: 57 of 57. Without it, patch 5's test fails because the Gate Rider question is timed as the Exit Ticket.
- The off build is byte for byte main's (784 files), `FullAssignmentAudit.jsx` included.
- First load, by content, names held still: 0 bytes off. On: +11 sign-in, +199 student, +208 teacher, the same under two different build stamps. As built, with new file names, it moves with the stamp: +14, +210, +217 under one and +19, +241, +247 under the other. The cut before this one measured +11, +193, +202 by content. Audit one's +11, +189, +198 on that cut was not reproduced here; the figures by content are the ones to use.
- Functions: 280 on main and here, every definition identical. No new server function; `ingestStudentSubmissions` marks it.
- The emulator tests, 6 of 6, and the browser check, 828 checks at 1366 by 768, in a network namespace with only the loopback address. The browser also refuses and logs every request off this machine: the page tried none.
- The full platform suite on patches 1 to 4, once, alone, with history fetched: 22,204 tests, 22,202 pass, 0 fail, 2 skipped. `tests/tools`: 2,052 tests, 2,052 pass, 0 fail. (A first run was lost when the container restarted.)

**On the cut before** (main `06dfdc16382a`, patch 3 `60ca5d23…`): full platform suite, 22,194 tests, 22,192 pass, 0 fail, 2 skipped; `tests/tools` 0 fail.

**Not run:** patch 4's step on GitHub; Full Assignment Audit in a browser (its check and its two sends were tested in node).
