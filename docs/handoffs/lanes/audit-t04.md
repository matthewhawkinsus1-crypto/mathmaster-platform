# Auditor for track 4: a parent's view

Branch `claude/lane-audit-t04`. The lane: `claude/lane-t04-parent-view`. Newest first.

## 2027-01-02, 02:56 UTC: READY FOR THE BUILD

- **Base:** Monday's end tree, rebuilt by hand from the list on `claude/lane-support-records`: from `79087a5276b4` (tree `1916d77183a1`), 46 patches in order, each sha256 and each tree as written, ending at `a709300a41d6`. Main has since taken the first of its sets (`39d45ba78f23`, tree `6469ad86b0be`, a tree of that list), so the base holds.
- **First load of the base,** for what comes: see the first verdict. 916 built files.
- **Patch 01 needs a new cut:** its third cut does not apply on this tree (one document it adds a row to has moved).
- **My own answer for each coming piece is written down,** kept off this page, before I see the builder's.
- Nothing may depend on the 30 days of PV7.

## 2026-12-30, 16:52 UTC: PATCH 01, THIRD CUT: TAKE, nothing owed

**Read:** `ba2643672` on `claude/lane-t04-parent-view`. Patch sha256 `b133e0f46c7991f84b2573147181ced897e6fca80f2795e8301e035393faf3f1`; on `ad2e1ba374aa` (tree `e0e6a530627c`) it gives tree `3e9fcff0f765`, the lane's. It also applies cleanly on the launch line's newer tip, `3c48a26ae`.

**Changed since the second cut:** the row for `PARENT_VIEW`, one comment line, and the ledger key that follows. No line of code.

| Check, on this tree | Result |
| --- | --- |
| `switchLedger.test.mjs` and its own tests | 36 pass, 0 fail |
| The 316 test files that read that document or scan the source | 3,405 pass, 0 fail, 0 skipped |
| My own 25 breaks | 25 red |
| Built site, base against patch | the same, byte for byte |
| First load, sign-in / student Home / teacher Home | 138,273 / 663,035 / 789,202, before and after |
| Whole lint; switch ledger in one step | 0; 0 |

**The whole suite was not repeated here on this tree.** On the second cut, the same code, its one failure was the missing row. The lane is running it whole on this tree; anything red there undoes this verdict.

**Not run:** browser jobs and emulator suites. No screen to drive.

## 2026-12-30, 16:32 UTC: PATCH 01, SECOND CUT: THE SUITE IS NOT GREEN, SO TAKE WITH CHANGES (one)

This replaces the verdict below. On tree `6e4baab3cf93`:

| Suite | Result |
| --- | --- |
| Whole unit suite | 25,587 tests: 25,584 pass, **1 fail**, 2 skipped (both need the Firestore emulator; the patch did not touch them) |
| `tests/tools` | 2,165 pass, 0 fail |

**The failure is the patch's.** `tests/platform/switchLedger.test.mjs` wants a row for every switch, and `PARENT_VIEW` has none in `docs/plans/2026-12-11-what-changes-with-every-switch-off.md`. On the base that file passes, 14 of 14. The model itself is not at fault.

**Owed:** the row, and a new cut. `npm run ledger:switches` ends with 0 without it, so that command alone does not show this. I should have run that test before I wrote "nothing is owed".

## 2026-12-30, 15:32 UTC: PATCH 01, SECOND CUT: TAKE, once the whole suite is green

**Read:** `cccfa4427` on `claude/lane-t04-parent-view`. Patch sha256 `d01bf1b9af3b8408fbcf2c2972d02fcc0ce04dc8b297ec4cc950aa2dc8ff9ff0`; on `ad2e1ba374aa` (tree `e0e6a530627c`) it gives tree `6e4baab3cf93`, the lane's. The launch line has since moved to `225bf1b91`, under `slice-patches/` only.

**All five changes are in, and nothing is owed.** The one condition: the whole unit suite and `tests/tools` end green on this tree. They are running; the result goes here.

| Check | Result |
| --- | --- |
| Its own tests | 22 pass, 0 fail, 0 skipped |
| The lane's 54 breaks, run again | 54 red |
| My own 25 breaks, the four that stayed green on the first cut among them | 25 red |
| 400,000 random cases against my own reading of the rule | no difference; 309 allowed |
| Built site, base against patch | the same, byte for byte, 830 files |
| First load, sign-in / student Home / teacher Home | 138,273 / 663,035 / 789,202, before and after |
| Whole lint; switch ledger in one step | 0; 0 |

**Not run:** browser jobs and emulator suites. No screen to drive.

**For the steps built on it, not owed here:** give the model only the one parent's ties, and refuse a tie with an unreadable id when it is loaded; a score is sent with no total, so it must be a percentage.

The design page now names the teacher's preview as held, says quizzes stay hidden until that is answered, and leaves due dates out of the model until the owner has said whose.

## 2026-12-30, 15:28 UTC: PATCH 01, WHAT A PARENT MAY READ: TAKE WITH CHANGES

