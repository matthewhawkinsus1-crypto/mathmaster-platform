# Lane: walk-coordinator-admin

Branch `claude/lane-walk-coordinator-admin`. A walk of `main` as an instructional coordinator and as a school administrator from another district, at 1366 x 768 and 390 x 844. Audit: audit one.

## 28 December 2026, 01:11 UTC: re-based on `main` `e621c17f0d0d` and the fourth set rejoined on it

`main` is `e621c17f0d0d38ef8997d5f501265dc174d9cd1d`, tree `ed3346ee1ea3`. The fourth set, rebuilt here from its 82 files, is its own end tree `f80367512598`. Trees follow one another down each column.

| Patch, in `slice-patches/` | sha256 | On bare `main` | On the fourth set | What moved |
| --- | --- | --- | --- | --- |
| `READINESS-BASELINE-SAID-ONCE` | `18c1416ed6c2a35498b715a5e73c3e827ec431614288aadfa8a7a63d763f8b82` | `5df7404721a5` | `02d617ab24b5` | nothing |
| `TEACHER-ACCOUNTS-FIRST` | `191f400c75eb2d22794f18da555e44805e87f2b00d88e392a4fa87fe3691031d` | `9fda6379cbc6` | `bbe76ff3944e` | **code**: the section is moved again, whole, from `main`'s new file |
| `ADMINISTRATION-READS-LEFT` | `e33b78d91f63091294f0a1ef3bf81b8e43af9de9d1161ffe4cde077fb40ea8c3` | `d76bc5ada651` | `f0c353ef7541` | ledger records |
| `ADMINISTRATION-SAYS-WHAT-HAPPENED` | `72ad4e7f347499224774650cfc17c7de68007fb654696f491edf3085e39f874b` | `8212bb4fd165` | `03e5a9595ccf` | ledger records |
| `REPORT-EMPTY-WORDS` | `6775a5d517e47f2706a81361324ffd72a4185b29e6c67aea008ff7bf8a981dd9` | `6a0e5d55a04f` | `49dc3e506cd2` | nothing |
| `after-fourth-set/STUDENT-RECORDS-IN-WORDS` | `6a7394299bad0b7f1c7431fd1e0bf4db374c1611cdf4bd1498400db7d244535d` | not for bare main | `a1558a5230b3` | nothing |
| `after-fourth-set/CASE-REVIEW-READS-CLEAR` | `247d1546ece2f713e3687f6d21b7ed2acf7213e126f4adc1282f1f9acb593278` | not for bare main | `4cac9ad6f52d` | ledger records |
| `after-fourth-set/MASTERY-BAND-NEEDS-WORK` | `4fc23c8c3ffe2ebf5f93269f58d14791d26886abb25b58c3ebf501db3b661f3e` | not for bare main | `c25975cbe305` | nothing |

- **`TEACHER-ACCOUNTS-FIRST` must be read again and is not READY until then.** `main` had rewritten the "Grant teacher access" form inside the section this patch moves. The move is redone from `main`'s own file: the same lines, none lost or changed, and one comment added.
- **Where only records moved,** every added and removed line of code and tests is the same as in the cut before.
- The three older files of STUDENT-RECORDS, CASE-REVIEW and MASTERY for bare `main` are taken off this branch: the fourth set lands first.
- **Ledger in one step from `main`:** exit 0 on both end trees; `switchLedger.test.mjs` 14 of 14; lint exit 0.
- **Near platform tests, own included:** 1295 pass, 0 fail with the five on bare `main`; 1365 pass, 0 fail with the eight on the fourth set.
- **No browser job on this `main`,** by the lanes lead's order.

## 26 December 2026, 22:50 UTC: all eight on the new `main` and on the rejoined fourth set, unchanged

`main` is `7205e19b49f0f362d16bf3020dc7cd93d21679dd` (District R1 merged). The fourth set is rejoined on it; rebuilt here from its 82 files to its own end tree `88e52fb3442d`. No file of mine was cut again. The trees below follow one another down each column.

| Patch, in `slice-patches/` | sha256 begins | Tree on bare `main` | Tree on the fourth set |
| --- | --- | --- | --- |
| `READINESS-BASELINE-SAID-ONCE` | `18c1416ed6c2` | `d04da1440f4e` | `a5194e0bc6d5` |
| `TEACHER-ACCOUNTS-FIRST` | `10546a471db6` | `45c108b92c07` | `052ac8bdd6a6` |
| `ADMINISTRATION-READS-LEFT` | `78b82f9ca593` | `ffab0d01289b` | `a8e70344ec69` |
| `ADMINISTRATION-SAYS-WHAT-HAPPENED` | `11afe234df54` | `396355291b9d` | `8ec150488695` |
| `REPORT-EMPTY-WORDS` | `6775a5d517e4` | `330fe81f6d02` | `ac502a3ba0c8` |
| `after-fourth-set/STUDENT-RECORDS-IN-WORDS` | `6a7394299bad` | not for bare main | `2260a256ae9f` |
| `after-fourth-set/CASE-REVIEW-READS-CLEAR` | `1f59dbc74b7f` | not for bare main | `cfc91c4d05a5` |
| `after-fourth-set/MASTERY-BAND-NEEDS-WORK` | `4fc23c8c3ffe` | not for bare main | `c37c14d0588e` |

