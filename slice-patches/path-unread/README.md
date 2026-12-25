# Polish row 711: My Math Path does not say "none mastered" when it could not read the record. OWNER-GATED

`PATH-UNREAD-IS-NOT-ZERO.patch`, on `1d0c8fcc1c88`, sha256 `2ec3197a21fa`, tree `15393e91c13b`, ledger exit 0. Website only; no switch.

**One line for the owner:** when a student's record cannot be read, My Math Path stops saying "0 of 48 skills mastered" and showing an empty wheel. It shows only the message it already has. Recommended: yes.

**The message, unchanged:** with no internet, "Can't reach MathMaster right now. Check the Wi-Fi and try again."; when the server refuses, "Mastery data is unavailable." The pictures show the second.

No sentence is new. The message, the weekly box and every Start button stay. When the record is read, every word is as it was. Both student views and the teacher's read-only view use these screens.

**Tests:** the 583 tests in 52 files that read these screens, with the order test: 0 fail. No older check was edited. Seven new unit tests; six breakages each turn them red. The browser check `noDatabaseTextJourneys.mjs` gains the same questions for the teacher and the student. In a browser, asked of the page itself: without the patch 8 findings in each student view (4 for the teacher, 4 for the student); with it none, 17 of 17 in today's view and 18 of 18 in the new one, the new one three times.

**Before and after** (`views/`, made-up student): `new-view-1-path.png`, `new-view-2-overview.png`, `new-view-3-overview-phone.png`; the same three for `today`; `teacher-overview.png`. In the full-page phone pictures the bar of places at the bottom is drawn once, across the middle: that is the picture, not the page.

**First cut, `b652f1bdfbf7`, replaced at 22:55 UTC:** only the browser check changed. It looked for the Path tab where a teacher's page opens on the Mastery Overview, and stopped there.