**Read:** `claude/lane-t04-parent-view` at `3775feeaf` (patch) and `e6342bbda` (pages). `01-WHAT-A-PARENT-MAY-READ.patch`, sha256 `afb8df3297e62d49c9197015273ab6e8aa4318b4912d2cb4b763ebe0425b8f88`, as the lane gave it. On `ad2e1ba374aa` (tree `e0e6a530627c`, still the line's tip) it applies clean and gives tree `ba583c6a0c26`, the lane's.

**No way found for a parent to read another child's record.** With the switch and every part opened by hand, 400,000 random families, ids and districts were put to the model and to my own separate reading of the rule: 1,050 allowed, no difference. The hand-written WHOSE table is right, line by line.

### Changes owed

1. **How two ties that disagree are read.** Detail by message.
2. **The lists of fields that may leave are held by no test.** The tests read the lists from the module itself. I added a student's name to `lessons`, extra time to `work`, and changed the class's due date to the child's own: all three stayed green. **Wanted:** the three lists written out by hand in the test.
3. **A record that also holds another part's fields is not tested.** Letting every part's fields leave at once (a score with a lesson) stayed green. **Wanted:** each part asked of one record that holds the fields of all of them.
4. **Which sign-ins count as a parent.** Detail by message.
5. **`work` sends the child's own due date.** The 22 December design shows only the class's, because a later date shows extra time, and supports stay off (Q563). **Wanted:** the class's date, or the part left out until the owner has answered that.

**To say in the file, no change of behaviour asked:** a tie that ended last year closes a new "yes" beside it, so the stored form must be one tie for one parent and one child.

### The design page

- **Fair to the 22 December design,** and nothing on it that should not be public. I checked its table of what is held about families, the class history and the two district switches in the code: right. One slip: a teacher does not always type the address; a gradebook notice goes to the address the gradebook already has.
- **Three things to put right:**
  1. **The teacher's preview of what families see (half of PA18) is dropped without a word.** Name it under "Held for a second round".
  2. **The look-only lesson also waits for when quizzes and exit tickets open (PA14),** which is held. Say they stay hidden until that is answered.
  3. **Question 4 speaks of due dates "their child can already see".** Those can show extra time. The page should say whose date it is.
- "A sign-in with no role is a stranger, and reads nothing" is true of this model only. Say "to this model".

### What I ran

| Check | Result |
| --- | --- |
| Its own tests | 19 pass, 0 fail, 0 skipped |
| The lane's 47 breaks, run again | 47 red |
| My own 28 breaks | 24 red, **4 green**: changes 2 and 3 |
| Built site, base against patch, one fixed stamp | the same, byte for byte, 830 files |
| First load, sign-in / student Home / teacher Home | 138,273 / 663,035 / 789,202, before and after |
| Lint; switch ledger from the base in one step | 0; 0 |
| Who loads the file | its test only |
| Whole unit suite and `tests/tools` | stopped when the second cut came; counts for nothing |

**Not run:** browser jobs and emulator suites (CI's planner names `answer-acceptance-audit`, `live-challenge-option-b`, `student-pass3-emulator-journeys`, `student-runtime-browser-gates`, `student-teacher-journeys` and the full suite's own emulator jobs). Nothing was driven on the rig: there is no screen.

## 2026-12-30, 15:20 UTC: READY, NOTHING TO AUDIT YET

- **Base:** `ad2e1ba374aa`, the tip of `claude/lane-after-release-set`. The lane's branch was not on the repository when I looked.
- **Sealed rig** (`8590bdb9345e`) on that base, `npm ci` at the root and in `functions/`: every check ok, last line "proved" (Chromium). Stopped again; the checkout is clean. Not tried: `SCHOOL=1`, `DRIVERS=1`, `PREVIEW=1`, Firefox, WebKit.
- **Read:** `docs/plans/2026-12-22-parent-access-design.md` on `claude/lane-parent-access-design` (the short answer, the questions, sections 8 and 9), the sign-in and claims code, and the parts of `firestore.rules` a new kind of sign-in meets. Not the whole rules file, and no function by function reading yet.
- **Not run:** no suite, no emulator test of my own, no first-load measure. There is no patch yet.

### What I will hold each piece to, beside the common list

1. A parent of one child is refused everything of another child: a sibling not tied to them, a classmate, another class, another district; by changed ids, by lists, by an old open session after the tie ends, and by a sign-in with no role yet.
2. A parent's browser reads no collection directly: every collection is tried, get and list, in every rules file the change touches, with the district switch off and on.
3. Every callable is called as a parent, from a generated list, the ones outside the request wrapper too.
4. The server sends named fields only. A made-up child with a name, scores, supports, a goal, extra time and a classmate is planted, and none may come out that the piece does not say it shows. No answer key, hint or solution.
5. The same words, whether or not an address is known.
6. One person who is a teacher and a parent, and a child and a parent on one computer: neither sign-in changes the other.
7. Combining, deleting and moving a student, the district's export and purge, and a restored backup all leave no tie standing that should not.