- **Ledger in one step from `main`:** exit 0 with the first two, with the first five, and with the fourth set and all eight. `switchLedger.test.mjs` 14 of 14 and lint exit 0 on both end trees.
- **Platform tests that name a changed screen or file, own tests included:** 1,274 pass, 0 fail with the five on bare `main`; 1344 pass, 0 fail with the eight on the fourth set.
- **Browser jobs: none on this `main`,** by the lanes lead's order. Those of 14:54 UTC were on the old one.
- No callable, trigger, server write or role-wide list is added, and no file under `functions/`, `src/platform/district/` or the rules is touched.

## 26 December 2026, 14:11 UTC: after the fourth set

The fourth set (`claude/lane-polish-fixes-assignments-library` at `cb83a9a5b6`, 82 commits, rebuilt here to its own end tree `25d7b23ae8eb`) lands before my work. It touches none of the files of the first five patches, the two listed ones among them: **those stand on bare `main` and apply on its end tree unchanged.** It shares files with the other three, which are cut again on its end tree: **ledger records only, every code and test line the same.**

| On the fourth set's end tree | File | sha256 | Tree after, alone on it |
| --- | --- | --- | --- |
| `STUDENT-RECORDS-IN-WORDS` | `slice-patches/after-fourth-set/` | `6a7394299bad0b7f1c7431fd1e0bf4db374c1611cdf4bd1498400db7d244535d` | `ea83b9cc4c68` |
| `CASE-REVIEW-READS-CLEAR` | the same folder | `1f59dbc74b7f1d4aa520b40e89a52db3f41ae6068383aa7040ebc7df23942a1a` | `3f01a644a471` |
| `MASTERY-BAND-NEEDS-WORK` | the same folder | `4fc23c8c3ffe2ebf5f93269f58d14791d26886abb25b58c3ebf501db3b661f3e` | `485fa35caa54` |

The files of the same names one folder up are for bare `main`: land one or the other, never both. All eight on the end tree: `029d6fd604d5`, ledger in one step exit 0, `switchLedger.test.mjs` 14 of 14, lint exit 0. The near platform tests there (144 files): 1344 pass, 0 fail.

## 26 December 2026, 14:09 UTC: all eight on `main` `f92c3c2183ee`, nothing cut again

Base `f92c3c2183ee5547309746815f2a1fe81f87eb3c`, tree `ad62c9cc72ec`. None of the eight is on `main` yet. All eight files apply there unchanged, in this order, ledger records too.

| Order | Patch | sha256 begins | Tree after it, on the ones above | State |
| --- | --- | --- | --- | --- |
| 1 | `READINESS-BASELINE-SAID-ONCE` | `18c1416ed6c2` | `742dbc2ea868` | **READY** (row 32) |
| 2 | `TEACHER-ACCOUNTS-FIRST` | `10546a471db6` | `4670e5378762` | the same |
| 3 | `ADMINISTRATION-READS-LEFT` | `78b82f9ca593` | `f204ee67a667` | audited; waits for the owner's C4 |
| 4 | `ADMINISTRATION-SAYS-WHAT-HAPPENED` | `11afe234df54` | `fd587931a158` | audited; waits for C10. Needs 2 and 3 under it |
| 5 | `REPORT-EMPTY-WORDS` | `6775a5d517e4` | `c0ab58e4be3a` | audited; waits for C1 |
| 6 | `STUDENT-RECORDS-IN-WORDS` | `c79f56c70964` | `1b2938fcffb4` | audited; waits for C2, C3 |
| 7 | `CASE-REVIEW-READS-CLEAR` | `23b35026aa0e` | `29a67d00e127` | audited; waits for C5 to C8 |
| 8 | `MASTERY-BAND-NEEDS-WORK` | `5c8359549069` | `f8589338fc57` | audited; waits for C9 |

- **On the first two (tree `4670e5378762`) and on all eight (`f8589338fc57`), each:** ledger in one step exit 0; `switchLedger.test.mjs` 14 of 14; lint exit 0; theme colors pass.
- **On all eight:** 1,281 platform tests in the 131 files that name a changed screen or file pass, 0 fail.
- **Browser jobs, on the first two only, once each:** both halves of `polish-screens`, `teacher-new-view`, `district-id` and five teacher accessibility jobs: 9 asked, 9 ran, 9 passed; 96 commands, 0 failed. The six that wait for the owner are not run again until he answers, by the lanes lead's rule.
- **Not run:** the full platform suite, `tests/tools`.

## 25 December 2026, 22:20 UTC: the eighth patch's browser jobs pass

`ADMINISTRATION-SAYS-WHAT-HAPPENED` `11afe234df54`, on the joined tree `fb86c61acadd`: 8 jobs asked, 8 ran, 8 passed, `polish-screens` among them; 101 commands, none failed. **Still not READY:** audit one's reading of this cut, and the owner's C10.

All eight patches, in landing order, apply one after the other on `a76f6c2ec6d0077456cf62fa17ce3e9b77d5cd36`, where the second joined set stands now: tree `3fb3dc9f0b75`, switch ledger over the eight in one step exit 0, `switchLedger.test.mjs` 14 of 14. (My first push of this entry gave that exit 0 before I had it: the run had stopped for a missing package. It was run again, and it is 0.) No other test and no browser job has run on that tree.

The owner's C1 to C10 are in his batch 3, not answered.

## 25 December 2026, 21:28 UTC: audit one's word on all eight; the eighth mended and joined

By the lanes lead's message of 21:29 UTC, audit one: TAKE on `STUDENT-RECORDS-IN-WORDS` as recut, nothing owed on the ledger records of the other three, and the seven together (tree `8c90a630e0bd`). So REPORT-EMPTY-WORDS, STUDENT-RECORDS, ADMINISTRATION-READS-LEFT, CASE-REVIEW and MASTERY wait for the owner's C1 to C9 alone.

