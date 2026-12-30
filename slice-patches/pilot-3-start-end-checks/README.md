# Pilots, third patch: the start check and the end check

**Not to be placed or turned on before the owner's yes by number.** One patch. It goes on after the second pilot patch (`slice-patches/pilot-2-report-functions`), because the switch it uses comes with that one.

| Patch | Goes on tree | Tree after it | sha256 |
|---|---|---|---|
| `0001-The-pilots-start-check-and-end-check.patch` | `6ebeadf93e14f87880cf8f8cf939064897711425` | `a161a901aaf1cdfd2cbc4f1574b456dcdb0afc80` | `0049f12f0c11f2a9780ba799ed89f8d6b417779a98e6d01cc93e891c7d58646a` |

**With the switch off, as shipped:** nothing changes for anyone. A Test keeps its screens, words, grades and releases.

**With `pilotReport` on for a district:**

- **A teacher** sees a "Pilot check" box on a secure assessment, and chooses start check or end check before opening it. An end check names its start check. The teacher sees each score as soon as a student turns the check in.
- **A student** reads "Start check" or "End check", never "Test", and "It is not part of your grade." After turning it in: "Your answers are turned in." No score is promised.
- **The score** is in no gradebook, no Google Classroom send, no district gradebook and no Grade Transfer.
- **The start check's results and answers** stay shut until its end check has been given to the same classes and the end check's answers are released.
- **Each student's own end check comes first too.** While a student has an end check they have not turned in, they see nothing of their start check: no score, no answers. That holds after a reset, and for a student the teacher confirmed as absent. The class release leaves that student out and names them.
- **An end check that is never given (Q828).** The "Pilot check" box names the students who turned in the start check and have no end check. If an end check is already made for it, the confirmation names that end check and says to give it instead. The teacher reads the names and confirms; it opens for exactly those. Who opened it and when is kept on the server, and the assessment's history says how many. A student who has another teacher now stays closed.

**Decided by the owner, 30 December:** the start check's *score* waits for the end check too (Q826). The sentence "It is not part of your grade." stands (Q827). A start check whose end check is never given can be opened after a confirmation (Q828). The added first-load bytes are allowed (Q829).

**Not in this patch:**

- the growth between the two checks, in the report (`slice-patches/pilot-5-growth`);
- the questions themselves.

**First load:** sign-in −1 byte, student Home +1,159 and teacher Home +1,223 (compressed), 85 more than the first cut the owner allowed (Q829). Both Homes stay under the limit the checks hold them to, by about 28 and 22 KB. The bytes are the words for a check in the student's list and on the card.

**Release:** functions and the website together. No rule, index, new function or schedule.

**Back out:** turn the switch off. Checks already given stay checks. Before taking the code out, archive them: without it they would read as ordinary Tests.

## What changed after the first audit

1. A student could reach their start check before their own end check was done, in three ways: absent and confirmed by name, no end check of their own, or an end check reset afterward. All three are shut, in the review, on the card, and in both ways a teacher releases.
2. Two saves to the release record now hand over the record they read, so the test that guards this is green without a new exception.
3. A Test that will not open says "This test could not be opened" again. A check says "assignment".
4. A copied check made back into a Test has the Review and the required corrections its Test had.

5. After the audit's take: the confirmation names an end check already made (it was too easy to open the start check early), and a test holds that an end check someone has been given is waited for.

## Checks

- The checks against the real functions and the database emulator: 10 of 10, four of them new. Seven deliberate breaks of the code each turn a test red, including the two that passed before.
- In a real browser: a teacher read the names, cancelled, confirmed, released; the student saw the score; then an end check was given and the student's start check closed again. No student screen says "Test". The first cut was also walked whole on a Chromebook and a dark phone.
- Lint: no errors. The data map is up to date. The switch ledger: every hunk has a box.
- Every Test Cycle emulator test: 308 of 308, before point 5.
- Account isolation and the full platform suite on this cut: running; added here when done.

No test was skipped or loosened. Tests that hold the exact words of a source line now hold the new line.
