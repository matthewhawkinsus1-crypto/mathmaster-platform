# Track 12: a low-memory Chromebook. Status

As of 2026-12-31 11:25 UTC. Lane `claude/lane-review-student-chromebook-day`; auditor: track 12's own. Base `225bf1b91d64`, tree `73912a073639` (the tip has moved to `78bd469b42b6`; the patches apply there too).

**READY. Step 1 is done; step 2 is five patches for four of the five heaviest screens, and a sixth file, a test only. The auditor says TAKE for all of them, nothing owed.** On the line's newest tip `4d25218b4` apply 1, 2, 3, `4-ON-THE-TIP-293a25167`, `5-OVER-THE-TRIAL`, 6: end tree `b7598a0b8ed6`, one landing passes the ledger. Whole unit suite on `e42ced6aff76` (the tip before, `293a25167`, with the six): 25,749 and 2,165 passed, 0 failed. Browser jobs: 60 passed on `a1a788f586fc`, 27 of them again on `e42ced6aff76`, 0 red. They are in `slice-patches/low-memory-chromebook/`; its README has the trees, the before and after, and what was not measured. No owner question yet.

## The five heaviest

1. **Lesson, scratchpad.** Undo kept copies of every stroke. Patch 1.
2. **Teacher Gradebook.** Every screen opened stayed in memory (patch 3); the calendar was counted for every student (patch 2).
3. **Teacher Live class (Home).** The same memory (patch 3); its lessons made again at every move of a student (patch 5). Still 8,574 page nodes, and 189 live listeners in the demo school: not looked into yet.
4. **Student Home.** Its lesson list was built 17 times on opening. Patch 4.
5. **Lesson, Step Algebra.** One freeze of about a second on opening. The worked example is worked out as the question opens, and it is used: it opens by itself on that question. A first-time cost, so no patch.

## Step 1: every screen, base, three runs each

The middle run, then the lowest and highest. Times with the CPU slowed 6 times. Memory in MB after a clean-up. Demo school at a teacher's full load.

| Screen | Usable, ms | Long tasks | Longest, ms | JS memory, opened | After 5 min | Tab, opened | After 5 min | Page nodes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Student Home | about 2699 (2030-2863) | 22 (21-24) | - | 27.1 | 29.5 | 78 (78-79) | 82 (82-84) | 886 |
| Student Assignments | 753 (549-765) | 4 | 387 (241-415) | 28.5 | 29.6 (29.5-29.7) | 80 (80-81) | 79 (79-80) | 932 |
| Student Grades | 987 (931-1050) | 4 | 489 (460-564) | 28.9 (28.9-29) | 30.5 (30.5-30.6) | 83 (83-85) | 86 (84-86) | 2444 |
| Student results and review | 229 (201-260) | 1 | 165 (128-172) | 28.7 | 30.2 (30.2-30.3) | 82 (79-82) | 81 (81-83) | 820 |
| Student Rewards | 763 (577-910) | 3 | 427 (362-469) | 28.3 | 29.4 (29.4-29.5) | 81 (80-81) | 80 (79-80) | 849 |
| Student My Math Path | 1075 (943-1241) | 7 (7-8) | 186 (178-239) | 28.9 (28.9-29) | 31.2 | 81 | 87 | 1047 |
| Student Tests & Exams | 838 (721-853) | 6 | 266 (212-299) | 28.5 (28.4-28.5) | 29.5 | 80 (79-80) | 79 (79-80) | 822 |
| Lesson: open it (choice question) | 1303 (1220-1520) | 6 (5-6) | 308 (294-336) | 31 | 37.7 | 86 (85-86) | 100 | 1171 |
| Lesson: typed answer | 568 (554-593) | 2 | 372 (339-389) | 31.8 | 38.8 | 88 (88-89) | 102 (100-103) | 1144 |
| Lesson: step algebra | 1140 (1087-1535) | 2 (2-3) | 993 (879-1334) | 34.7 (34.7-34.8) | 40.9 (40.8-41.3) | 93 (92-93) | 102 (102-103) | 1214 |
| Lesson: scratchpad | 327 (287-337) | 1 (1-2) | 148 (110-154) | 32.7 | 209.5 (190.7-214.2) | 93 (93-95) | 275 (258-287) | 1188 |
| Lesson: calculator | 259 (248-358) | 2 | 127 (125-177) | 32.4 | 34.2 | 89 (89-90) | 92 (91-92) | 1246 |
| Path practice question | 2587 (1681-2698) | 6 (5-7) | 669 (405-747) | 11.5 | 13.5 (13.4-13.5) | 48 (47-49) | 48 (47-51) | 616 |
| Secure Test question | 1116 (998-1222) | 2 | 417 (373-489) | 8.8 | 16.5 | 38 (37-39) | 64 (63-64) | 302 |
| Teacher Live class (Home) | about 4398 (3914-6029) | 21 (19-23) | - | 23.5 | 38.5 (38.3-38.7) | 91 (89-91) | 112 (110-112) | 8574 |
| Teacher Gradebook | 2900 (2829-4924) | 5 | 2054 (1951-3438) | 27.4 | 173.5 (173.5-173.6) | 87 (86-89) | 255 (253-255) | 2947 |

- The two Homes' times leave out the seconds the demo school takes to make its data, so they are estimates; their longest task is that work, so it is left out.
- "Usable" is from the press that opens the screen until its main control is there. For the two Homes, the Path question and the secure Test it is from the page's own start.
- Not measured: a Live Challenge round, a real 4 GB machine.

## What was run on the five together (tree `a1a788f586fc`)

| Check | Result |
| --- | --- |
| Switch ledger, one step from the base | exit 0; 0 for each patch alone too |
| Lint | exit 0 |
| First load | 0 / -110 / -99 on the base; 0 / -21 / -30 over the trial |
| Whole unit suite | `tests/platform` exit 0: 25,591 passed, 0 failed, 2 skipped (they need the database emulator). `tests/tools` exit 0: 2,165 passed |
| CI's browser jobs for these files | 60 of 84 chosen: all 60 passed, 0 red; 27 of them passed again on `e42ced6aff76`; the other 24 not run, named in the README |
| Emulator suites | not run; none of these files is server code |