`ADMINISTRATION-SAYS-WHAT-HAPPENED.patch` is cut again: sha256 `11afe234df54d855807d5f094c4fa82381ec310906a5c1ec2edb08cb672845f4`. The hash in the entry below is void.

- **What changed:** a student with a period and no class is handled.
- **It lands after `TEACHER-ACCOUNTS-FIRST` and then `ADMINISTRATION-READS-LEFT`,** on `92c7fee40ce2`. Tree after the three `fb86c61acadd`. If the owner says no to C4, it is cut again without the second.
- **Ran:** own 3 tests pass, and each new guard, broken once, turns one red. 436 platform tests that name a file of the three pass. Ledger over the three exit 0; `switchLedger.test.mjs` 14 of 14; lint exit 0; first load 0 bytes.
- **Running:** eight browser jobs. The run on the older cut was stopped by me and does not count. **Owed:** audit one's reading of this cut, and the owner's C10.

## 25 December 2026, 21:19 UTC: an eighth patch, Administration's small confirmations

`slice-patches/ADMINISTRATION-SAYS-WHAT-HAPPENED.patch`, sha256 `cdc1a208fc8fff65cb27a04a84ed291a53aa9fb4968301587228317b97c13723`. Base `92c7fee40ce24baabbc5dcf44386c213a37c425c` **with `TEACHER-ACCOUNTS-FIRST` on it: it lands after that one.** Tree after both `007bc986da69`. Rows 453 and part of 427. OWNER-GATED, not read by the audit, not READY.

| | A person sees today | They would see |
| --- | --- | --- |
| "Save class", nothing changed | The student "was moved" | The button is pale until another class is chosen |
| Delete, a class with no students | One press deletes it for good | It asks first ([picture](walk-coordinator-admin/10-administration-asks-and-waits.jpg)) |
| The administrators' log | "student passcode reset" | "Student PIN reset" |

- **Ran:** its own 3 tests pass; on the tree before it the file fails to load, so 0 pass. 253 platform tests that name a changed file pass. Ledger from the base over both exit 0; `switchLedger.test.mjs` 14 of 14; lint exit 0. First load by content: 0 bytes on all three pages.
- **Seen at both sizes** in the demo school: the question, the class gone after a yes, "Save class" pale and then live. **Not seen:** the PIN line, which the demo's log does not hold; and a real save, which the demo cannot do.
- **Browser jobs:** eight started. No existing check was edited. `main`'s own check presses Delete only on a class with students, which goes to the server as before.

8. **Administration: may "Save class" wait until a class is chosen, may deleting an empty class ask first, and may the log say "PIN"?** I recommend yes.

## 25 December 2026, 21:13 UTC: all 12 browser jobs pass on the seven as they are now

On tree `5fe0d76f1882` (the seven as pushed, on `3ddc815015ae`): 12 jobs asked, 12 ran, 12 passed, `polish-screens` among them; 106 commands, none failed. The seven also apply unchanged on `28507a816231`, where the second joined set stands now; no browser job has run there.

READY: `READINESS-BASELINE-SAID-ONCE`, `TEACHER-ACCOUNTS-FIRST`. The other five wait for the owner's C1 to C9 (his batch 3, group 19, not answered), and four of them for audit one, as in the table below.

## 25 December 2026, 20:02 UTC: the seven on the second joined set, unchanged

New base, by the lanes lead's word: `92c7fee40ce24baabbc5dcf44386c213a37c425c`, tree `4332f4695177`. All seven patch files apply there as they are, ledger records too, so every sha256 in the table below stands.

| Patch | Tree there, alone |
| --- | --- |
| `READINESS-BASELINE-SAID-ONCE` | `1217b68cc021` |
| `TEACHER-ACCOUNTS-FIRST` | `3576ae2f297c` |
| `REPORT-EMPTY-WORDS` | `cd4ef817d3e3` |
| `STUDENT-RECORDS-IN-WORDS` | `1271cc0839c9` |
| `ADMINISTRATION-READS-LEFT` | `0f23c7254f5f` |
| `CASE-REVIEW-READS-CLEAR` | `a20886894c94` |
| `MASTERY-BAND-NEEDS-WORK` | `5eb8a34da08b` |

The seven together there: tree `8c90a630e0bd`. Ledger in one step exit 0; `switchLedger.test.mjs` 14 of 14; lint exit 0; platform tests that name a changed screen or file: 1253 pass, 0 fail. No browser job has run on this base; the base changes none of the source files the seven change.

## 25 December 2026, 19:55 UTC: two READY; the seventh cut again for the first load

Base `3ddc815015ae15e78e2d525cc786ba8148faa0cb`. #1013's head has moved to `6a770f227557` (one line of one integration test); by the lanes lead's ruling cuts stay on this base. The cuts were tried on the new head and apply there.

