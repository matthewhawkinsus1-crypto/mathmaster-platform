# Patches of the whole-bank checker lane

Bases: `main` is `c9734b4b6` for the checker and `e9327740c` for the ASVAB files, unless a row says otherwise. Hashes are sha256. Nothing here is ready to merge until it is audited.

| Patch | Base (tree) | Tree after | sha256 | State |
|---|---|---|---|---|
| `WHOLE-BANK-CHECKER.patch` | main `6cfea1a58`, then SECURE-TEST-FACTORED-FORM-ACCEPTED, then SECURE-TEST-FACTOR-BOX-KEY (`b456ab5bf9f5`) | `b32b86c749b7` | `430bdf8fcfe47c4f4f25e1f1067201ae1b9baf1830b5865b26d3309c59b29e71` | **Cut again after #941**, which changed 132 answers nobody had read; the check went red, as it should. They were read by one AI session, the lane that wrote the check, and no fault was found. Only the record and a table of who read what have changed since `d3d76b7b7b8c…`, which audit two confirmed up to `dc8f618d2`. **Audit two: CONFIRMED, TAKE.** It read all 138 changed answers in other versions, and compared 6,490 accepted spellings with their keys by calculation: no fault. SECURE-TEST-FACTOR-BOX-KEY, which this sits on, is being cut again by its own lane; only its test is said to change. It adds five names to a safety test's list, so it needs a yes that is not this lane's. Nothing visible changes |
| `ASVAB-1-ACROSS-A-BRACKET.patch` | main (`d66b9a01062e`) | `dd2569aee814` | `cd2942f8bb35a7c41f63bcab22dbb9850d99c06aa35b81d8e987be163332eee7` | audit two: TAKE, on the owner's yes |
| `ASVAB-2-SECOND-DRUM.patch` | on ASVAB-1 | `3bed4319d67c` | `66ace9a426a9c30a2eb3eeeec105082e3a9c6ae297aac2bee077f4f4075bc4a0` | audit two: TAKE, on the owner's yes |
| `ASVAB-3-FRACTION-QUOTIENT.patch` | on ASVAB-2 | `04ffd1ffa446` | `c03350d075084adc9f3929596e322090fe7fde31f3aa7fc14a35b485a933540a` | audit two: TAKE, on the owner's yes |
| `ASVAB-5-LEAST-NEGATIVE.patch` | on ASVAB-3 | `739e482c0cf9` | `306e088be88e2f9bb8f3bf8a14ab4e6bd7f10f04c9edefde7488a1e75238117f` | audit two: TAKE, on the owner's yes |
| `ASVAB-6-ANGLE-BESIDE.patch` | on ASVAB-5 | `28db99d470b6` | `8ff0a56f818b7a87aa9c84d1da226e6cf91d7a8aae208985ea500a3aaefec9b5` | audit two: TAKE, on the owner's yes |
| `ASVAB-FIVE-ON-MAIN.patch` | main `2e9ff54b9` (`0a1d00e22b8e`) | `5c26f28ca42c` | `3bcfc241797f29cbc499351d6de7bd21ec7f2eb3385157fa311fc3ef643669e9` | the same five in one file. **Use it when they land in one pull request**: the five separate files then leave 4 switch-ledger entries unmatched, and CI goes red. Only the ledger record and its notes differ. **Cut again on 23 December:** each of its five notes now says that My Math Path keeps the old ASVAB questions until "Refresh ASVAB release" is pressed. Nothing else moved since `4bef3a5c…`, which audit two confirmed. Applies on `main` `c9734b4b6` too. The switch ledger and writing checks exit 0. Waits for the owner's yes |
| `ASVAB-FIVE-OVER-CONTENT-FIXES.patch` | content-fixes 1 to 13, cut of 01:50 (`cc8be8faccdf`) | `986a3054afb9` | `606283a70be3a60877aa7a828935f5f26da53156ad61f0498e740d33266a7064` | **instead of** the five above, when those patches are on. Waits for the owner's yes |
| `DRAFT-FOR-CONTENT-FIXES-4-EXPLANATIONS.patch` | CONTENT-FIXES-3-WORDING (`f03cd40c369f`) | `7fef553dced1` | `bf038aec29b3297cd763b2fa9869c882299c27a92acd02a1188181f389f9ceb4` | a draft for the content-fixes lane, not a delivery |

### On the new `main`, `c9734b4b6`

| Patch | Applies as it is? | Tree on `c9734b4b6` |
|---|---|---|
| WHOLE-BANK-CHECKER, old cut | yes, but it would list a fault that has been fixed. **Cut again**, above | `1dc3770afa9b` |
| ASVAB-1, 2, 3, 5, 6, in that order | yes | `4f96743898b0`, `e432ee8ee237`, `4a4afcb6a3e7`, `3ae9509bc6c0`, `2af2f495d054` |
| ASVAB-FIVE-ON-MAIN | yes | `6d4c3bbda774` |
| ASVAB-FIVE-OVER-CONTENT-FIXES | **no.** On that lane's eight PR files the questions and tests go on and pass, but the ledger record does not. That lane's own ledger is red there too, so this is cut again once theirs settles | |
| DRAFT-FOR-CONTENT-FIXES-4-EXPLANATIONS | **no, and not needed.** 759 of its 765 question lines are now in that lane's PR files | |

**`PATH-OPEN-SKILLS-START-TEST.patch`** (now split into A and B, below): sha256 `1bb7d56cb1fe5ccbb7fd018fb5194fc95492c0d6c083f0284be3e9879ea2fcb8`, base `main` `c9734b4b6`, tree after `e9b8e9d8d5a0`. One test file, no product code. **It is red on `main`, 7 of 9, on purpose,** so it lands only with the cure in [the design](../docs/plans/path-practice-refused.md). CI's own step for My Math Path picks it up. With the trial cure that whole step passes, 21 of 21, in under 5 minutes.

### HELD: the report of saved My Math Path settings

`REPORT-SAVED-PATH-SETTINGS.patch`, sha256 `0e2a3ef21070b1147c5fe79f3f19c3d516333d3c95785db13cd871475b8c260c`, base `main` `0d0883f23`, tree after `707c38dba51e`. **Audit two: CONFIRMED, TAKE on this cut.** It was cut again with audit two's three changes (its reading of `b8afdd3c003b…`: TAKE WITH CHANGES):

- The due day, Intervention mode and the day a week starts are now counted.
- A class where the teacher chooses every session is no longer called locked out.
- A class whose week does not start on Monday now is.

Each was checked against the server's own function in the emulator, and each has a test of its own that is red on the first cut. Nobody runs the first cut, `b8afdd3c003b…`. The third, `863832375560…`, had the same tool with weaker tests: audit two asked for two more checks, and this cut has them. It waits for the integrator's word, by file: `scripts/report-saved-path-settings.mjs` and `scripts/lib/savedPathSettings.mjs`.

- **Only the owner runs it on the live project. It can change nothing.** No lane has run it on anything but the emulator with made-up classes.
- It refuses unless the project is typed twice, and says what it will read before it reads.
- Classes are shown by id and counts. `--names` adds names. It prints to the screen only.
- **Ran:** the real command in the emulator on four made-up classes (a saved position, an override, a raised goal, nothing saved), and every document was the same afterwards. Its ten tests, the operator tools' own tests, lint, the writing check and the ledger are clean.
- **Seen red:** a write added, a write by a computed name, a field added to what is read, names shown unasked, a lockout missed or wrongly said, a choice left out, and a period's setting winning over the class's own.
- One line is added to a safety list, `tests/platform/operatorToolDefaults.test.mjs`: the tool refuses when run with no flags.
- No server function and no page changes. First load: 0 bytes, since nothing the app loads is touched.

### 30 December: two fixes are overtaken, four still stand. A check of fit only, nothing cut

