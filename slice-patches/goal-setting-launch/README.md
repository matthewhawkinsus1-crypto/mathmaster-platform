# Goal setting, re-cut on the launch chain (switch off)

Ten patches on `d2f9ed119`. With all ten applied goal setting is still off, and every one of the 830 built browser files is
byte for byte the base's. Nothing here turns it on: that is a patch of its own, not in this line.

**State:** cut and checked by this lane. **Audit four: take all ten, nothing owed.** Its one condition for the switch, clean full suites with it on, is met (below). The switch still waits for the owner's yes.

## Order, hashes and trees

Apply in number order with `git apply --index`. The tree is what `git write-tree` says after each.

| Patch | sha256 | Tree after it, on `d2f9ed119` |
| --- | --- | --- |
| `01-E1.patch` | `07be7b23dd68b90727ad834d9e3e20ffd9e2e8613f337d9e826ba0540863e910` | `2163d2fd5ceed562d038d47d2ba0469a55ed6474` |
| `02-E2.patch` | `b2e6c02c51b9d42c963a693553c094bbaa6085c9b09f2550a4179bf77f3421e2` | `9f6121e2bf8e0fbeed54822df6be37933e4c75d7` |
| `03-E3.patch` | `122d2c9cac6720131411f57b9b95601b0d57d8d84b51e32ef9dadc40ed293312` | `5a9a5c1e76601b56b69e4a016d993dfd897d740d` |
| `04-E3-SMALL-NUMBERS.patch` | `7af5e7c4d7e736f95968d54c239eea4f3663789b9b6bc7269bdb46e22ebc9306` | `945f6e35efc9590dd58f2a7e06eb8a1a9cd7de35` |
| `05-E3-SMALL-NUMBERS-WORDS.patch` | `a4165711e0cfc617e9b38c6f1a4c4aa2f883cc655b9263330744ea622306a139` | `a66f1e7162b1f8794d8e7864540afdd5f716973c` |
| `06-E2-NEW-VIEW-CHECK.patch` | `673527754ac43361f1aa9654a9f51bc1417eb0d69899243910ad3ecf46d13c88` | `eb88171591f5e97cfdf26d6229ef884dbcdca47c` |
| `07-E3-HARNESS-FAKE.patch` | `06a8bf43f41d303236569b93bd63289de7e4fdbdaacddd1e046e3fe1a96b2026` | `fe769cea97a741dda94de9cf98c06a56b562605d` |
| `08-E2-OWN-WORDS-ARE-READ.patch` | `50b5634a4661d19b44b9f897609cbe7e2c719dcdb2bfaccbf2c760442c2e41b6` | `2bc6741a0e17cec1e230491c80bf4fd52305b9c8` |
| `09-LEDGER-WHOLE-SET.patch` | `5a8291eafdd97652395b82b3e4adf8b2587ba2493a508f51251f96adda4439d3` | `8288aeaa64fdf3a9700ab744716427bd203fa43d` |
| `10-E3-EVIDENCE-LINE.patch` | `075b8615f3116a6315d0a1d3e2fd6959214ca1c52a5349861cbba2922da84de2` | `f4a618ac816636df256a2877126bd4b0384df4a2` |

## What each one is

1. **E1**: the teacher's report, server only. Audited before; two changes since. A class that names no district is now treated as
   the student's side treats it (served while one district is known, refused once there are two). Three stale tests are put right.
2. **E2**: the student's My goal panel. Joined by hand with the teacher's view of My Progress; nothing else moved.
3. **E3**: the teacher's page and its printed copy. Joined by hand with the new buttons of the Standards dashboard.
4. **E3-SMALL-NUMBERS** and 5. **E3-SMALL-NUMBERS-WORDS** (Q186, Q206): as they were.
6. **E2-NEW-VIEW-CHECK** and 7. **E3-HARNESS-FAKE**: tests only, as they were.
8. **E2-OWN-WORDS-ARE-READ** (Q232): new. The owner's sentence beside the box for a student's own words. The box itself stays off.
9. **LEDGER-WHOLE-SET**: records only. The switch ledger for the set as one step from the base.
10. **E3-EVIDENCE-LINE** (Q216): new, and separate so it can be left. The last line of a printed copy becomes "I may use this page as my
    own evidence for my appraisal. It is not a rating." The owner decided this on 22 December; without it the page still names T-TESS.

