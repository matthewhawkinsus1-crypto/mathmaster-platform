# A refused support record is told apart from one already saved (lane: rules promotion)

Box **d**, a fix with no switch. Nobody sees a new word or a new screen.

**What was wrong:** a student's browser records which supports it gave. Each such record has one fixed name, and the rules refuse a second save of it. The app read every refusal as "already recorded". So a record the rules did not accept was lost, and nothing said so.

**What changes:** the device keeps a short number for each record the server accepted (no student, assignment or support in it). A refusal of one of those is "already recorded", as before. Any other refusal is written to the console, sent once more after a minute, and asked again the next time the assignment is opened.

**What does not:** which records are made, what they hold, who may read them, and the rules. A student's browser may still not read a support record, so a record saved from another device reads as refused on this one: it is asked again at each opening, refused, and nothing is lost.

First load: 0.4 KB more for a student (650.2 to 650.6 KB) and for a teacher (765.9 to 766.3 KB).

Held by `tests/platform/supportEvidenceRefusals.test.mjs` and, through the real rules, `tests/rules/supportEvidenceRefusalRules.test.mjs`.
