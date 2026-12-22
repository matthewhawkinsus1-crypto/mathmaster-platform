# FIRST-REVIEW-READ, the browser option

`src/platform/preflight/assignmentQuestionReviewStore.js`, five hunks, all (d) a fix.

**What was wrong:** the store reads a teacher's review of an assignment before it exists, and `firestore.rules` refuses that read to every teacher but the root administrator. The first review could be neither opened nor saved.

**What changes:** when that read is refused, the store asks the server for the teacher's own list, which the rules allow. An empty list means none yet. Anything else stays the error it was.

**What does not:** a review that can be read is read exactly as before, and no list is asked. No rule and no index changes.