**ASVAB-1 and ASVAB-5: DO NOT TAKE, overtaken.** `01-ASVAB-KEYS-SOLVE-THEIR-QUESTION.patch` (`613a2dbd2f6a…`, `claude/lane-polish-fixes`) mends the same two questions, and the owner said yes to it (Q698). Both must not go in.

**Correction: no assignment holds a copy of these questions.** This page and the plan page said that exam practice copies them into an assignment. The server copies only questions marked as written for assignments, and none of the 1,176 ASVAB questions is marked so. There are two routes: the practice tests, and My Math Path with the Live Challenges drawn from the bank.

**The fit,** on `claude/lane-after-release-set` at `7e54fc738c6c`, and on that with the four question patches `01` to `04` on top:

| Patch | On the tip | With `01` to `04` in |
|---|---|---|
| ASVAB-WATER-LEVEL | applies alone, ledger 0 | needs a new cut, ledger records only |
| ASVAB-2 | needs a new cut, ledger records only | the same |
| ASVAB-3, ASVAB-6 | apply, but the ledger fails: a new cut, records only | the same |
| WHOLE-BANK-CHECKER | applies on the water level; its answer record must be made again | applies; the same |
| REPORT-SAVED-PATH-SETTINGS, STORED-RECORDS-FIT | apply, ledger 0 | not tried |
| EXAM-PRACTICE-COMES-LATER | needs a new cut: its words, see below, and ledger records | not tried |

**The exam-practice sentence is answered, in other words than this patch has.** The owner said yes on 30 December (Q724) to: "This comes later in your course. ASVAB practice for it opens as your class gets closer." The patch still says "Your class reaches this later in the course." It must be cut with his words. It shows nothing without PATH-B, and the index entry PATH-B needs is not on the tip.

No test ran. The question faults that ASVAB-2, 3, 6 and the water level mend are in none of `01` to `04`.

### On `main` `e621c17f0` (#1024, 28 December): one new cut, the rest apply as they are

**REPORT-SAVED-PATH-SETTINGS is cut again. Every other file and sha256 in the `f92c3c218` table below stands.** `main` is `e621c17f0d0d38ef8997d5f501265dc174d9cd1d`, tree `ed3346ee1ea3`. The ledger exits 0 at every step.

| Patch | Tree on `e621c17f0` |
|---|---|
| ASVAB-1, then ASVAB-5, then the water level | `6ee32efdbd30`, `c8d1a7ad1194`, `d237e30a7c1e` |
| on them, WHOLE-BANK-CHECKER | `e3dbfa2604a1` |
| **REPORT-SAVED-PATH-SETTINGS-ON-E621C17F, new, alone** | `0cf78b1ee50a` |
| STORED-RECORDS-FIT, alone | `b140f7995cfb` |
| Waiting for the owner, on the water level: ASVAB-2, 3, 6 | `614b0724aac2`, `984a492ca1fc`, `c3dcfa85308b` |
| Waiting, alone: EXAM-PRACTICE-COMES-LATER | `3346d9c30099` |

- **`REPORT-SAVED-PATH-SETTINGS-ON-E621C17F.patch`**, sha256 `5a0c11f74073645811657fd410e0cbf50c6f5d45f2d250e60645a93c90f4ff09`, replaces `49de86155e80…`. `main` added a line beside this patch's one line in `tests/platform/operatorToolDefaults.test.mjs`. That line goes back in. Every added line is the same as in the audited cut. Audit two: CONFIRMED, TAKE.
- **For later, from audit two:** `main` now also writes a copy of these settings for each district. If it ever stops writing `settings/classPacing` and its two neighbors, this report must read the new place.
- **After the fourth set:** it changes no file of these patches.
- **Ran on tree `d8db578a5863`, the first six patches together:** 2,219 near platform tests pass, 0 fail, in 176 files. The My Math Path emulator suite: 56 pass, 0 fail. Ledger, writing check and lint exit 0.
- **The four that wait:** 48 of 48 of their own tests pass.
- **Not run on this `main`:** any browser job, and the full platform suite.

### On `main` `7205e19b4` (District R1, 26 December): every patch applies as it is

**Nothing is cut again. Every file and sha256 in the `f92c3c218` table below stands; only the trees differ.** `main` is `7205e19b49f0f362d16bf3020dc7cd93d21679dd`, tree `3e2cb4993522`. No patch here touches a file it changed. The ledger exits 0 at every step.

| Patch | Tree on `7205e19b4` |
|---|---|
| ASVAB-1, then ASVAB-5, then the water level | `c03418702ee8`, `4d2b08d8f8eb`, `0029bf6398a8` |
| on them, WHOLE-BANK-CHECKER | `21ec2e6e2fb1` |
| REPORT-SAVED-PATH-SETTINGS, alone | `4910dd76d683` |
| STORED-RECORDS-FIT, alone | `fbfad5d64194` |
| Waiting for the owner, on the water level: ASVAB-2, 3, 6 | `31d95641f0c5`, `c2296a759bd1`, `6002b3098b7d` |
| Waiting, alone: EXAM-PRACTICE-COMES-LATER | `e550e5d0e9af` |

- **Ran on tree `a5ff4da9fc7b`, the first six patches together:** 2,214 near platform tests pass, 0 fail, in 176 files. The My Math Path emulator suite: 56 pass, 0 fail. Ledger, writing check and lint exit 0.
- **The four that wait:** 48 of 48 of their own tests pass.
- **Not run on this `main`:** any browser job, and the full platform suite.

### On `main` `f92c3c218` (26 December): what to take

**The files and sha256 to use are in this table; the newest trees are above.** Base `f92c3c2183ee5547309746815f2a1fe81f87eb3c`, tree `ad62c9cc72ec`. Each patch was applied from scratch in this order, and the ledger exits 0 at every step.

| Patch | Goes on | Tree after | sha256 | State |
|---|---|---|---|---|
| `ASVAB-1-ON-CONTENT-FIXES-2.patch` | `main` | `aa22c6abeb4b` | `81a3d17c6556563cb39b4b4d820a0a68cfe9e38734ab15a56464114147a913ca` | unchanged. Audit: CONFIRMED. The owner said yes (O5, O42) |
| `ASVAB-5-LEAST-NEGATIVE-ON-F92C3C21.patch` | ASVAB-1 | `181375002df2` | `9f7211474ccb0257a16355797d053cb5915e5c32951d8f60ff340970d151ad24` | records only. Audit: CONFIRMED. The owner said yes (O42) |
| `ASVAB-WATER-LEVEL-ON-F92C3C21.patch` | ASVAB-5 | `8f53c1039372` | `2d46199d26f4e63ac89c2628f70c70bedb164799056d79f213446eb272afbec9` | records only. Audit: CONFIRMED. The owner said yes (O41) |
| `WHOLE-BANK-CHECKER-ON-F92C3C21.patch` | the water level | `e3963f0fd09d` | `a0628a2327378cb9732a693499525cdd5e29d20f1bb4c13ba8d5863d1ca8d92f` | cut again, see below. Audit: CONFIRMED. No screen |
| `REPORT-SAVED-PATH-SETTINGS-AFTER-988.patch` | `main` alone | `141cf4a549ea` | `49de86155e806a4e60308aa178f285847711d1661f31f05c75b896e89d580437` | unchanged. Audit: TAKE. No screen |
| `STORED-RECORDS-FIT-ON-F92C3C21.patch` | `main` alone | `ea285181c73d` | `461fed8e016383bcb30c00a4aa1690ad644b323754cb54ad7118b0b483f78274` | cut again, see below. Audit: CONFIRMED. A test only |
| `ASVAB-2-SECOND-DRUM-ON-F92C3C21.patch` | the water level | `f01be8628ffb` | `ce8f4dddec754f9885fbaddbb2cd7a7dfb41f9b3077cb0e07117151a991df063` | records only. Audit: CONFIRMED. **Waits for the owner** |
| `ASVAB-3-FRACTION-QUOTIENT-ON-F92C3C21.patch` | ASVAB-2 | `bc4cde37d18e` | `9549c838707fef215087f2ba4cdee00661bfe7986306e2fcdf36e9acc475eadb` | records only. Audit: CONFIRMED. **Waits for the owner** |
| `ASVAB-6-ANGLE-BESIDE-ON-F92C3C21.patch` | ASVAB-3 | `fe9675cbc6f1` | `aa5bd0a440a78a603b2cf3ec49e5a8b22ab58415d1de853ce2ba7c669e038062` | records only. Audit: CONFIRMED. **Waits for the owner** |
| `EXAM-PRACTICE-COMES-LATER-ON-F92C3C21.patch` | `main` alone | `82c63bf6a5b5` | `bcbd6834915ad7aa74e2939a4fd1df8e4cabe79df059f0e5962f0b9a52d0c888` | records only. Audit: CONFIRMED. **Waits for the owner**, and no use without PATH-B |

