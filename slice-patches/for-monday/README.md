# Mends for Monday's release itself (tests only)

Found by the rehearsal of step 1 on the candidate. They are faults of the candidate alone too (tree 2203b6d26d23).
None changes what a student or a teacher sees.

| Patch | sha256 | Why |
|---|---|---|
| `MONDAY-TODAY-VIEW-IS-TODAYS.patch` | `e3a5306faefefaffb5674f2b5a4421121c62f79ddaf1eed29dc82a42668ce312` | Three test files open "today's view" by asking for nothing. With the new student view on for everyone, that opens the new view. `newStudentViewPlaces` goes red for it in `student-runtime-3` every time. `blankSubmit` stays green but checks the new view twice and today's never. Each now asks with `classic=1`. |
| `../launch-trial-other-side/57z9c-LIST-14A-THE-ACCOMMODATION-PAGE-STAND-IN.patch` | see that folder's README | `accommodation-review` is red wherever the browser guard runs without it. It fits the candidate alone, and the job passes there with it. Audit ten: TAKE. |

Checked on the candidate alone: `newStudentViewPlaces` fails before and passes after; `blankSubmit` passes, and its
pages for today's view draw today's view. No audit has read the first patch yet.
