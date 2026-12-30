# Pilots, third patch: the start check and the end check

**Not to be placed or turned on before the owner's yes by number.** One patch. It goes on after the second pilot patch (`slice-patches/pilot-2-report-functions`), because the switch it uses comes with that one.

| Patch | Goes on tree | Tree after it | sha256 |
|---|---|---|---|
| `0001-The-pilots-start-check-and-end-check.patch` | `6ebeadf93e14f87880cf8f8cf939064897711425` | `16733e9b4d1f6f97c1e34cc3db789e1d69c8de7a` | `4f20cbfe88fd11308e75b1ac4af732d90cc6fbec63324835573fafca62dc18e6` |

**With the switch off, as shipped:** nothing changes for anyone. A Test keeps its screens, words, grades and releases.

**With `pilotReport` on for a district:**

- **A teacher** sees a "Pilot check" box on a secure assessment, and chooses start check or end check before opening it. An end check names its start check. The teacher sees each score as soon as a student turns the check in.
- **A student** reads "Start check" or "End check", never "Test", and "It is not part of your grade." After turning it in: "Your answers are turned in." No score is promised.
- **The score** is in no gradebook, no Google Classroom send, no district gradebook and no Grade Transfer.
- **The start check's results and answers** stay shut until its end check has been given to the same classes and the end check's answers are released.

**Two things for the owner:**

1. The start check's *score* waits for the end check too, not only its answers. That is decision 16 of 11 December: the student sees nothing from the start check until both are done.
2. The sentence "It is not part of your grade." is new. Students read it before they start.

**Not in this patch:**

- the growth between the two checks, in the report: the report does not read a check yet;
- the questions themselves;
- a way to open a start check whose end check is never given.

**First load:** sign-in −1 byte, student Home +1,074 and teacher Home +1,138 (compressed). Both Homes stay under the limit the checks hold them to, by about 28 and 22 KB. The bytes are the words for a check in the student's list and on the card.

**Release:** functions and the website together. No rule, index, new function or schedule.

**Back out:** turn the switch off. Checks already given stay checks. Before taking the code out, archive them: without it they would read as ordinary Tests.

## Checks

- The checks against the real functions and the database emulator: 6 of 6. They cover the switch off, making the two checks, sitting one, every way to release the start check too early, the release in order, and no grade anywhere.
- In a real browser, on a Chromebook and a dark phone: a teacher made both checks, students sat them, and the teacher released them in order. No student screen says "Test"; nothing scrolls sideways.
- The platform tests round it: 606 of 606.
- Lint: no errors. The data map is up to date. The switch ledger: every hunk has a box.
- Every Test Cycle emulator test: 304 of 305 on the first cut. The one red was this patch's own new test: it looked for the digits of the score anywhere in a record, and a time written beside it held the same two digits. It now compares whole numbers, and this file passes 6 of 6. Nothing else in the patch changed, so the sum above is new.
- The full platform suite: running; added here when done.

No test was skipped or loosened. Tests that hold the exact words of a source line now hold the new line.