- **"Records only"** means every line of code, question and test is the same as in the audited cut. Only rows of the switch ledger moved.
- **ASVAB-5 no longer needs ASVAB-2 and ASVAB-3 under it.** The owner has said yes to 1, 5 and the water level, and has not been asked about 2, 3 and 6. So the three with a yes come first, and the other three go on top.
- **The owner's yes** is a yes to build, given in the lanes lead's chat on 25 December (group 5, 16:02 UTC). The yes to merge is asked by the integrator.
- **The two SECURE-TEST patches are on `main`.** The checker no longer needs them named.
- **WHOLE-BANK-CHECKER, what changed from the audited cut:**
  - 44 answers that no rule can work out changed with the questions now on `main`. This lane read each one and found no fault. 5 more were worked out by a rule.
  - Two lines are off the known-faults list, because ASVAB-1 and ASVAB-5 mend them underneath.
  - One number in `operatorToolsOneOpener.test.mjs` follows `main`'s.
  - It finds 0 new faults.
- **STORED-RECORDS-FIT, why it is cut again:** `main` now knows its administrator another way, so the old cut was refused before it counted anything. The new cut signs in with `main`'s own stand-in administrator, as its other tests do. Nothing else changed. It passes: the largest record has 27,498 index entries, and the limit is 40,000. With the test's own limit lowered, it goes red.
- **PATH-B: DO NOT TAKE**, not tried.

**What ran, once, on tree `67976ca412b7`:** ASVAB-1, ASVAB-5, the water level, the checker, the settings report and the older cut of STORED-RECORDS-FIT together.

- **Platform tests that name the ASVAB or Path banks, the checker, the report or the operator tools:** 176 files, 2,214 pass, 0 fail. The full platform suite did not run.
- **Ledger, writing check, lint, answer-acceptance audit:** exit 0.
- **The My Math Path emulator suite:** 54 pass, 1 fail. The red was the older STORED-RECORDS-FIT. Its new cut passes, run alone on `main`; audit two then ran the whole suite with it, 54 of 54.
- **Browser, rig `308fa23a5` with the made-up administrator cure:** 7 jobs asked, 7 ran, 7 pass, 9 commands, no request reached outside. They are the 7 CI's planner picks for these files.
- **The three patches that wait for the owner, with the three that do not:** 44 of 44 of their own tests pass. No browser job.
- **First load:** not measured here. No file of these patches is one the app loads, except in EXAM-PRACTICE-COMES-LATER, which waits.
- **At release:** the ASVAB fixes need a functions deploy. My Math Path then needs an administrator to press "Refresh ASVAB release". No assignment holds a copy (corrected 30 December, see the top).
- **Audit two:** every new cut CONFIRMED on this `main`, 26 December. It worked all 49 changed answers and found none wrong.
- **For later, not a condition:** for a question answered in a tool, `--accept-keys` prints an empty answer. It should print the tool's part (`readingsFor` in `keyRecord.mjs`).

### On `main` `8397800f1` (#988, 24 December): one new cut, the rest apply as they are

**REPORT-SAVED-PATH-SETTINGS is cut again. Every other file and sha256 in the `df50a21a8` table below stands.** Each was tried on `8397800f19fea62024cdef9401ab31f10c8258f4` (tree `e27e20318380`): the ledger exits 0 at every step, `switchLedger.test.mjs` passes, and so do each patch's own tests. That `main` had no CI result yet when this was written.

| Patch | Tree on `8397800f1` |
|---|---|
| ASVAB-1, then 2, 3, 5, 6, each on the one before | `26093dabcd2e`, `f687f489ebe4`, `1819e9d94d2d`, `57c5c374b8ad`, `a47fe510b8cf` |
| ASVAB-WATER-LEVEL | `dbe8b83e6e9b` |
| on it, the two SECURE-TEST patches | `dfa24f62174a`, `44e2528c6f72` |
| on them, WHOLE-BANK-CHECKER-AFTER-WATER-LEVEL | `aca95a720885` |
| EXAM-PRACTICE-COMES-LATER | `536f87e5f66f` |
| STORED-RECORDS-FIT | `1f74d9cf97a3` |
| **REPORT-SAVED-PATH-SETTINGS-AFTER-988, new** | `73848ac7b96d` |

**`REPORT-SAVED-PATH-SETTINGS-AFTER-988.patch`**, sha256 `49de86155e806a4e60308aa178f285847711d1661f31f05c75b896e89d580437`, replaces `0e2a3ef21070…`. Audit two: CONFIRMED, TAKE.

- **Why:** #988 added two commands to the list in `tests/platform/operatorToolDefaults.test.mjs`, right beside the line this patch adds. The same one line goes back in, on `main`'s file. No line this patch adds is different from the audited cut.
- **Ran:** 2,356 near tests pass, in 203 files of the platform suite that name the scripts folder or the operator tools. The ledger, lint and the writing check are clean. Its emulator suite: 37 of 37 pass.
- **Not run:** the full suite, on this cut.
- No server function and no page changes. First load: 0 bytes, since nothing the app loads is touched.

**The others:** none touches a file #988 changed. PATH-B is still **DO NOT TAKE** and was not tried. #988 changes `functions/mathPathFunctions.js` and `firestore.indexes.json`, but does not add the index entry PATH-B needs.

### On `main` `45f9341d7` (#954, 24 December): every patch applies as it is

**Nothing is cut again. Every file and sha256 in the `df50a21a8` table below stands.** Each was tried on `45f9341d7e242a6bf29a254cc9389d5b92122ceb` (tree `91a552ff0ea1`): the ledger exits 0 at every step, `switchLedger.test.mjs` passes, and so do each patch's own tests. That `main` is green: CI run 51573339698, 102 passed, 0 failed, 3 skipped, as read by the lanes lead.

| Patch | Tree on `45f9341d7` |
|---|---|
| ASVAB-1, then 2, 3, 5, 6, each on the one before | `58be762ed1d6`, `81deea7bed3b`, `a5b6e5454364`, `16e7b7c15369`, `f5332455dbb7` |
| ASVAB-WATER-LEVEL | `d41d8d38fd72` |
| on it, the two SECURE-TEST patches | `6f9e1953a473`, `86b057775a88` |
| on them, WHOLE-BANK-CHECKER-AFTER-WATER-LEVEL | `ba89fdb8f2d0` |
| EXAM-PRACTICE-COMES-LATER | `3a316da53def` |
| REPORT-SAVED-PATH-SETTINGS | `53a2df0adc54` |
| STORED-RECORDS-FIT | `540233a8a0a8` |

- No patch here touches a file #954 changed. #954 does change shared grading code the checker marks answers with. The checker's own tests pass on it, with no new fault.
- The emulator suite of the report and STORED-RECORDS-FIT ran with both in: 38 of 38 pass.
- No full run on this `main`. The full runs are on `df50a21a8`.
- PATH-B is still **DO NOT TAKE**, and was not tried.

