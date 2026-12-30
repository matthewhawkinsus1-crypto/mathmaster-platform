# Goal setting, re-cut on the launch chain (switch off)

Ten patches on `d2f9ed119`. With all ten applied goal setting is still off, and every one of the 830 built browser files is
byte for byte the base's. Nothing here turns it on: that is a patch of its own, not in this line.

**State: work in progress.** The emulator suites have not been run on the whole set yet, and nothing here is audited.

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

## On the newer tip, `8fc1afd0b`

Patches 1 and 2 do not apply there as they are. Use the two in `on-the-tip/` in their place, then 3 to 10 unchanged. What was joined:
two lists in tests, and one import line in `MyMathPathProgress.jsx`. **One number would have joined wrongly without a conflict:** both sides
say 259 callables, and together there are 260. The end tree is `630e64abb425b9d343847e267a1f3bb0a0843909`.
