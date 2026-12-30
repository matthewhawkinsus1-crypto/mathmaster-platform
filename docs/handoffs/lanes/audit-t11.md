# Audit, track 11: first load, four owner-gated patches (30 December 2026)

Asked for by the lanes lead, as audit three could not be started. The lane: `claude/track-lightweight` at `40deab4af`, `slice-patches/track-11-first-load/`.
Base: `3c48a26ae7e4` with its trial 02 to 61, tree `c6e8e9b791d1`, rebuilt. NOT APPLIED; each waits for the owner's yes by number.

## MY VERDICT ON T11-1 `81fbe35eb469` IS WITHDRAWN (18:34 UTC)

The lane drove what I had only read, and found a real fault: a new version is released while a teacher's Home is open, a student's question arrives, and the whole screen
becomes "MathMaster was just updated" with nothing pressed. The base shows the question. I had listed the release case for a Spotlight and missed this one. The trees that
hold it (`efa3649c0a17`, `ee50eeee3b48`, `4ce559ff68d8`) are void. The lane's new T11-1 is `1a5fbffa7888`. **I have not read it; it is audit three's.** To read closely there: it turns
round what two checks in `firstLoadTeacherHome` and one scene of `teacherCodeRecovery.mjs` held, and it has new words a teacher sees, which need the owner's yes. The other
four files did not change, and my word on each of those alone stands, with the whole suite still owed.

**T11-2, a release during a visit (the lane drove it, 18:38 UTC; not repeated by me):** Assignments itself is as today, but "Review / edit setup" from an assignment's details
opened on Home now says "MathMaster was just updated", where today it opens. So my "T11-2 changes nothing there", below, holds for the Assignments screen only.

## Re-cut, `17db5b775` (30 December 2026)

| Patch | sha256 | Tree, rebuilt and equal | Alone, `measure.mjs` | Verdict |
| --- | --- | --- | --- | --- |
| T11-5 | `1d78db5434d2`, unchanged | `bdb8bceded33` | 515 / 24,507 / 22,985 less | TAKE once the whole suite has ended green |
| T11-1 | `81fbe35eb469` | `efa3649c0a17` | 0 / 0 / 17 less | the same |
| T11-2 | `7e0fb96c00f8` | `a69504ff5553` | 0 / 1 more / 9 less | the same |
| Offline message | `a64bf31a8320`, unchanged | `4b5ff7d88ae1` | 0 / 1 / 1 more | the same |
| Workflow | `a38f7bafaeed` | `ece8c5bc1ef0` on the four | | TAKE, after the three it runs; the integrator places it |

The three together `ee50eeee3b48`, the four `4ce559ff68d8`, both equal. Three together: 133,305 / 604,534 / 735,567, as the lane says.

- **The 1 byte more is not code.** With the names' hashes taken out, all 103 files of student Home are the same, letter for letter, as the base's. One word of the same
  length changed on the base, in a file Home does not load, gives the same 1.
- **What moved.** T11-1: the Spotlight's view is drawn, as nothing, from the moment a student is asked; it shows no work until they accept (tested, and red without the
  check). A teacher whose device is offline is told at once that it shows once back online: the app's own words, earlier than today, so part of the owner's yes.
  T11-2: the code that asks ahead is no longer on Home at all.
- Both drivers pass on the sealed rig. My breaks of the new cuts: 12 of 12 red. Lint 0 and ledger 0. The workflow's 51 near tests pass; GitHub has not run it.
- **I TAKE BACK HALF OF POINT 2 BELOW.** I have now driven it: when a new version is released during a visit, opening Assignments for the first time says "MathMaster was
  just updated" on TODAY'S app too, so T11-2 changes nothing there. For a Spotlight (T11-1) it still stands, by reading only.
- **HANDED OVER to audit three at 18:14 UTC on the lanes lead's word. THE WHOLE UNIT SUITE HAS NOT RUN TO ITS END on any tree of these patches here.** I stopped it on
  the four (`4ce559ff68d8`) in its first part, with no red until then; on the old set 2 of 8 parts ended green. Every "once the whole suite has ended green" above is still owed.
- Also left for audit three: the suite on each patch alone; CI's browser jobs; the waits in the lane's tables; a release during a visit, for a Spotlight.