### On `main` `96734c77e` (#928, 24 December): every patch applies as it is

**Nothing is cut again. Every file and sha256 in the table below stands.** Only the trees differ. Each was tried on `96734c77e0d321606b80371dcf2bb1457fea74e2` (tree `445bad634391`): the ledger exits 0 at every step, `switchLedger.test.mjs` passes, and so do each patch's own tests. That `main` is green: CI run 51557320966, 102 passed, 0 failed, 3 skipped, as read by the lanes lead.

| Patch | Tree on `96734c77e` |
|---|---|
| ASVAB-1, then 2, 3, 5, 6, each on the one before | `24d55270c0cf`, `2f66de5f3530`, `be4362885ae1`, `35dddcefb35c`, `bfc93d739438` |
| ASVAB-WATER-LEVEL | `b49fe11677d0` |
| on it, the two SECURE-TEST patches | `776be5f48dba`, `d7539e12cdd9` |
| on them, WHOLE-BANK-CHECKER-AFTER-WATER-LEVEL | `e3ad6eb6cf8d` |
| EXAM-PRACTICE-COMES-LATER | `6ea44fbb0d12` |
| REPORT-SAVED-PATH-SETTINGS | `54c21fd26604` |
| STORED-RECORDS-FIT | `9ebd858509e6` |

- The report's and STORED-RECORDS-FIT's emulator suite ran with both in: 38 of 38 pass.
- No patch here touches a file #928 changed.
- PATH-B is still **DO NOT TAKE**, and was not tried.

### On `main` `df50a21a8` (24 December): what to take now

#959 and #957 are on `main`. This table is the one to use; the older ones are history.

| Patch | Tree on `df50a21a8` | sha256 | State |
|---|---|---|---|
| `ASVAB-1-ON-CONTENT-FIXES-2.patch` (row 384) | `6c8878391c4a` | `81a3d17c6556563cb39b4b4d820a0a68cfe9e38734ab15a56464114147a913ca` | applies as it is. Audited, clean full run. HELD for the owner's word on what his page left out |
| `ASVAB-2-SECOND-DRUM-AFTER-959.patch`, on ASVAB-1 | `87a79758495e` | `bcfeaf10e2fd52322d7de046826b23d9cd6afccbd9cd6b9c60b2e4cd897abd38` | audit two: CONFIRMED. Waits for the owner's yes |
| `ASVAB-3-FRACTION-QUOTIENT-AFTER-959.patch`, on ASVAB-2 | `2627287a75ce` | `fae0d470b3e64b6d38e9fce5509b4e8416764e57bafb6915c09dbf16edeb9c55` | the same |
| `ASVAB-5-LEAST-NEGATIVE-AFTER-959.patch`, on ASVAB-3 | `45a2e9d50036` | `0a7d24806d8b7acb91bbf596ee501a7bcfbeee1837d5a07d91defe327da72584` | the same |
| `ASVAB-6-ANGLE-BESIDE-AFTER-959.patch`, on ASVAB-5 | `7d7633feacb3` | `8db7c0394dbcd9cd473c4cb8abd8f205e01dc62632a91874ef5a667711885455` | the same |
| `WHOLE-BANK-CHECKER-AFTER-959.patch`, on the two SECURE-TEST patches | `99c05355751f` | `b318da299906ec4be43612ed5733408857f594ce7d4f20f4db97de3e842bfe69` | audit two: CONFIRMED, **not to land**: red on one question that came with #959. Replaced by the next row |
| `WHOLE-BANK-CHECKER-AFTER-WATER-LEVEL.patch`, on ASVAB-WATER-LEVEL, then the two SECURE-TEST patches (`094504a6c268`) | `409a7d90bcb3` | `beb6662cdcddf3eca62ed4433881b2b8de917c9168114592f0da2c56ac7d15e2` | **the checker's cut to land,** once the water level patch is in. One line of the answer record differs from the cut above. No new fault, 107 of 107 near tests pass, the ledger is clean. For audit |
| `EXAM-PRACTICE-COMES-LATER.patch` | `042291c49138` | `4735afb9e206a9123e087f7eb83b6e251c37d70f04c53f9c61c6a6d7483187c9` | applies as it is. No use without PATH-B |
| `REPORT-SAVED-PATH-SETTINGS.patch` | `e1a539bd5d93` | `0e2a3ef21070b1147c5fe79f3f19c3d516333d3c95785db13cd871475b8c260c` | applies as it is. One of the merges changed `operatorToolDefaults.test.mjs` too; its tests pass |
| `STORED-RECORDS-FIT.patch` | `621eb2d3bce7` | `bc9d194df5cf59fdaf0be481dad94ba3560f4e7049181a4980c8d068242dff55` | applies as it is |
| PATH-B, every cut | | | **DO NOT TAKE** |

**The water level patch and the checker that goes on it: run on `df50a21a8`, tree `409a7d90bcb3`, no red (24 December).** Both are still held for the owner's yes to the words.

- **In the tree, in landing order:** `ASVAB-WATER-LEVEL`, the two SECURE-TEST patches, `WHOLE-BANK-CHECKER-AFTER-WATER-LEVEL`. Nothing else.
- **Platform suite:** 22,945 pass, 0 fail, 2 skipped. The checker's test, red before on the water level question, passes.
- **tests/tools (2,035 pass), the ledger, the writing check, the answer-acceptance audit, lint, build, the first-load check:** exit 0.
- **Browser, rig `ea9fbd901`:** 7 of 7 jobs pass, all 9 commands exit 0, and no request reached outside. They are the 7 that CI's own planner picks for these files.
- **First load by content, names held still:** 0 bytes on sign in, student home and teacher home. No server function's code changes, only question files.
- **Not run on this tree:** the 38 emulator suites, the other plain checks, CI's other browser jobs. None of it ran on `96734c77e`.

**The full run on `df50a21a8` is finished (24 December), tree `90ffcedafcf2`.** `main` itself is green there: its own CI run 51521541943 has 102 success, 0 failed, 3 skipped, as read by the lanes lead.

- **In the tree:** the five ASVAB patches, the two SECURE-TEST patches, `WHOLE-BANK-CHECKER-AFTER-959`, EXAM-PRACTICE-COMES-LATER, REPORT-SAVED-PATH-SETTINGS and STORED-RECORDS-FIT.
- **Not in the tree:** `ASVAB-WATER-LEVEL`, `WHOLE-BANK-CHECKER-AFTER-WATER-LEVEL` and PATH-B. The first two had their own run, above.
- **Platform suite:** 22,966 pass, 2 skipped, 1 fail. The one red is the checker on `mm_asvab_mk_7_3A_balance_after_weekly_falls`, the reason that cut is not to land.
- **Everything else on the server and build side:** tests/tools, every plain check, the ledger, the writing check, lint, build and the first-load check exit 0. All 38 emulator suites exit 0.
- **Browser, rig `c37cab0f2`, in CI's fonts:** the 7 jobs for the screens this `main` moved, 7 pass, 0 fail. All 72 browser commands exit 0 with no request reaching outside. The other CI browser jobs were not run on this tree.
- **First load by content, names held still, against `df50a21a8`:** 0 bytes on sign in, student home and teacher home. No first-load file changed.

