# Auditor for track 3: the company's own sign-in

**Branch:** `claude/lane-audit-t03`. **Reports to:** the lanes lead. **Audits:** the track 3 lane.

## Now (2 January 2027)

The owner has answered C1 to C10 (Q972 to Q981), and the track builds on them from today. No piece of it has come to me yet.

**The base, by the lanes lead's ruling of 02:57 UTC, is the launch line's tip `b27256ecaeb3` (tree `a643a2611d11`), not Monday's tree.** I rebuilt it from the files, every tree equal to the lane's: track 2's seven (01, 02, 03, 05, 06, 04, 07) give `bb5fcf79ab9f`; patch 01 (`2526d8f0af28`) gives `89ac30fb6315`; patch 02 (`785cc0ed45ca`) gives `ba312408bfa2`. Neither file is changed, so neither is cut again and both verdicts stand; 31 of 31 near tests there. New pieces go on `ba312408bfa2`. They are moved once to Monday's tree when the integrator has joined the two; I have that one too, rebuilt and equal: `a709300a41d6`.

**My own answer, written before any of the builder's new work was read: what each answer must come to, and what I will try.**

| Answer | What must be true, each with a test that fails without it |
| --- | --- |
| C1, the signed agreement is the yes | A visit starts only in a district whose record says so, written by the owner's own step and never by default; no record, no visit |
| C2, a district may ask to be asked each time | Such a district is refused until that screen exists, and the refusal says why |
| C3, two hours; 30 minutes | The server decides, by its own clock, at each request and not only at the start; nothing a browser sends can lengthen either; a new start is a new line |
| C4, names and classes without a further reason | The answer holds those and nothing more: ID numbers and email addresses are not in what is sent, not only hidden on the page |
| C5, three things stay hidden in an opened record | Support plans, discipline and family contacts are not in what is sent, wherever they are kept, copies and notes in other records too |
| C6, the record of a visit | Who, when, why, when it ended and which student; read by that district's administrators, all of it, older ones too; refused to its teachers, its students and every other district |
| C7, one button ends it | It ends at once, at the next request; any administrator of that district and nobody else's; a second press and a press too late do no harm; the line says who ended it |
| C8, kept, then deleted 30 days after | They leave with the rest of the district's records, and not before; no other deletion takes them; they are in the district's own export |
| C9, one account | The one account is a fixed one; a second is refused; nothing in the app can add one |
| C10, two steps stay at the terminal | No page and no server function does either |
| All of it | Off as shipped: the built site is the base's byte for byte, and every function answers as it did. View only: nothing in a visit writes but its own lines |

## Before (30 December 2026)

**Patch 01, third cut: TAKE. Patch 02, second cut: TAKE. Nothing is owed.** The lane reports the whole platform suite on 02: 25,595 tests, 25,593 pass, 0 fail, 2 skipped (the same two as on 01). I did not run it on that tree myself. On the integrator's end `d2941fbe7e47` with track 2's newer 01 and 02 (tree `d6272ff9178c`) the lane reports: platform 26,210 pass, 0 fail, 2 skipped; callable 226, deletion 78, purge 53, rules 618, all pass. Not run there: roster link, `tests/tools`, lint, the built website, browser jobs. I have not rebuilt that tree.

## What each piece will be tried against, beyond the common list

1. Enter with no line written: the log's write made to fail, and each way in tried.
2. Change or remove a line: from a browser, from every server function, and after a student is deleted.
3. Reach another district: by name, by a second visit, by a save on its way when the visit changes.
4. The district can read every one of its lines, and no other district's.
5. With the switch off: the built site is the base's byte for byte, and every function answers as it did.

## Verdicts

### 01, third cut: TAKE. 02, A VISIT IS HELD TO ITS LIST, second cut: TAKE

| Patch | sha256 | Tree before | Tree after |
| --- | --- | --- | --- |
| 01 | `2526d8f0af28` | `e0e6a530627c` (`ad2e1ba374aa`) | `24431d54103b` |
| 02, on 01 and track 2's 01 (`6d94fe78d111`) and 02 (`44cd0db079d8`) | `785cc0ed45ca` | `c4cceab32b30` | `f74b80f53412` |

**The four changes are in,** each with its test. Every opening my own attack script found on the last cut is refused now. A visit to a district that has closed can still be ended, and its line is written. The account's record is now kept by the address, so one address has one visit.

**02:** a visit's sign-in is refused every function, because its list is empty. It takes effect with track 2's third patch, the hook, which is not on the line. I read that patch and did not judge it.