# The first cut, `40deab4af`

| Patch | sha256 | Tree, rebuilt and equal | Verdict |
| --- | --- | --- | --- |
| T11-5, the answer-keeping code comes with the question | `1d78db5434d2` | `bdb8bceded33` | TAKE once the whole suite has ended green. Correct its time figure (1) |
| T11-1, math comes when a teacher asks | `8441bbf00ff3` | `0c1d5df943a9` | the same; tell the owner (2) |
| T11-2, authoring code comes with its screens | `d89cbb1c6a32` | `3502c11ead17` | the same; tell the owner (2) |
| The offline message | `a64bf31a8320` | `4b5ff7d88ae1` | TAKE once the whole suite has ended green |

The four together: `864d075f9d03`, equal.

## T11-5: can what a student types be lost? No case found

- **By reading.** App calls these functions from one place, `handleResponseCheckpoint`; only the question screen calls that; and that screen imports the
  code itself, so the browser has run it before the screen can draw. Submit's own part stays with Home.
- **In the built app, on the sealed rig, at 1366 and 390, the line cut the moment a box shows:** the lane's driver (slow line, from a link, over a restored
  draft, offline) passes all 20 checks. My own cases pass too, and the same on the base: a second tab on the same question, the first tab taken up
  again, and the page left at once, before the 1.2 seconds an answer waits.
- **These checks can fail:** with the code not handed over, all four of my checks at 390 go red.
- **The five changed tests: none is loosened.** Each held "the code is on Home" for the sake of "it is there before a student answers". They now hold
  that for the question screen. The list of graders kept off Home is untouched, one test now also refuses the marking list at startup, and the one
  exception in the pair-key test is held by a new check on every file that brings that list.

## Measures, repeated

| | Sign-in | Student Home | Teacher Home |
| --- | --- | --- | --- |
| `measure.mjs`, base | 133,820 | 629,041 | 758,579 |
| T11-5 | 515 less | 24,507 less | 22,985 less |
| T11-1 | 0 | 0 | **55 more** |
| T11-2 | 0 | **12 more** | **145 more** |
| Offline message | 0 | 1 more | 1 more |
| All four | 515 less | 24,499 less | 22,779 less |
| Really fetched in 30 s, base (real app, HTTP/2, empty cache, one load each) | not measured | 2,367,336 | 2,369,563 |
| T11-5 | | 2,205 more | 2,706 more |
| T11-1 | | the same | 228,188 less |
| T11-2 | | the same | 1,037,649 less |
| All four | | 2,322 more | 1,281,397 less |

- **The few bytes more are real**, not noise: they are the lines that ask for the code later. They are on the first load for good. With T11-5 the total is
  far below the base; T11-1 or T11-2 ALONE is an addition, so it needs the owner's yes as one. The repository's own budget check passes on each.
- **Home drawn, 1.6 Mbit/s, processor slowed four times, 11 loads each taking turns, median:** student 5.87 to 5.61 s (5.59 to 6.17, against 5.37 to 5.72);
  teacher 8.53 to 8.28 s (8.23 to 8.89, against 8.09 to 8.50).

## For the lane and the owner

1. T11-5: say "about a quarter of a second sooner". The lane's 0.34 s for a student, with no overlap, is 0.26 s here, and my loads overlap.
2. T11-1 and T11-2, by reading: today this code is fetched early, so it is still there if a new version is released during a teacher's visit. With these
   patches, a teacher whose page is older than the release meets "MathMaster was just updated" on first opening Assignments, or a Spotlight, and must
   load again. The README does not say so. It belongs beside the wait it does name: up to 4.6 s on a slow line, the first time Assignments opens.

## Also run, and not run

- My breaks: 16 of 16 red over the four. The lane's drivers for T11-1 and T11-2 pass. The offline message, driven by me: it says to check the connection, the
  button pressed offline loses nothing, and back online the question opens. The base fails the same check.
- **Running:** the whole unit suite on the four together. **Not run:** the suite on each patch alone; the waits in T11-1's and T11-2's tables; NEW_STUDENT_VIEW on;
  10 Mbit/s; CI's browser jobs. Lint 0 and ledger 0 (from `9c9f13f819e7`) on each and on the four.