- **`ASVAB-WATER-LEVEL.patch`: audit two says TAKE. It waits for the owner's yes to the words (O41).** It mends the one fault #959 brought, `mm_asvab_mk_7_3A_balance_after_weekly_falls`. Alone on `df50a21a8`, tree `9ebb7a6fb715`, sha256 `44d725914052a24215f33db66af1bbb3c765b0c8b3611e451eef5c80f423a2a8`. It applies on ASVAB-1 too.

  | One version | Today | After |
  |---|---|---|
  | Question | A water level is 12 cm above a mark and falls 2.5 cm a week for 6 weeks. Where is it now, in cm from the mark? | A water level is 12 cm above a mark and falls 2.5 cm a week for 6 weeks. Where is it now, in cm, if below the mark counts as negative? |
  | Options | −3, 27, −15, 3 | −3, 27, 15, −2.5 |
  | Marked right | −3 | −3 |

  - Two options change, not one. Taking out only the 3 made the right answer second smallest in every version, so a student could pick it by its place. A test already on `main` caught that.
  - Ran: 1,342 near tests pass, both ASVAB audits exit 0, the ledger is clean, `switchLedger.test.mjs` passes. The full suite has not run on it.
  - Its own test is red on today's question, red with only the new words taken out, and red with only the matching pair of options put back.
  - With it on, the checker finds no new fault and its tests pass, once this one answer is recorded again.
- **No longer used:** ASVAB-1 to 6 in their first cuts, ASVAB-FIVE-ON-MAIN, ASVAB-FIVE-OVER-CONTENT-FIXES, WHOLE-BANK-CHECKER in its first cut, PATH-A.
- **What the second forms change:** only the ledger rows were joined, and the ledger note says when each of the two routes gets the question. The questions are the same.
- **With the SECURE-TEST patches,** the factor box one is that lane's `SECURE-TEST-FACTOR-BOX-KEY.after-959.patch`, `619a18daa34b…`.
- **Ran:** after each ASVAB patch the ledger is clean and `switchLedger.test.mjs` passes, 14 of 14. With the four on ASVAB-1, 90 of 90 near tests pass.
- **All together** (tree `90ffcedafcf2`): the ledger is clean. Of 138 near tests 137 pass. The one red is the checker's own test, on `mm_asvab_mk_7_3A_balance_after_weekly_falls`. The full run on this tree has started, with that one red expected.

### The checker, read against #959 (24 December)

#959 may merge when green (Q396). The checker was run on `main` `60a4f37aa` joined with #959 at `3c68e39ae`.

- **139 of the 148 known faults are gone.** They come off the checker's list. 9 stay.
- **One new fault, in a question #959 rewrites:** `mm_asvab_mk_7_3A_balance_after_weekly_falls`. It asks where a water level is "in cm from the mark" and offers the same number with a minus sign and without one. Nothing in the question says that below the mark is negative; only the solution does. It shows in 124 of 4,000 versions. This lane passed it on for the content fixes on 23 December.
- **The changed answers have been read.** The checker lists 814 entries. 674 are questions that separate AI sessions read on 23 December, and nothing but hints or version numbers changed in them since. This lane, an AI session, read the other 140 today and worked every one that has a typed or chosen answer. No wrong answer was found. Most of the 140 are answered only in a drawing tool, so their answers were not checked here. That gap is the same as before.

| Patch | Base (tree) | Tree after | sha256 | State |
|---|---|---|---|---|
| `WHOLE-BANK-CHECKER-AFTER-959.patch` | that join, then the two SECURE-TEST patches (`744e3a4764c3`) | `ddf31fb61f65` | `b318da299906ec4be43612ed5733408857f594ce7d4f20f4db97de3e842bfe69` | HELD. Its own test is **red on that one question** until the question is mended. It is not put on the known list: the list is not for getting green |

Only two files differ from the audited checker: the answer record and the known-faults list.

**SECURE-TEST-FACTOR-BOX-KEY meets #959 too.** Its count of choice boxes for Grade 8 is 96, and with #959 it is 99. Whoever lands second changes that one line.

### Two open pull requests change what to take (24 December)

**PATH-A is replaced. Do not take it.** Pull request #957 holds another lane's fix for the same 72 skills, approved as Q317. It reads 200 of a skill's questions, as PATH-A does. The two clash, so PATH-A is withdrawn and #957 stands.

**PATH-B is cut again to go on #957.** The older PATH-B took away the whole filter in front of the index. After #957 that filter also keeps Test questions out of practice, so the new cut keeps that part. The owner has not said yes to PATH-B: Q317 covers course practice only.

**ASVAB-1 has a second cut, for after #959.** #959 changes hundreds of ASVAB questions, though not this one, and ASVAB-1 does not apply on it. The question students get is the same in both cuts: the same 1,029 versions.

| Patch | Base (tree) | Tree after | sha256 | State |
|---|---|---|---|---|
| `PATH-B-ON-WHOLE-SKILL.patch` | `main` `498674247` with #957 at `3292cf33d` (`0e42723f0e52`) | `5b202067ab97` | `59c0f334f602c1185ac1a818913ac685d22304d8b20809bf5eba72fcc8581530` | **DO NOT TAKE, in any cut. HELD.** See below |
| `STORED-RECORDS-FIT.patch`, tests only | `main` `498674247` (`74a92766b67d`) | `6fe2ec6d8458` | `bc9d194df5cf59fdaf0be481dad94ba3560f4e7049181a4980c8d068242dff55` | Audit two: **TAKE.** Nothing anybody sees changes. The full suite has not run on it |
| `ASVAB-1-ON-CONTENT-FIXES-2.patch` | `main` `498674247` with #959 at `3c68e39ae` (`03e7b5dbdfb9`) | `6e78adf73aea` | `81a3d17c6556563cb39b4b4d820a0a68cfe9e38734ab15a56464114147a913ca` | Audit two: CONFIRMED, TAKE on the owner's yes. HELD for a clean full run and the owner's word on what the page left out |

- **PATH-B, the fault audit two found.** The record it writes for each course is too big for Firestore, which allows 40,000 index entries a record. It comes to between 41,312 and 42,597, against about 27,000 on `main`. In production the write would be refused. The emulator does not check that limit, so this lane's tests could not see it. The older cut, `fd87beebdfc9…`, has the same fault, and its TAKE is withdrawn.
- **PATH-B, the claim: `firestore.indexes.json`.** The fix is one entry under `fieldOverrides`, so that Firestore stops indexing the `frameworks` field of `pathCoverage`. Nothing searches that collection. The record then comes to about 23,700. That file needs the integrator's go-ahead, so nothing is cut yet. With the word, this lane adds the entry, a test that counts the entries from the built-in bank, and a line in the note: the index settings deploy, and finish, before the functions.
- **STORED-RECORDS-FIT, so that this fault cannot pass again.** The administrator's own functions store the whole built-in bank in the emulator. Then every record they leave is counted by Firestore's rule, and any over 34,000 entries turns the test red. It runs in the My Math Path suite, which CI already runs.

  | What was counted | Largest record | Result |
  |---|---|---|
  | `main` `498674247` | 27,499 (Grade 6 coverage) | passes |
  | With #957 and every other live patch here | 27,499 | passes |
  | With #959 and ASVAB-1's second cut | 27,494 | passes |
  | PATH-B, the new cut, on #957 | 42,597 | **red** |
  | PATH-B, the older cut, on PATH-A | 42,597 | **red** |

  The five coverage records are the only large ones. The next largest is one question, at 476. Not counted: student records, and the secure Tests' own records. No live patch here changes how either is stored.
- **PATH-B, what ran:** its emulator test, 11 of 11. The tests near it, 1,076 of 1,076. The ledger is clean. Server function touched: `rebuildStoredPathCoverage` and the functions that call it.
- **PATH-B, seen red:** with Test questions let back in, 1 of 11 fails. With the old filter, 5 of 11 fail, because the index opens no exam at all.
- **ASVAB-1, what ran:** the tests near it, 100 of 100. The ledger is clean. With the old question put back, its test goes red. No server function is touched.
- **After #959, WHOLE-BANK-CHECKER goes red** until somebody reads the answers it changed. That is what the checker is for. This lane will read them and write the record again.
- **The full run of all patches together** now uses #957 in place of PATH-A, and PATH-B is out of it (tree `d12440c943b7`). The full run has not started.

### What a teacher sees, in the classic view and the new one

`main` now has a new teacher view with styles of its own, so each patch says which view was checked.

