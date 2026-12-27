# The next student on a Chromebook has their own support records (lane: support records)

Box **d**, a fix with no switch. Nobody sees a new word or a new screen.

**What was wrong:** one student signs out of a Chromebook, the next signs in on the same page, and both open the same assignment. The app remembered which support records it had already sent, but not whose they were. A profile from before versioning has no revision to tell two students apart. So the second student's opening records were never sent, and a report on them said nothing about those supports. The first student did not need any supports for this to happen: opening the assignment was enough. Loading the page again between the two students avoided it.

**What changes:** the student's id is in each of the three keys the app remembers sent records by, and in the active-minutes ledger's memory of the last minute it added (there the second student could lose one minute).

**What does not:** which records are made, what they hold, who may read them, and the rules. One student opening an assignment again still sends nothing twice. Records missed before this change are not made up afterwards.

Held by `tests/platform/supportEvidenceSharedDevice.test.mjs` and, in a real browser under the real rules, `npm run test:shared-device-supports-browser:emulator`. Both fail without the change.