| Patch, in `slice-patches/` | sha256 | Tree after, alone | Owner's line, and what goes beyond it | Audit one | State |
| --- | --- | --- | --- | --- | --- |
| `READINESS-BASELINE-SAID-ONCE` | `18c1416ed6c2a35498b715a5e73c3e827ec431614288aadfa8a7a63d763f8b82` | `58de39c178e2` | T6, exactly | TAKE | **READY** |
| `TEACHER-ACCOUNTS-FIRST` | `10546a471db6033736c35d6229727cde8ad33b7a46b4ff3b48e707b73890af0b` | `45bbe469e014` | T8, exactly | TAKE | **READY** |
| `REPORT-EMPTY-WORDS` | `6775a5d517e47f2706a81361324ffd72a4185b29e6c67aea008ff7bf8a981dd9` | `e43adeb1b964` | T10, and "1 student has met" | TAKE | waits for the owner on the extra |
| `ADMINISTRATION-READS-LEFT` | `78b82f9ca593263643ce8ff1ba3bc578693ae61f92bdd912d3bbecf183ceece4` | `f9b2d87b0c2c` | T9, and the address breaks after its "@" | TAKE; its ledger records are new since | waits for the owner on the extra |
| `CASE-REVIEW-READS-CLEAR` | `23b35026aa0efe0cf06f2256b9b79a04ce36a9678ef2d5c102b4eaa616e07797` | `2a0a8193faa5` | T5 without the tab row, and four small extras | TAKE; its ledger records are new since | waits for the owner on the extras |
| `MASTERY-BAND-NEEDS-WORK` | `5c8359549069fc38f763390fe8e45f43afe807a49087d4edfb117acf1a4e1b10` | `863f2a132ce7` | T7 without the chosen button, and centered headings and the file | TAKE; its ledger records are new since | waits for the owner on the extras |
| `STUDENT-RECORDS-IN-WORDS` | `c79f56c709643a0ae96d3a54cd47da0eccf48b9a45aac160f9e585a8678427c3` | `f2663590e262` | T11 without the attendance line, and "1 standard" and the week | **must be read again** | not ready |

- **The small extras, nine yes-or-no questions,** went to the lanes lead for the owner at 19:58 UTC, none answered yet: X1 one student reads as one; X2 "1 standard"; X3 "week of Dec 14, 2026"; X4 an address breaks after its "@"; X5 one name for the same minutes; X6 "Supports tab"; X7 no signals, so "(0) · Not conclusive" goes and the limits fold; X8 headings over their numbers; X9 Mastery's headings centered and the dash in its download. I recommend yes to all.
- **Browser jobs, on the seven as they were (tree `0ecbf0c6ab49`):** 12 asked, 12 ran, 12 passed; 106 commands, none failed, no alarm.
- **First load, by content, names held still:** the six patches other than the seventh add 0 bytes to sign-in, the student Home and the teacher Home. The seventh added 397 to the teacher Home, all of it the words for an attendance mark. That part is out: **row 613 is open again.** Without it, 0 bytes on all three.
- **The seven as they are now:** tree `5fe0d76f1882`. Ledger in one step exit 0; `switchLedger.test.mjs` 14 of 14; lint exit 0; 537 platform tests that name the seventh's files pass. The same 12 browser jobs are running again on this tree. The two READY patches did not change; if this run turns one red, I say so at once.
- **Landing after set B** (tried on its 50 commits, tree `772cf6f344e3`, before the seventh was cut again): the code of all seven applies. The ledger records of `CASE-REVIEW-READS-CLEAR`, `MASTERY-BAND-NEEDS-WORK` and `STUDENT-RECORDS-IN-WORDS` clash and are cut again then. The two READY ones apply whole.
- **At release:** website only. No server function, no rules, no workflow.
- **Not run:** CI's other browser jobs, the full platform suite, `tests/tools`.

## 25 December 2026, 18:29 UTC: the seven on the head of #1013

Base, by the lanes lead's word: `3ddc815015ae15e78e2d525cc786ba8148faa0cb`, tree `5093e2820604`, read from pull request #1013 itself. None is READY.

| Patch | sha256 | Tree after, alone | Since the last cut | Audit one |
| --- | --- | --- | --- | --- |
| `READINESS-BASELINE-SAID-ONCE` | `18c1416ed6c2a35498b715a5e73c3e827ec431614288aadfa8a7a63d763f8b82` | `58de39c178e2` | unchanged | TAKE |
| `TEACHER-ACCOUNTS-FIRST` | `10546a471db6033736c35d6229727cde8ad33b7a46b4ff3b48e707b73890af0b` | `45bbe469e014` | unchanged | TAKE |
| `REPORT-EMPTY-WORDS` | `6775a5d517e47f2706a81361324ffd72a4185b29e6c67aea008ff7bf8a981dd9` | `e43adeb1b964` | unchanged | TAKE |
| `STUDENT-RECORDS-IN-WORDS` | `7acdeef33bf18582f3f487ee02312eda22a77760cbbda47cf40dc5a8fbb2bb7c` | `283895638cb8` | unchanged | TAKE |
| `ADMINISTRATION-READS-LEFT` | `78b82f9ca593263643ce8ff1ba3bc578693ae61f92bdd912d3bbecf183ceece4` | `f9b2d87b0c2c` | **ledger records only** | TAKE, on the cut before |
| `CASE-REVIEW-READS-CLEAR` | `23b35026aa0efe0cf06f2256b9b79a04ce36a9678ef2d5c102b4eaa616e07797` | `2a0a8193faa5` | **ledger records only**, since the 17:20 recut | second reading owed |
| `MASTERY-BAND-NEEDS-WORK` | `5c8359549069fc38f763390fe8e45f43afe807a49087d4edfb117acf1a4e1b10` | `863f2a132ce7` | **ledger records only**, since the 17:20 recut | second reading owed |

The seven together: tree `0ecbf0c6ab49`.

