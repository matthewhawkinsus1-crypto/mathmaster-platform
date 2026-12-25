# Polish row 711: My Math Path does not say "none mastered" when it could not read the record. OWNER-GATED

`PATH-UNREAD-IS-NOT-ZERO.patch`, on `1d0c8fcc1c88`, tree `90798162e8e2`, ledger exit 0. Website only; no switch.

**One line for the owner:** when a student's record cannot be read, My Math Path stops saying "0 of 48 skills mastered" and showing an empty wheel. It shows only the message it already has: "Can't reach MathMaster right now. Check the Wi-Fi and try again." Recommended: yes.

No sentence is new. The message, the weekly box and every Start button stay. When the record is read, every word is as it was. Both student views and the teacher's read-only view use these screens.

**Tests:** the 583 tests in 52 files that read these screens, with the order test: 0 fail. No older check was edited. Seven new unit tests; six breakages each turn them red. The browser check `noDatabaseTextJourneys.mjs` gains the same questions for the teacher and the student. Browser runs and pictures: to come.