The reasons, the stale tests one by one and what each fault put back turns red are in
`docs/plans/switch-ledger/notes/goal-setting-build.md`, inside the patches.

## The switch: `not-applied/GOALS-ON.patch`

**For the owner's yes only (Q693). It is not in the line and nothing applies it.** It goes on after patch 10. sha256
`53510ade94b971775ae4e2325a9db2e95126f2e6ff84e7297c1b3a2e6ebbe906`, tree after it `d50433e19fbe8fc68509f42246b542548d908918`. It turns goals on for the current
district and no other. Typed words stay off. Eleven tests pinned "off", not four as I had said: seven are lists or a pin of what is on, and three refusal
tests and the ledger check make up the rest. Each is in the notes the patch adds; none is loosened. If patch 10 is left out, the notes page needs one join by hand.

## On the newer tip, `8fc1afd0b`

Patches 1 and 2 do not apply there as they are. Use the two in `on-the-tip/` in their place, then 3 to 10 unchanged,
and for the switch `on-the-tip/GOALS-ON.patch`. What was joined:
two lists in tests, and one import line in `MyMathPathProgress.jsx`. **One number would have joined wrongly without a conflict:** both sides
say 259 callables, and together there are 260. The end tree is `630e64abb425b9d343847e267a1f3bb0a0843909`.

| File in `on-the-tip/` | sha256 | Tree after it, on the tip |
| --- | --- | --- |
| `01-E1.patch` | `a044721a5b6a2fb6abc837acec65a330ab4de0f9190255e620b29bf5c790f47a` | `7a9bd254ce7689300c0aa01e56284150698d31e9` |
| `02-E2.patch` | `881a62ecaa13801e49d3c3cd8662394ddd9a75e530877f2fbcd21d39ae45f1c7` | `81c364d30d8bbad37f7a427f22b47908f8de908f` |
| `GOALS-ON.patch` (not applied; after patch 10) | `8396f9ff7ba56c0329129073ebc072b688c6ddd7de5dae3a0a0b5fa60964e787` | `3bd4acaf850678da1d51154f7ff8b7864749b2f4` |

## Checks

| Check | Switch off | Switch on |
| --- | --- | --- |
| Platform suite | 25,411 tests, 25,408 passed, 2 skipped, 1 killed (below) | 25,416 tests, 25,414 passed, 2 skipped, none failed |
| Tools suite | 2,165 of 2,165 | 2,165 of 2,165 |
| Every `tests/integration` suite, on the emulator | 874 of 874 | the four goal suites, 34 of 34 |
| Callable isolation, callable boundaries, rules | 5 of 5, 168 of 168, 612 of 612 | not run |
| Lint, both builds, the first-load budget | pass | pass |
| First load (sign-in, student Home, teacher Home), gzip bytes | 138,273 / 663,040 / 789,207, change 0 / 0 / 0; all 830 files identical | the same three numbers, change 0 / 0 / 0 |
| Switch ledger, against `d2f9ed119` | exit 0 after patch 9 and after patch 10 | exit 0 |
| Browser: the student's panel, the new student view, the teacher's page, the new teacher view, the whole journey | they turn goals on for themselves | all pass (80, 76, 30, 28 and 12 checks) |

- **The one killed:** `districtWrappedMathPath` ran out of memory because I had a second suite running beside it. Alone it passes, 6 of 6, twice.
- The off runs of the platform and tools suites were on the set before patches 8 to 10 were put in their last order. After that only a browser scene, notes and
  ledger records changed. The runs with the switch on are on the last tree.
- Patches 1 to 8 each pass the ledger against the patch before. Patch 10 passes only against `d2f9ed119`, as patch 9 makes one record of the set.
- On the tip: ledger exit 0, both builds of the browser the same as above, and 722 district, goal and ledger tests with the switch on. **Not** the whole suites.

## Not built, only noted

- The goal card is on My Progress only, not on the student's Home.
- "All classes" on the Standards dashboard opens the first class's goals.
- Find does not know goals.
- The weekly Path card on the same screen says "No goal" about its own weekly goal, under a card called "My goal".
- The weekly look-back is not started.

## Not tried

- Nothing was opened on the live site, and nothing was written to it.
- No real phone and no real screen reader: a browser at phone size, and what the browser tells a screen reader.
- No printer: the browser's own PDF.
- The patches hold, as unchanged lines around an edit, a table row of a page already in this repository that names a district's id. Nothing new names one.
