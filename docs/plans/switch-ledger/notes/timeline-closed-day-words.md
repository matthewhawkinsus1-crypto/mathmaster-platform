# A closed day on the Timeline says what happened (polish row 659)

**Files:** `src/components/teacher/caseReview/CaseTimelineTab.jsx` (the day's bar), `caseReview.css` (one rule), and the new `timelineDayWords.js`.

**Box a: seen with every switch off, and waits for the owner's yes.**

**Why there is no switch.** It is a reading fault on a screen teachers use today, in both teacher views: over twenty days every day is closed and a bar said only the date and "1 event".

**What changes with every switch off.** On a closed day's bar, after the count: the day's first event in the words its own row already uses, and ", and N more" when there are more. An open day's bar is as it was. Which days are open, the filters, the events and their order are as they were. Nothing is worked out or read anew; the print view is not touched.

**Held by:** `tests/platform/caseTimelineDayWords.test.mjs` and `tests/browser/caseTimelineClosedDays.mjs`.