| What ran on the seven together | Result |
| --- | --- |
| Switch ledger from that base, one step; `switchLedger.test.mjs` | exit 0; 14 of 14 |
| Platform tests that name a changed screen or file (143 files) | 1,438 pass, 0 fail |
| Each patch's own test, alone, with and without the fix | pass with, fail without. In `STUDENT-RECORDS-IN-WORDS` 3 of 4 fail; the fourth tests its new file alone |
| `npm run lint`; `npm run audit:theme-colors` | exit 0; passed |
| CI's `polish-screens`, `teacher-case-review`, `district-id`, `teacher-new-view` | **all four pass** (read at 19:03 UTC); no command failed and no alarm |
| CI's teacher accessibility and large text jobs, on this tree | **started**. All eight passed with the seven on `main` `ec2d0ec57` |

On `main` `ec2d0ec57` the second run also passed `teacher-case-review`, the job my tab row had broken, and `district-id`. I stopped `polish-screens` after 20 commands with none failed, and `teacher-new-view`, when the base changed.

## 25 December 2026, 17:21 UTC: audit one's word; two cut again

Audit one, by the lanes lead's message of 17:20 UTC: **TAKE on five** (`READINESS-BASELINE-SAID-ONCE`, `TEACHER-ACCOUNTS-FIRST`, `ADMINISTRATION-READS-LEFT`, `REPORT-EMPTY-WORDS`, `STUDENT-RECORDS-IN-WORDS`), **not yet on two**. Both are cut again on `main` `ec2d0ec5700ad47fd8972fba3ffc81d9eded20b2` and wait for its second reading.

| Patch | sha256 | Tree after, alone | What went out |
| --- | --- | --- | --- |
| `CASE-REVIEW-READS-CLEAR.patch` | `246bd25d0d89e773a1024be32077badbed19e9f2f515f1368e75eef2fbe75e64` | `e3cfaf12a985` | The one sliding row of tabs on a phone. **Row 662 is open again** |
| `MASTERY-BAND-NEEDS-WORK.patch` | `f46ab8cb082cfe4193c49e77b3f91c3e68b51a22a03d1f648d60e4ca49e0d894` | `54221bb687fa` | The chosen button, its record and its test. The first-hour lane's `shared-button-look` cures it for every screen (row 18) |

- **The tab row was my mistake.** `main` wraps those tabs on purpose, and its own `caseReviewJourneys.mjs` holds it. My CI run went red there too: 34 findings, all of them the tab row at 390 x 844. The owner's yes to T5 included that row, so he should hear that it is not coming.
- **The seven together:** tree `b54f78e19021`. Ledger in one step exit 0; `switchLedger.test.mjs` 14 of 14; lint and theme colors pass; 727 platform tests that name the two patches' files pass. Before the recut, 1,424 near tests passed on the seven.
- **Own tests, with and without the fix:** Case review 4 pass, 4 fail; Mastery 1 pass, 1 fail.
- **CI's browser jobs, first run,** on the first six over `bbd2fce5a`: 10 jobs passed, `teacher-case-review` failed as above, and I stopped `polish-screens` after 46 commands with none failed, because the tree had changed. **Second run, on the seven: started.** Only that one counts.
- **`STUDENT-RECORDS-IN-WORDS` on a screen:** "Not finished · 25/29 answered · 70%" seen at both sizes. The attendance line, the week and "1 standard" were **not seen**; tests hold them.

## 25 December 2026, 16:26 UTC: the owner's yes; the seven on the new `main`

The owner said yes to group 13 at 16:22 UTC on 25 December, in the lanes lead's chat ("Yes to group 13", a button). `main` moved to `ec2d0ec5700ad47fd8972fba3ffc81d9eded20b2`. All seven patch files apply there unchanged, so their hashes stand. The merge (#1006) touches none of their files.

| Patch | Owner's line | sha256 begins | Tree after, alone on `ec2d0ec57` | Does it show more than that line says? |
| --- | --- | --- | --- | --- |
| `CASE-REVIEW-READS-CLEAR` | T5 | `8d1a5702df5f` | `b542b9663db6` | Yes: the same browser-counted minutes are called a legacy record on both tabs; "Supports tab" replaces a wrong name; with no work-pattern signal the limits wait closed; number headings stand over their numbers |
| `READINESS-BASELINE-SAID-ONCE` | T6 | `18c1416ed6c2` | `941cc64cc6ec` | No |
| `MASTERY-BAND-NEEDS-WORK` | T7 | `b73f583be1a5` | `ab06dea3a050` | Yes: headings over centered columns are centered; the downloaded matrix shows the dash too |
| `TEACHER-ACCOUNTS-FIRST` | T8 | `10546a471db6` | `ab7732239198` | No |
| `ADMINISTRATION-READS-LEFT` | T9 | `344940ed6970` | `c5b9530a4a66` | Yes: a teacher's address breaks after its "@" on a phone |
| `REPORT-EMPTY-WORDS` | T10 | `6775a5d517e4` | `144e95d3c540` | Yes: one student reads as one ("1 student has met") |
| `STUDENT-RECORDS-IN-WORDS` | T11 | `7acdeef33bf1` | `331e38394ab0` | Yes: "across 1 standard", and "week of Dec 14, 2026"; a source with no words is left out |

The seven together: tree `eceb37ab2e5b`. Switch ledger from the new `main` in one step exit 0; `switchLedger.test.mjs` 14 of 14; lint exit 0. The near platform tests on this tree are running.

**None is READY.** Still owed: the audit's word on each; `polish-screens` and the rest of the browser list (2 of 12 jobs passed so far, none failed, on the first six over `bbd2fce5a`); the seventh patch in a browser. Where the last column says yes, the lanes lead has been told the difference.

## 25 December 2026, 16:06 UTC: a seventh patch, not yet seen on a screen