| Patch | What a teacher sees | Classic view | New view |
|---|---|---|---|
| EXAM-PRACTICE-COMES-LATER | The new sentence, in two places that show the student's own page: Students, then My Math Path, then CCMR; and the Path Simulator | checked in both places, 1366 and 390 wide: whole, in its card, same color and size | checked in both places, 1366 and 390 wide: the same, only wider lines |
| The ASVAB patches | The corrected question, wherever a teacher opens it | changes no screen | changes no screen |
| PATH-A, PATH-B | Nothing. They change what the server gives a student | nothing to check | nothing to check |
| REPORT-SAVED-PATH-SETTINGS, WHOLE-BANK-CHECKER | Nothing. They are run from a command line | nothing to check | nothing to check |

**EXAM-PRACTICE-COMES-LATER, checked on 24 December** on `main` `498674247`, in the shared runner, in CI's fonts, with outside requests blocked. The two views say the same words and there were no page errors. Nobody meets the sentence today, because the stored index says no exam practice exists. So for this check the index was made up, and on the student's page so were the course and the class's place in it. The teacher reads it as the student does: "Your class reaches this later in the course."

The skill cards stick out past their panel in both views. That is not from this patch; it is in the lane's polish notes.

### Row 384, ASVAB-1: approved and held

The owner said yes to this row on 24 December (Q347). It stays held until a clean full test run and a finished audit are written down. **The file to use, now that #959 is on `main`, is `ASVAB-1-ON-CONTENT-FIXES-2.patch`, `81a3d17c6556563cb39b4b4d820a0a68cfe9e38734ab15a56464114147a913ca`.** The first cut, `cd2942f8bb35…`, no longer applies.

- **Audit: finished.** Audit two says TAKE on the first cut and CONFIRMED on the second: `docs/handoffs/lanes/audit-two.md` on `claude/lane-audit-two`, under "The five ASVAB questions".
- **Clean full test run: done, 05:58 UTC, 24 December. Clean.** The second cut, `ASVAB-1-ON-CONTENT-FIXES-2.patch`, on `main` `60a4f37aa` joined with #959 at `3c68e39ae`, tree `988390e10e32`:
  - Platform suite: 22,845 tests, 22,843 pass, 0 fail, 2 skipped.
  - tests/tools, every plain check, the ledger, lint, build, the first-load check: exit 0.
  - Emulator and rules suites: 38 of 38 exit 0. The 7 browser jobs CI picks for this patch: 7 of 7 pass.
  - Part 3 of the platform suite was run twice. The first time one test failed because of the folder's name, `asvab1alone`: that test looks for the word in the whole path of each file. In a folder with a neutral name all 5,458 tests of that part pass, and that is the run counted here. `main` with #959 and without this patch fails the same way in a folder with that word in its name.

**What a student sees, beyond what the owner's page says.** The page names the key, 18 to 29, and the refresh button. The patch also does this:

- It corrects every version of the question, not one. There were 988 versions and there are 1,029 now: 762 stay, 226 go and 267 are new.
- One wrong option changes with the key. In the example, 72 becomes 116.
- The last line of the solution says 29, not 18.
- College & Career practice tests take it with the next functions deploy. The refresh button holds back My Math Path only.
- **An assignment that already holds this question keeps the old one, answer 18 included.** Preparing exam practice copies the question into the assignment, and neither the deploy nor the button changes a copy. [How each route gets a fix](../docs/plans/whole-bank-asvab-fixes.md).

### On `main` `60a4f37aa` (#965 and #966, 24 December)

Every live patch applies as it is, with the same sha256, and none changes a file that this `main` changed. ASVAB-FIVE-OVER-CONTENT-FIXES still waits, and PATH-A and PATH-B are not live.

| Patch | Tree on `60a4f37aa` |
|---|---|
| ASVAB-1, 2, 3, 5, 6, in that order | `033afbcf7d43`, `67b415cd338d`, `8f303759fc28`, `c7444a98a97f`, `70c0ce41169a` |
| ASVAB-FIVE-ON-MAIN | `7a18c836b4be` |
| The two SECURE-TEST patches, then WHOLE-BANK-CHECKER | `cb5f0c784f51` |
| EXAM-PRACTICE-COMES-LATER alone; REPORT-SAVED-PATH-SETTINGS alone; STORED-RECORDS-FIT alone | `e017be2189d1`; `51d033f2652e`; `e27a2f99bca8` |

The queued runs stay on `498674247`, whose own CI is green: run 51477178190, as the lanes lead read it. No patch here touches the calculator, sign-in or deletion, which is what this move changed. ASVAB-1's second cut goes on #959, and #959 is still open.

### On `main` `498674247` (#964, #925 and #926, 24 December)

Every patch applies as it is, with the same sha256, except ASVAB-FIVE-OVER-CONTENT-FIXES, which was already waiting. None changes a file that this `main` changed, and none of them is on `main` yet.

| Patch | Tree on `498674247` |
|---|---|
| ASVAB-1, 2, 3, 5, 6, in that order | `5878f32331d8`, `bc73c01a8e8c`, `6ab5ce0954fc`, `e34ce27d496d`, `59ccab846d09` |
| ASVAB-FIVE-ON-MAIN | `907e1ed21837` |
| The two SECURE-TEST patches, then WHOLE-BANK-CHECKER | `979e5438966a` |
| PATH-A, then PATH-B, then EXAM-PRACTICE-COMES-LATER | `55812144ed0b`, `fa7d4ebdfd11`, `995759c9d452` |
| EXAM-PRACTICE-COMES-LATER alone; REPORT-SAVED-PATH-SETTINGS alone | `6e79fe2070ff`; `1040f3c4a0d0` |
| All of them together | `cad7ce87c68d` |

**Ran there:** the ledger is clean for ASVAB-1 alone and for all of them together. All together, the tests near these patches: 127 pass, 0 fail, 0 skipped.

**Queued there, after the browser list on `5083a3cd6` ends:** first ASVAB-1 alone, then all together. Each gets the platform suite, tests/tools, the plain checks, lint, build and the 38 emulator suites. ASVAB-1 alone also gets the 7 browser jobs CI picks for it.

**All together, 7 browser jobs, not all 71:** the ones whose drivers open My Math Path, exam practice or the teacher's exam pages, two of them holding new checks. The risk: a clash between these patches and this `main` on any other screen would first show in CI on the pull request.

### On `main` `5083a3cd6` (#901, 23 December)

Every patch applies as it is, with the same sha256, except ASVAB-FIVE-OVER-CONTENT-FIXES, which was already waiting. None changes a file that this `main` changed.

| Patch | Tree on `5083a3cd6` |
|---|---|
| ASVAB-1, 2, 3, 5, 6, in that order | `29e63d95d385`, `d098fd932b6b`, `cc8601b910fd`, `f7b306c30f08`, `0f41a0a5c85a` |
| ASVAB-FIVE-ON-MAIN | `d3904068515f` |
| The two SECURE-TEST patches, then WHOLE-BANK-CHECKER | `3142900178be` |
| PATH-A, then PATH-B, then EXAM-PRACTICE-COMES-LATER | `d2d38b38e3dd`, `74cb9908be98`, `e9f391b597e5` |
| EXAM-PRACTICE-COMES-LATER alone; REPORT-SAVED-PATH-SETTINGS alone | `75a53978f262`; `60f1c63c147d` |
| All of them together | `842deb3d5010` |

**Use the new cut of SECURE-TEST-FACTOR-BOX-KEY,** `98497a891cb6…`, with WHOLE-BANK-CHECKER. The older cut (`8a5b8b377173…`) turns its own test red on any `main` since #941: the test held one total of 3,258 choice boxes, and there are 3,260 now. The checker applies on the new cut unchanged.

**That was the one red in the platform suite on `716113f5d`** (tree `969a429cb4bf`), which was built with the older cut. It comes with the older cut alone and none of this lane's patches: 3 of 3 pass just before #941, 1 of 3 red just after it. No question was wrong. With the new cut the same test passes on `5083a3cd6`.

