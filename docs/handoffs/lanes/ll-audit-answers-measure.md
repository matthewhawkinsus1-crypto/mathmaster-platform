# Lane: audit of the answers measurement

Branch `claude/lane-ll-audit-answers-measure`. This lane builds and fixes nothing. This page holds counts only. Newest on top.

## 2026-12-23, 04:48 UTC: CONFIRMED, at the final commit

**Read:** `89bdcb7b83fd`. **CONFIRMED.** Nothing is open.

- Both notes below are closed: section 6 of the results page, and "We have not measured that" in owner's sentence 4.
- 0 figures changed. 0 product files changed.

**Not run:** any test, the emulators, the browser. Only words changed.

## 2026-12-23, 04:47 UTC: still CONFIRMED, at the newest commit

**Read:** `02ccd2cb0e0e`, 2 pages changed, 0 figures changed. **The verdict is still CONFIRMED.**

- Owner's sentence 4 has the lanes lead's exact ending. What it says about a connection that drops before the questions arrive comes from the design and was not measured. The results page says so, in section 5.
- **One note on the results page, section 6.** For the first published runs it says no outside request got out. Only the browser's own block was on then, and the shared rig's page now says a clean browser log is not proof. The true words are "19 were refused, and nothing else was watched". The later repeat, behind the closed network, is not affected.
- My own 40 presses ran wholly inside a closed network, on the Chromebook lane's rig and not the shared rig the rules name.

**Not run:** any test, the emulators, the browser.

## 2026-12-23, 04:46 UTC: final verdict

**CONFIRMED** at `98c1c89617a9` of `claude/lane-answer-keys-design`. It replaces the verdict below.

- 5 of the 5 corrections are closed.
- 0 measured figures changed. 0 product files changed.
- The 4 owner's sentences match what was measured, except the part of sentence 4 noted above.
- These remain emulator times. They are not classroom waits.

**Not run for this read-back:** any test, the emulators, the browser. Only words changed.

## 2026-12-23, 04:45 UTC: the corrections, read back

**Read:** `claude/lane-answer-keys-design` at `b1a6b8543e4d`. **The verdict stands: CONFIRMED WITH CORRECTIONS.** 4 of the 5 are closed. 1 is open in part.

- **Open:** owner's sentence 4 now gives the missing no-internet case for the Exit Ticket but not for the Quiz. By the design it is the same for both.
- **Closed:** owner's sentences 1 and 3, the version read, and the network block. Sentence 1's added words are right: 84 questions, in 145 versions, by my own count.
- **The network block was not proved before the published runs.** The lane says so on its page: the browser's own block was on, and 0 of 19 outside requests got out. It repeated 40 presses with the block proved first. All 40 were marked. Medians 0.16 s and 0.14 s, worst 0.26 s and 0.18 s, recomputed by me from its raw presses.
- No earlier figure changed.

**Not run again:** the emulators and the browser. The 19 requests and the repeat's proof are the lane's own report.

## 2026-12-23, 04:40 UTC: verdict on the measurement

**CONFIRMED WITH CORRECTIONS.** Five corrections, all to wording. No published number is wrong.

**Read:** `claude/lane-answer-keys-design` at `64ab42772bee`, then its next commit `90cfd384c3e3` (labels and a test; no figure changed). `main` at `e9327740ce0d`.

| What | Published | Mine |
| --- | ---: | ---: |
| Lesson files, lessons with an Exit Ticket, questions, kinds | 57, 47, 136, 12 | the same |
| Older files, with an Exit Ticket, questions | 6, 5, 8 | the same |
| Quiz questions in any lesson file | 0 | 0 |
| Exit Ticket, median, made-up questions | 162 ms (58 presses) | 183 ms (19) |
| Exit Ticket, worst | 320 ms | 229 ms |
| Quiz of made-up questions, median | 187 ms (59 presses) | 158 ms (20) |
| Quiz of made-up questions, worst | 308 ms | 215 ms |
| First press after the server starts | 2,189 to 2,289 ms (3 presses) | 3,070 ms (1) |
| Presses marked by the server | 120 of 120 | 40 of 40 |

These are emulator times on one computer, one student at a time. They are not classroom waits. The published medians, 5% and 95% marks and worst times also recompute from the raw presses.

**With no internet:** one run of each activity gave the same words as published.

**The corrections**

1. Owner's sentence 1 says more than was tested. The server has a marker for all 136. Right answers were marked for 1 kind of the 12.
2. Owner's sentence 3 must say the questions were made up, and only typed and choice questions. The first press is "two to three seconds".
3. Owner's sentence 4 leaves out one no-internet case the design page describes, and must say the Quiz was made up.
4. The results page says the lessons were read at `e9327740ce0d`. The counts ran at `3c11bfce`. I ran both: the same.
5. The results page does not say whether the network block was proved before the app was opened. It must.

**Rules checked:** 0 product files changed. The scripts read repository files and local emulators only; the browser runs empty and fill those emulators, and write nowhere else. They refuse to start with no rig or no emulator (I tried both). The lane's 4 tests pass, and a fault I planted turned 1 red. In my runs both network layers refused 7 of 7 real hosts, and 0 requests got out.

**Not run:** the platform suite, lint, a build of `main` as shipped, tool questions in the app, a full class, a slow line, a real Chromebook, the new student view, anything against a live project.

## 2026-12-23, 04:06 UTC: ready

The measurement had not been sent. The verdict is above.

**Read:** `main` at `e9327740ce0d`; the design lane's branch at `6ec224e91771`. The lesson files are the same on both.

**My own count,** over every file in `teacher-import-jsons/`:

| What | Count |
| --- | ---: |
| Lesson files | 57 |
| Lessons with an Exit Ticket | 47 |
| Lessons with none | 10 |
| Exit Ticket questions | 136 |
| Quiz sections, and Quiz questions | 0 |
| Question kinds (screens) in those Exit Tickets | 12 |
| The same, counting each screen's modes apart | 21 |
| Questions in the largest kind | 84 |
| Questions in the other 11 kinds together | 52 |

Largest kind first: 84, 10, 9, 6, 6, 4, 4, 4, 3, 3, 2, 1.

I counted twice: straight from the files, and after the platform's own import. Both give 136, and all 57 files import as valid.

**Against the design page:** the lesson count (57), the question count (136) and the absence of any Quiz section agree.

**Limits**

- No lesson file has a Quiz, so a Quiz figure can come only from made-up questions, and must say so.
- These are repository files. How many live lessons there are, and of what kinds, is not known from here.
- Five older lesson files under `docs/assignments/` hold 8 more Exit Ticket questions. They are not in the 136.

**Not run:** emulators, a browser, any test suite, anything against a live project. I have not checked the design's other figures.

## Polish notes

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| None: no screen opened | | | | | |
