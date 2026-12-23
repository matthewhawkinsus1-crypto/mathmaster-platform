# Lane: audit of the answers measurement

Branch `claude/lane-ll-audit-answers-measure`. This lane builds and fixes nothing. This page holds counts only. Newest on top.

## 2026-12-23, 04:06 UTC: ready, waiting for the measurement

**No verdict yet.** The measurement has not been sent.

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