**Ran on `5083a3cd6`, all together (tree `842deb3d5010`):**

- Platform suite, four parts: 22,555 tests, 22,553 pass, 0 fail, 2 skipped.
- tests/tools, every plain check, the ledger, the writing check, lint, build and the first-load check: exit 0.
- First load against `main` `5083a3cd6`, by content with file names held still: 0 bytes at sign-in, 0 on the student home, 0 on the teacher home.
- Emulator and rules suites: 38 of 38 exit 0.
- **CI's browser jobs, the whole list, in CI's fonts: 65 of 70 pass. The other five are known local reds,** listed in `KNOWN-LOCAL-RESULTS.md` beside the shared runner. No real check failed.
  - `teams-family-emails`: the driver answers an outside address itself, inside the browser, and the page block cannot tell that from a real answer. Every check in it says ok.
  - The four `forced-colours` jobs: one case of the self-test, `math-fixed-colour`, light, finds nothing in this container's newer browser. The certification itself passes in all four. The same four were red on `main` alone on 23 December.

On `716113f5d` (tree `969a429cb4bf`) the platform suite ran 22,529 tests: 22,526 pass, 2 skipped, and the 1 red explained above. Everything else that ran there exits 0. Its browser list was moved to `5083a3cd6` before any job had started.

### On `main` `7ce89961f` (19:13, 23 December)

