# Review / Edit Setup holds what student work stands on (audit eight, "Found on main")

**Box a. Owner's yes to the words: Q280, 23 December.** No switch.

**Before.** In Assignments, "Review / Edit Setup" should refuse to change a lesson's rules, classes or questions once students have work in it. It never did: it looked for grades in the Assignments tab's student list, which holds none. When a save was refused for any reason, the screen said nothing.

**After.**

- The server is asked whether any student has work in this lesson. It looks by the lesson, not by the teacher or the class, so a student who worked in it and has since moved still counts. A grade the page already holds counts; an empty list never does. If the server cannot be reached, or does not say it looked at every student, the change is refused.
- The question is asked only when the save changes something that is held. A new title or due date saves without it.
- A refusal is shown in the review, above its buttons, and read aloud. The review stays open with every choice kept.
- Question repairs in the review start locked and open when the server says no student has work.

**Why loading the grades was not enough.** The old check compared the stored lesson with the reviewed copy, which Assignment Review fills in. Of the 57 lessons in `teacher-import-jsons`, 56 open; 49 of those would have been refused for a new title alone. The review is now compared with the same review untouched: 0 of 56.

**Words.**

- "Nothing was saved" / "Students already have work in this lesson, so its calculator and tools cannot change. To use the new setup, duplicate the lesson and change the copy. To save anything else here, first put back what cannot change." The middle names what changed: question versions, Standard and Honors settings, student supports, calculator and tools, delivery, grading, evidence rules, classes, questions.
- "Nothing was saved" / "MathMaster could not check whether students have work in this lesson. Check your internet connection and save again."
- "Nothing was saved" / "Only a teacher of one of this lesson’s classes can change its rules, classes or questions."
- "The setup was saved, but its test settings were not", with the server's reason.
- "Saved, but the list did not refresh" / "Refresh the page to see the change."
- On locked repairs: "MathMaster is checking whether students have work in this lesson. Its questions stay locked until it knows." and "MathMaster could not check whether students have work in this lesson, so its questions stay locked. Close this review and open it again."

**The server.** A teacher's browser may read only that teacher's own students, so it cannot see a moved student's work. `getAssignmentEvidenceSummary`, which the delete dialog already uses, gets a second question, `everyStudent`. It reads this lesson's entry on each student's record and answers yes or no: no name, no count. A teacher of record of any one of the lesson's classes may ask. It counts what the delete check counts: answers, DOL and Classwork grades, a teacher's own grade, Recovery, the Warm-Up challenge, and secure Test work.

**Deploy.** Functions with Hosting. A new page on an old server refuses the held changes, and still saves titles and dates.

**What does not change.** The delete dialog's question and its answer, the database rules, creating a lesson, and Dates & Classes, which has its own save.

**Limits.** The check and the save are two steps, so a student who submits between them is not seen. An answer typed and not submitted does not count.

**Reads.** One per student record in the district, for this lesson's entry only, when the review opens, and again when a held thing is saved.

**First load, by content.** About 65 to 85 compressed bytes more on the teacher's Home. The student's Home gains no code: one file differs by a single compressed byte, in its list of file names. The check itself loads with the assignment tools.

**Tests.** `tests/platform/setupEditGuard.test.mjs`; `tests/platform/studentWorkAnywhere.test.mjs`, which runs the real callable on a database in memory; `tests/browser/teacherWorkflow/setupGuardJourneys.mjs`, desktop and phone. Three standing tests read the old code's text (`assignmentExistingSetupEditor`, `assignmentReviewTargetedRepair`, `practicePassAuthoringSwitch`); each now holds the new code to the same rule.