| What was run on these two | Result |
| --- | --- |
| Hashes and trees, rebuilt from the files; every changed line read | equal to the lane's |
| My attack script on the database emulator | all closed. One thing is left for the later on-and-off tool, and the lane's README has it: turning the account off must end the open visit |
| Breaks by my own hand, the database wiped before each | 54: 53 caught. The other (the visit's number not compared) changes no answer. An unbroken copy was green. **These replace the 36 below:** that run did not wipe the database between breaks |
| Unit tests of both patches with the ledger, stamping, data map, audit target, coverage and module tests | 67 of 67 |
| Lint; switch ledger from the base in one step | 0; 0 |
| Private words, model names, skipped or loosened tests | none |

**Not run by me on these cuts:** the long suites. The lane reports them on 01 (platform 25,571 of 25,573 with 2 skipped, callable 184, deletion 78, purge 53, roster link 20, rules 618, tools 2,165) and callable 188 and deletion 78 on 02; I ran the same suites on 01's second cut, below. Nor the sealed rig (no page reaches this code), a build (nothing under `src/` is changed) or CI's browser jobs.

### 01, second cut: TAKE WITH CHANGES (met by the third)

sha256 `9651e11a5018`, base `ad2e1ba374aa`, tree `e0e6a530627c` to `6888e83f7572`. Most of the work below ran on the withdrawn cut `12cf5f77b992` (tree `bd94ff4d2150`). The two trees differ in one row of the switches table and nothing else; I compared them.

**The central promise holds:** I found no way for a visit to start, or a read in it to run, without its line in the district's log, and no browser can change or remove one.

**Changes asked for, each with a test that fails first:**

| # | Change | Why |
| --- | --- | --- |
| 1 | What is checked when a student's record is opened is checked again at each read | Detail with the owner |
| 2 | What is checked about the district when a visit starts is checked again at each request in it (the design's C2) | Detail with the owner |
| 3 | A reason must be one the district can read: invisible characters taken out, direction marks too, and some letters required | A reason of twelve invisible characters is accepted today, and its line looks blank |
| 4 | Which sign-ins may start a visit or be in one: both checks refuse the same full list of labels | Detail with the owner |

**What was run**

| What | Result |
| --- | --- |
| Hashes; trees rebuilt from the files | equal to the lane's |
| Every changed line | read |
| Breaks by my own hand in the code | 36: 35 caught. The other (the visit's number not compared) changes no answer, because the line's own check refuses the same visit |
| Breaks in the database rules, on the lane's rules test | 2, both caught |
| My own attack script on the database emulator | twelve visits started at once: twelve start lines, eleven end lines, one left open. Opening a student while another visit starts, six times, and two students opened at once: every opening had its line and nothing was read after it should not be |
| The log's reader that exists today, called as the administrator with a second district present | shows this district's visit lines and not the other's |
| Built website, base against patch, stamp fixed | 830 files, byte for byte the same; first load 138,273 / 663,035 / 789,202, change 0 / 0 / 0 |
| Lint; switch ledger from the base in one step | 0; 0 |
| `test:roster-link-deleted-student` | 20 of 20, nothing skipped |
| On the new cut: ledger, stamping, data map, audit targets and the patch's own unit tests | 40 of 40 |
| Private words, model names, skipped or loosened tests in the patch | none |

**The long suites, on the withdrawn cut's tree (the same code):** callable boundaries 181 of 181, student deletion 78 of 78, student purge 53 of 53, rules 618 of 618, nothing skipped. The whole platform suite: 25,572 tests, 25,570 pass, 0 fail, 2 skipped; the patch adds no skip. An earlier start of these was thrown away: two of my emulators met on one port, so its results count for nothing.

**Not run:** the sealed rig on this patch (no page or callable reaches the new code, so there is nothing to drive), CI's browser jobs, `tests/tools`.

**For later pieces, not owed by this one:** the switch-off tool must also end the open visit; today's list shows at most 100 lines, so the district's own list of visits must reach older ones; and a line that fails when a student's record is opened says "the visit was not started".

## Other jobs

Tracks 13 and 14 together: `docs/handoffs/lanes/audit-t13-t14-together.md` (TAKE, everything off). Track 14's newer cuts: `docs/handoffs/lanes/audit-t14-newer-cuts.md` (01b, 01c and the last 02 and 03 TAKE; 02 and 03 wait for the owner's yes only; 04 and 05, third cut, TAKE). Track 10's batch 1: `docs/handoffs/lanes/audit-t10.md`. Track 18's third cut: `docs/handoffs/lanes/audit-t18-third-cut.md`. Track 17's second cut, asked by the lanes lead: `docs/handoffs/lanes/audit-t17-second-cut.md`. `tests/tools` on that tree: 2,165 of 2,165. Audit one has the third cut.