`slice-patches/STUDENT-RECORDS-IN-WORDS.patch`, sha256 `7acdeef33bf18582f3f487ee02312eda22a77760cbbda47cf40dc5a8fbb2bb7c`, on `main` `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9`, tree after `0a85d5d39d37`. OWNER-GATED, waiting for the audit. Rows 569, 593, 613 and part of 651, from the evidence lane's unfixed list.

- **Ran:** its own 4 tests pass. With `main`'s versions of the changed screens, 3 of the 4 fail; the fourth tests the new file alone. 617 platform tests that name a changed file pass, its own included. Switch ledger alone from `main` exit 0; `switchLedger.test.mjs` 14 of 14; lint exit 0.
- **Not run:** any browser. The jobs now running are on the first six only.
- **Landing order:** its code and tests apply after the teacher data lane's `TEACHER-SCREEN-WORDS`, and after `STUDENT-ASSIGNMENTS-OPENS`. Its ledger records do not; they are cut again if either lands first.

7. **A student's records: may they say "Attendance", "Dec 16, 2026" and "Not finished" where they say "liveAttendance", "2026-12-16" and, on a closed lesson, "In progress"?** I recommend yes.

## 25 December 2026, 16:03 UTC: three cut again; this table replaces the two below

All six on `main` `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9`, all OWNER-GATED, none ready: the audit has not read them and the browser jobs are running.

| Patch, in `slice-patches/` | sha256 | Tree after, alone on that main | Since the tables below |
| --- | --- | --- | --- |
| `CASE-REVIEW-READS-CLEAR.patch` | `8d1a5702df5fe65c44e326128ed5306d888bbc8bc783d2939cf8b09557ab7576` | `4fd985b3e06f` | unchanged |
| `READINESS-BASELINE-SAID-ONCE.patch` | `18c1416ed6c2a35498b715a5e73c3e827ec431614288aadfa8a7a63d763f8b82` | `960ba420e83a` | **cut again** |
| `MASTERY-BAND-NEEDS-WORK.patch` | `b73f583be1a5fffacd12c5477c6c197db6f01b5b8f789f98d63e3d4c0aa4a3a9` | `d41b9b9fc187` | **cut again** |
| `TEACHER-ACCOUNTS-FIRST.patch` | `10546a471db6033736c35d6229727cde8ad33b7a46b4ff3b48e707b73890af0b` | `a49949adc12b` | unchanged |
| `ADMINISTRATION-READS-LEFT.patch` | `344940ed6970aa9ede5dc724161fa1a35ced735b5336720c480ad70d69a3f8e9` | `7aa7a36c15df` | **cut again** |
| `REPORT-EMPTY-WORDS.patch` | `6775a5d517e47f2706a81361324ffd72a4185b29e6c67aea008ff7bf8a981dd9` | `c649528d79aa` | unchanged |

The six together: tree `8ccdea525591`.

- **`READINESS-BASELINE-SAID-ONCE`** no longer touches `instructionalGroups.js`, which the teacher data lane holds. The words beside each name are now "0 of 12 pieces of classifying evidence so far."
- **`MASTERY-BAND-NEEDS-WORK`** has its lines moved so that they meet nobody's, and one fault more: in the new view no button on Mastery looked chosen (row 18). That adds two lines to `src/components/teacher/next/teacherNext.css`. The same rule covers Tests, where I have not looked at it.
- **`ADMINISTRATION-READS-LEFT`**: my first cut did not cure the broken address. The picture showed it; my test had passed. The address now breaks after its "@".

**Landing order, for the lanes lead.** Nothing here is held by another lane, so nothing is dropped.

| Tried with `git apply` | Result |
| --- | --- |
| `MASTERY-BAND-NEEDS-WORK` after, and before, the accessibility lane's 03, 05 and 06 and the teacher data lane's `TEACHER-SCREEN-WORDS` | code and tests apply both ways. **The ledger record does not**: it is cut again last, records only, once those are on `main` |
| `READINESS-BASELINE-SAID-ONCE` after `NOT-ENOUGH-WORK-YET-WORDS` and `TEACHER-SCREEN-WORDS` | applies whole (tried on the cut above) |
| `CASE-REVIEW-READS-CLEAR` after `CASE-REVIEW-WORDS` | applies whole |

| What ran | Result |
| --- | --- |
| Each patch's own test, with and without the fix | passes with, fails without: 5, 1, 2, 1, 3 and 2 tests |
| Platform tests that name a changed screen or file, on the six | 1,118 pass, 0 fail |
| Switch ledger from `main` over the six, one step | exit 0; `switchLedger.test.mjs` 14 of 14 |
| `npm run lint`; `npm run audit:theme-colors` | exit 0; passed |
| Seen on a screen, both sizes, on the six | Readiness, Mastery, CCMR Readiness, Administration's heading, classes and coverage page. **Not seen:** Marking periods with everything filed |
| CI's browser jobs on the six: `polish-screens`, `teacher-case-review`, `district-id`, `teacher-new-view`, the teacher accessibility and large text jobs | **running**. Two earlier runs were stopped by me when the tree changed; they do not count |
| CI's other browser jobs; first-load bytes; the full platform suite; `tests/tools` | **not run** |

## 25 December 2026, 15:53 UTC: two more patches cut; not yet seen on a screen

Cut on `main` `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9`, OWNER-GATED, waiting for the audit. The rig is busy with the first four, so neither has been opened in a browser and no browser job has run on them.

