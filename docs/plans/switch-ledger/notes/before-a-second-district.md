# Before a second district

A small set on top of release R7, each its own commit. None changes what the one known district sees or can do:
each compares a record's district with the request's, and a record that names no district, or the request's own,
is served as before. They matter from the day a second district's record is made active. No switch is turned.
The go-ahead for each is the owner's, asked through the integrator; none is given yet.

## a. Late answers of a student in no class (`reviewLateAnswers`)

A waiting late answer is listed and decided by the teacher of the class its student is in now; for a student in no
class, by the administrator. A class ties its students to its teacher's district. No class ties a student in no
class to the administrator, so there the receipt and the student's roster row are each compared with the request's
district (`functions/lib/lateAnswerClasses.js` `ofAnotherDistrict`, asking the request wrapper's own
`recordOfAnotherDistrict`): one that names another district is not listed, and a decision on it is answered as an
answer that is not in the list, with nothing written. The list reads one more field of each receipt (its district).

Tests: `tests/integration/callableBoundaries/lateArrivals.test.mjs`, two cases (the name on the roster row; the name
on the receipt), each ending with the label put back and the administrator deciding as before.