Every patch applies as it is, with the same sha256, except ASVAB-FIVE-OVER-CONTENT-FIXES, which was already waiting. None changes a file that this `main` changed (#951, step credit), or one of its ledger records.

| Patch | Tree on `7ce89961f` |
|---|---|
| ASVAB-1, 2, 3, 5, 6, in that order | `e8536838ec46`, `daacc2438c32`, `4fe82b037895`, `1e1173ab4461`, `aadb78b1ba57` |
| ASVAB-FIVE-ON-MAIN | `b7d81fb09683` |
| The two SECURE-TEST patches, then WHOLE-BANK-CHECKER | `4d89d3a79bea` |
| PATH-A, then PATH-B, then EXAM-PRACTICE-COMES-LATER | `ec5bf0f7129d`, `cc08981ce925`, `8d931716f4af` |
| EXAM-PRACTICE-COMES-LATER alone; REPORT-SAVED-PATH-SETTINGS alone | `485f00096f36`; `6e99bf86a9f5` |
| All of them together | `45b07e31431c` |

**Ran there, with all of them on:** the switch ledger (exit 0, clean), and the ledger's test, the checker's two tests and that `main`'s new step progress test: 72 pass, 0 fail, 0 skipped. **Not run there yet:** the platform, emulator and browser suites.

**Finished on `6cfea1a58`, all together (tree `8b2d04fca43d`):** tests/tools, every plain check, the ledger, lint, build, the first-load check, the tests near these patches, and every emulator and rules suite: 62 of 62 exit 0. The platform suite was left for `716113f5d`, where it is running now (tree `969a429cb4bf`), with CI's whole browser list after it.

### On `main` `716113f5d` (18:02, 23 December)

Every patch applies as it is. ASVAB-1, 2, 3, 5, 6 in order: `b224f36641f6`, `139796d0cf36`, `5c946a861925`, `557d407c3de2`, `0c71674e6fc7`. ASVAB-FIVE-ON-MAIN `e94b35e55a1a`. The checker `a2771501733e`, 0 new faults through the changed step algebra marking. PATH-A, PATH-B, the sentence: `6a6908ce071b`, `7d7833f4ef8a`, `55edb510c7b1`. The sentence alone `31db897c8f2a`, the settings report alone `b31a6b8b29ec`. All together `969a429cb4bf`: the switch ledger is clean, and that `main`'s new test passes 8 of 8. The long run stays on `6cfea1a58`.

### On `main` `6cfea1a58`

`main` moved twice more (16:32 and 17:09, 23 December). #941 changed the course questions, so WHOLE-BANK-CHECKER was cut again. Nothing else had to be cut again.

| Patch | Tree on `6cfea1a58` |
|---|---|
| ASVAB-1, 2, 3, 5, 6, in that order | `3ac1ae5f05e3`, `5c784c40e8c4`, `250ac3ec3685`, `fb40e9b45997`, `9e286120f4f9` |
| ASVAB-FIVE-ON-MAIN | `720e3145e14a` |
| The two SECURE-TEST patches, then WHOLE-BANK-CHECKER | `b32b86c749b7` (new cut). 0 new faults |
| PATH-A, then PATH-B, then EXAM-PRACTICE-COMES-LATER | `675d2cfac9ba`, `6bea8a1915fd`, `93c42b439725` |
| EXAM-PRACTICE-COMES-LATER alone; REPORT-SAVED-PATH-SETTINGS alone | `3095b88d0d20`; `4518202035f6` |
| All of them together, with the answer record written again | `8b2d04fca43d`. The switch ledger is clean |

The full stack was run on `0d0883f23` (tree `4b6a69160dbc`, with the report's third cut): tests/tools, every plain check, the tests near these patches, first load by content (0 bytes), the three My Math Path emulator suites, Test Cycle certification, the two callable suites and the rules suite all exit 0. CI's browser jobs nearest these patches pass there in CI's fonts, 12 of 12. On `dc8f618d2` (tree `fb43c14dae55`), tests/tools (2,031 pass), every plain check, the ledger, the writing check, lint, build, the first-load budget, 110 tests near these patches and the three My Math Path suites all exit 0. The browser jobs there were lost when the machine restarted. **Running now on `6cfea1a58`:** the full platform suite, every emulator suite CI runs, and all of CI's browser jobs for these files, not a chosen few.

### HELD: My Math Path practice that will not open

**Out of date since 24 December: take neither A nor B from this table.** A is replaced by #957, and B has a fault. The newer cuts are under "Two open pull requests change what to take". Only the sentence still stands.

**Audit two: TAKE each, B only after A** (`1e4a098e5` on `claude/lane-audit-two`). All wait for the integrator's word and the owner's yes. Base `main` `c9734b4b6`. In order on `5e709c6d2` they apply too. [The design](../docs/plans/path-practice-refused.md).

| Patch | Base (tree) | Tree after | sha256 |
|---|---|---|---|
| **A.** `PATH-A-SKILL-READS-WHOLE.patch` | main | `63a7e269146c` | `7c7bd8aebab033efd357e6686b4bfc1776b1a494fd8bbe9681047308af1dfed9` |
| **B.** `PATH-B-EXAM-INDEX.patch` | on A, never without it | `b98767de7fc6` | `fd87beebdfc954d9cd94fdfffc1c5128d7e7bce877d4da1995cbe6ed107aa57b` |
| **The sentence.** `EXAM-PRACTICE-COMES-LATER.patch` | main (or on B: `edd538c4d36f`) | `e2d7b3a2bb2c` | `4735afb9e206a9123e087f7eb83b6e251c37d70f04c53f9c61c6a6d7483187c9` |

- **A opens course practice on the 72 grade 6 to 8 skills with a functions deploy alone.** Exam buttons stay closed after it, and say what they say today. Seen on screen at both widths. Every read of a skill's questions takes one number, 200, from `functions/lib/pathQuestionReads.js`. A test fails if any skill in the built-in bank ever holds more. It cannot see questions added by hand to a live bank.
- **B needs "Recompute from bank" in production after the deploy, on the owner's order.** Then exam practice opens. A.5A opened for all four exams at both widths.
- **B without A does not apply,** and its code without A fails 6 of 9: 231 exam starts refused.
- **Server functions touched:** `startMyMathPathSession`, `issueNextQuestion`, `diagnosePathSkill` (A, the last by name only); `rebuildStoredPathCoverage` and the functions that call it (B).
- **The sentence** replaces "This skill is not part of ASVAB math practice." where the class has not reached the skill yet. Nobody sees it until B is live. For the owner to choose:
  1. "Your class reaches this later in the course. ASVAB practice for it opens as you get closer." (in the patch)
  2. "This comes later in your course, so ASVAB practice for it is not open yet."

| Emulator suite | A | B |
|---|---|---|
| my-path-journey, before the new-bank case was added | exit 0, 21 pass | exit 0, 21 pass |
| the new file alone, as delivered | 10 of 10; on `main` 4 of 10 red | 10 of 10 |
| path-release | exit 0, 4 pass | exit 0, 4 pass |
| path-choice-report | exit 0, 5 pass | exit 0, 5 pass |

**Each new test was seen red without its fix.** The exam-bank case stores 45 made-up questions whose ids sort ahead of algebra's: red on `main`, green with A. The sentence's test is 3 of 4 red without the change. 

| Full gates on `c9734b4b6` | A, B and the sentence together | A alone |
|---|---|---|
| tests/platform | 22,223 tests, 22,221 pass, 0 fail, 2 skipped | 22,219 tests, 22,217 pass, 0 fail, 2 skipped |
| tests/tools, the plain checks, the ledger, the writing check, lint, build, first-load budget | all exit 0 | all exit 0 |

`main` alone is green on that commit in CI (run 51305968648).

`PATH-OPEN-SKILLS-START-TEST.patch` is replaced: its course part is in A and its exam part in B.

`WHOLE-BANK-CHECKER.since-audit.diff` is only what changed since the audit read it. It is for reading, not for applying. It is the difference from the cut `26d70388881e…`.

There is no ASVAB-4: those questions belong to the content-fixes lane.

**Landing order.** SECURE-TEST-FACTORED-FORM-ACCEPTED, then SECURE-TEST-FACTOR-BOX-KEY (both on `claude/lane-answer-checker-survey`), then WHOLE-BANK-CHECKER. Without the first two the checker's own test is red. The ASVAB patches can go before or after all three.

- **Server functions touched:** none by name. The ASVAB patches change the seed file that the functions deploy carries. **After the deploy, a root administrator must press "Refresh ASVAB release"**, or My Math Path keeps the old ASVAB questions. The checker reads and calls the server's grader and changes none of it.
- **What each does, before and after:** [the five ASVAB questions](../docs/plans/whole-bank-asvab-fixes.md), [the checker](../docs/platform/WHOLE_BANK_CHECK.md), [the draft](../docs/plans/content-fixes-4-replacement.md).
- **After an ASVAB patch lands beside the checker,** run `node scripts/check-whole-bank.mjs --accept-keys`, read what it prints (two answers it cannot work out, two it can), and commit the record. Until then the platform suite is red. Take the fixed lines out of `scripts/whole-bank-known-faults.json`.

## Every changed question on a screen

Done on 23 December in the sealed rig with made-up students, at 1366 and 390 wide. The counts are in [the status file](../docs/handoffs/lanes/whole-bank-checker.md).

## CI's browser checks, on `main` alone and with every patch here

> **Run again in CI's fonts.** This table was drawn in Inter, so its layout checks do not count. On `main` `0d0883f23` with every patch here, the 12 of CI's browser jobs that hold these 13 checks, or are nearest these patches, all pass in CI's fonts. **`graphFeatureRushGame` passes there too:** its red below came from the font. `main` alone was not run again. CI would also run 58 other browser jobs for these files, because one shared file changed; they were not run here.

`main` `2e9ff54b9`, then the two SECURE-TEST patches, WHOLE-BANK-CHECKER and the five ASVAB patches (tree `4d1201bd5117`). All ran in the sealed rig, one at a time. CI's own planner picks the first nine for these files. The last four are extra: they load code that reads the question banks.

| Check | `main` | With the patches |
|---|---:|---:|
| `classRewardsQa` | 0 | 0 |
| `liveChallengeTeachingQa` | 0 | 0 |
| `liveChallengeProjectorPrivacyQa` | 0 | 0 |
| `testCycleRichToolQa` * | 0 | 0 |
| `testCycleLifecycleQa` | 0 | 0 |
| `liveChallengeShellQa` | 0 | 0 |
| `graphFeatureRushGame` | **1** | **1** |
| `systemsRushScreens` | 0 | 0 |
| `lineGraphGame` | 0 | 0 |
| `mathEntryContract` | 0 | 0 |
| `honorsCcmrJourneys` * | 0 | 0 |
| `dol2ReviewHonorsJourneys` * | 0 | 0 |
| the accommodation review pair | 0 | 0 |

- **`graphFeatureRushGame` is red here on `main` too**, with the same one finding both times (`inequality-phones`, `rush-qa-phones-s02`: no prompt of one line and one of two). It is in the shared rig's KNOWN-LOCAL-RESULTS.md, and CI passed it on this commit.
- **What a pass here does not show.** On `main`, only the three marked * opened a file these patches change, and it was the ASVAB bank. None opened the changed secure Test file, and none names a changed question. No browser check shows a student any of them.
- About 20 accessibility, contrast and theme checks take a sample question from the banks. They stop at the first bank or two, pick the same question with and without the patches, and never open a changed file. CI's planner does not run them for these files, and I did not either.
- **CI checks with no browser that read the banks,** both ways: `release:path:verify`, the CCMR, ASVAB and Algebra seed checks, `audit:answer-acceptance` and the `familyVersion` check exit 0. CI's emulator certifications were not run.
- **The switch ledger was red for the five ASVAB files taken together** (4 entries unmatched), though each passes alone. ASVAB-FIVE-ON-MAIN fixes that: with it, the whole set exits 0.

## What ran on `c9734b4b6`

On `main` `c9734b4b6` with the two SECURE-TEST patches, the checker and ASVAB-FIVE-ON-MAIN, with the key record written again (tree `5884bf2ee38e`).

| Gate | Exit |
|---|---:|
| `node --test tests/tools/*.test.mjs` | 0 |
| `release:path:verify`; the Algebra parity, authority, DOK, difficulty and quality checks | 0 |
| The SAT, ACT, TSIA2 and CCMR release and seed checks | 0 |
| `validate:authoring-v5`, the authoring boundary, retired source, theme colour and answer acceptance audits | 0 |
| The switch ledger, the writing check, lint, build, the first-load budget | 0 |
| The checker over the new bank | 0 new faults, 0 changed answers |
| Full platform suite, four shards | 0: 22,271 tests, 22,269 pass, 0 fail, 2 skipped |

## What ran

The final tree is `main` `e9327740c`, the two SECURE-TEST patches, WHOLE-BANK-CHECKER, the five ASVAB patches and the key record written again (tree `074b0b7ae0d7`). Everything below ran on it, in one go.

| Gate | Result |
|---|---|
| Full platform suite, all four shards | **22,213 tests, 22,211 pass, 0 fail, 2 skipped** |
| Lint and build | exit 0 |
| First load, names held still, against `main` | sign-in, student home and teacher home: 0 bytes, no file changed. Within the baseline |
| Switch ledger | exit 0 for the checker on its base; exit 0 for each ASVAB patch when it was cut, on `06dfdc163` |

- **Each patch's own test was run without its fix, and was red.** So were the checker's new tests.
- **A changed secure Test question** turns the check and its test red, and neither log names the Test or the question. I tried it.
- **ASVAB-FIVE-OVER-CONTENT-FIXES** was run through the full suite on that lane's stack before one sentence was shortened: 22,466 tests, 5 fail. One was my long sentence's file, which also fails without it, and one was this clone's short history. After the change I ran the four affected files and the ASVAB tests: four tests fail, and the same four fail on that stack without my patch. They are on [the status page](../docs/handoffs/lanes/whole-bank-checker.md).
- **Not done:** nobody has looked at the changed questions on a screen, and nothing was read from production. The draft for content-fixes has had its own test and the lesson tests, not the full suite.