| Patch, in `slice-patches/` | sha256 | Tree after, alone on that main | Rows |
| --- | --- | --- | --- |
| `ADMINISTRATION-READS-LEFT.patch` | `dae6ec61715da9bd57118e4c5e82f9333710b7845286eecc3646222103cd763c` | `cbb9ece938a3` | 10, 11 and 12 below |
| `REPORT-EMPTY-WORDS.patch` | `6775a5d517e47f2706a81361324ffd72a4185b29e6c67aea008ff7bf8a981dd9` | `c649528d79aa` | 652, 666 |

| What ran | `ADMINISTRATION-READS-LEFT` | `REPORT-EMPTY-WORDS` |
| --- | --- | --- |
| Its own test, with and without the fix | 3 pass; 3 fail | 2 pass; 2 fail |
| Platform tests that name a changed file, its own included | 277 pass, 0 fail | 50 pass, 0 fail |
| Switch ledger alone from `main`; `switchLedger.test.mjs` | exit 0; 14 of 14 | exit 0; 14 of 14 |
| `npm run lint` | exit 0 | exit 0 |

- **A conflict to know about.** `REPORT-EMPTY-WORDS` and the demo evidence lane's `CCMR-COUNTS-LESSON-EXAM-QUESTIONS` change the same lines of `src/platform/teacher/ccmrReadiness.js`. Whichever lands second is cut again.
- My first cut of `ADMINISTRATION-READS-LEFT` took out a sentence that `pathCoverageArchitectureV2.test.mjs` protects. The sentence is back and the test is untouched.
- The switch ledger over all six in one step: **not run yet**.

5. **Administration: may its heading line up, and the coverage page explain itself in plain words?** I recommend yes. ([picture](walk-coordinator-admin/08-coverage-before-after.jpg))
6. **CCMR Readiness and Marking periods: may an empty list say what is true of it?** For example, "Every assignment is in a marking period." I recommend yes.

## 25 December 2026, 15:50 UTC: four patches cut, waiting for the audit; CI's browser jobs are running

All four are cut on `main` `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9`. No file is in two of them, so they land in any order. **All are OWNER-GATED**: each changes what a person sees. Not ready yet: the audit has not read them, and the browser jobs have not finished.

| Patch, in `slice-patches/` | sha256 | Tree after, alone on that main | Rows |
| --- | --- | --- | --- |
| `CASE-REVIEW-READS-CLEAR.patch` | `8d1a5702df5fe65c44e326128ed5306d888bbc8bc783d2939cf8b09557ab7576` | `4fd985b3e06f` | 589, 591, 656, 657, 658, 662, and 3 below |
| `READINESS-BASELINE-SAID-ONCE.patch` | `51fed26fa808407ed29a904ad050f50b0fa3e1cc0de31e673c577b906c549037` | `e2eb5d3691e6` | 1 below |
| `MASTERY-BAND-NEEDS-WORK.patch` | `49c952b8167b1d401378b60c127c96e06f7c8bdff1984d5cc5a1354fb47bc21a` | `06296db9e1cb` | 587 |
| `TEACHER-ACCOUNTS-FIRST.patch` | `10546a471db6033736c35d6229727cde8ad33b7a46b4ff3b48e707b73890af0b` | `a49949adc12b` | 205, in part |

The four together: tree `1a99d144151d`. Server functions touched: none.

| What ran | Result |
| --- | --- |
| Each patch's own test, alone on `main` | with the fix 5, 1, 1 and 1 pass; without it 5, 1, 1 and 1 fail |
| Platform tests that name a changed screen or file, on the four together | 888 pass, 0 fail. Run before the new tests were written; no product line has changed since |
| Switch ledger from `main` over the four, one step | exit 0; `switchLedger.test.mjs` 14 of 14 |
| `npm run lint`; `npm run audit:theme-colors` | exit 0; passed |
| CI's browser jobs on the four together (rig at `308fa23a5`, CI's fonts): `polish-screens`, `teacher-case-review`, `district-id`, `teacher-new-view`, and the teacher accessibility jobs | **running** |
| The other browser jobs CI would run; first-load bytes; the full platform suite; `tests/tools` | **not run** |

No existing test or check was edited.

### Questions for the owner

1. **Case review: may it read more plainly?** A trend needs a week of work, dates are in words, and on a phone the tabs are one row that slides. I recommend yes. ([a table](walk-coordinator-admin/02-case-dol-before-after.jpg), [a phone](walk-coordinator-admin/04-case-phone-before-after.jpg))
2. **Readiness: may the reason nobody is grouped yet be said once, not under every student?** I recommend yes. ([picture](walk-coordinator-admin/01-readiness-before-after.jpg))
3. **Mastery: may a student with no work in a course show a dash, not "Band 3" and "0%"?** The downloaded matrix changes too. I recommend yes. ([picture](walk-coordinator-admin/05-mastery-before-after.jpg))
4. **Administration: may Teacher accounts stand above the student list?** I recommend yes. ([picture](walk-coordinator-admin/06-accounts-before-after.jpg))

### How the walk was made

- **Build:** `main` `bbd2fce5a`, with the made-up demo school's files from `claude/preview-new-student-view` `728cd6e16` merged over `tests/browser/teacherWorkflow/`, served by `demo-school.mjs --production`. The preview's own command does not build on `main`: it needs student code that is not there. No product line of the teacher or administrator screens differs from `main`.
- **Rig:** `308fa23a5`, proved before any page opened. Two lines were changed in my own copy: it starts the school with `--production`, and the proof opens the school's page where the preview has a page of links. The seal and its checks are untouched.
- **Fonts:** CI's.
- **Limit:** no role between teacher and root administrator was walked. "Administrator" here is the root administrator, and "coordinator" is a teacher's own view with every class.
- The brief names `claude/lane-review-coordinator-reports`. No such branch exists on the remote, so I read `claude/lane-coordinator-reports-design`.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| 1. Grading, Readiness, All classes, "Establishing baseline" | One sentence printed 51 times, once per student, in a narrow column; the page is 6,518 pixels long. [Picture](walk-coordinator-admin/01-readiness-before-after.jpg). **Fixed in `READINESS-BASELINE-SAID-ONCE`** | yes | teacher, administrator, visitor | `src/components/analytics/TeacherAnalyticsDashboard.jsx:95` | demo school, 51 students |
| 2. Grading, Mastery, Student Matrix (row 587) | "Insufficient", "Band 3" and "0%" for students with no work in the course. [Picture](walk-coordinator-admin/05-mastery-before-after.jpg). **Fixed in `MASTERY-BAND-NEEDS-WORK`** | yes | teacher, administrator, visitor | `src/TexasStandardsDashboard.jsx:451` | demo school |
| 3. Case review, every table of numbers | Headings stand at the left of a wide column and the numbers at the right. [Picture](walk-coordinator-admin/02-case-dol-before-after.jpg). **Fixed in `CASE-REVIEW-READS-CLEAR`** | no | teacher, administrator, visitor | `src/components/teacher/caseReview/caseReview.css:69` | Morgan Garza |
| 4. Case review, Work-pattern signals, none recorded (row 658) | "(0) · Not conclusive", then six dense points. [Picture](walk-coordinator-admin/03-case-signals-before-after.jpg). **Fixed, the same patch** | no | teacher, visitor | `src/components/teacher/caseReview/CaseSignalsTab.jsx:31` | Morgan Garza |
| 5. Case review, Skills beside Summary (row 589) | A trend from two days of one lesson, where Summary says two weeks are needed. [Picture](walk-coordinator-admin/07-case-skills-before-after.jpg). **Fixed, the same patch** | yes | teacher, visitor | `src/platform/caseReview/skillAnalysis.js:80` | Morgan Garza |
| 6. Case review, Completion beside Summary (row 591) | The same 51 minutes are a "Direct platform record" on one tab and a "Legacy record with limitation" on the other. **Fixed, the same patch** | yes | teacher, visitor | `src/platform/caseReview/completionAnalysis.js:267` | Morgan Garza |
| 7. Case review, on a phone (row 662) | Fourteen tabs in five rows push the evidence to the lower half. [Picture](walk-coordinator-admin/04-case-phone-before-after.jpg). **Open: my fix was taken out, `main` wraps the tabs on purpose** | yes | teacher, visitor | `src/components/teacher/caseReview/caseReview.css:39` | Morgan Garza |
| 8. Case review, heading and paper; and DOL vs instruction (rows 656, 657) | "2026-11-26 to 2026-12-16"; a tab called by a name it does not have. **Fixed, the same patch** | no | teacher, visitor | `src/components/teacher/caseReview/StudentCaseReviewView.jsx:437`; `CaseDolTab.jsx:49` | Morgan Garza |
| 9. Administration, Accounts & sign-in (row 205) | Teacher accounts come after every student, about 10,000 pixels down; 27,399 pixels in all on a phone. [Picture](walk-coordinator-admin/06-accounts-before-after.jpg). **Order fixed in `TEACHER-ACCOUNTS-FIRST`.** The list is still as long; it has a search box | yes | administrator, visitor | `src/SignInAccess.jsx:596` | demo school, as root administrator |
| 10. Administration, the dark heading | "ROOT ADMINISTRATOR" and the address are centered over a title that starts at the left | no | administrator, visitor | `src/app/teacher/administrationView.jsx:80` | the same. **Cut in `ADMINISTRATION-READS-LEFT`** |
| 11. Administration, Classes & rosters, on a phone | The teacher's address breaks inside a word: "mathmasterlearning.or / g" | no | administrator, visitor | `src/components/admin/ClassesAdmin.jsx:436` | the same. **Cut in the same patch** |
| 12. Administration, Path content coverage | "the canonical Texas standards registry → the secure pathQuestionBank" | yes | administrator, visitor | `src/components/teacher/PathCoverageAudit.jsx:445` | the same. **Cut in the same patch** |
| 13. Families, Contact (row 158, held in part by another lane) | "records stay connected by canonical student ID" | no | teacher, administrator, visitor | not looked up | demo school |
| 14. Plan, Library (near row 25, another lane's) | Each lesson says "onTime", a program word | yes | teacher, administrator, visitor | not looked up | demo school |
| 15. Case review, Supports, a student with no support | "No support profile is recorded in MathMaster for this period." twice, one under the other. The file is in open pull request #1005, so it waits | no | teacher, visitor | `src/components/teacher/caseReview/CaseSupportTab.jsx` | Morgan Garza |
| 16. Setup, Schedule | The page title and the bell schedule are centered over tables that start at the left; "Period 1" is centered under a heading at the left | no | teacher, administrator, visitor | not looked up | demo school |
| 17. Grading, Readiness, the cards | "n=0 evidence-qualified" (row 154, held in part by another lane) | yes | teacher, administrator, visitor | `src/components/analytics/DistrictAnalyticsView.jsx` | demo school |
| 18. New teacher view, Grading, Mastery | None of the six view buttons looks chosen, so nothing says which report is open. [Picture](walk-coordinator-admin/09-mastery-chosen-before-after.jpg). **Left to the first-hour lane's `shared-button-look`** | yes | teacher, administrator, visitor | `src/components/teacher/next/teacherNext.css:439` | demo school |
