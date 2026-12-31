# WORKFLOW file for the Live room on a phone: NOT APPLIED, OWNER-GATED

**Place it in the SAME push as lane C's C8** (`720f564d6b45`), right after it. Between the two, `tests/platform/teacherPhoneChecksInCi.test.mjs` is red, as it should be: the check is there and no job runs it.

**The order:** lanes A, B and C's pieces, lane C's helper cure, `../workflow-for-a-b-c/` (`fc8570e268e7`), C8, this file.

`WORKFLOW-TEACHER-PHONE-LIVE-ROOM-CHECK.patch`, sha256 `19a3cf57b2e1f561c618c20feed3c001379f97a03959dabe963e0a15f90c9a33`. No app code.

- `.github/workflows/student-teacher-journeys.yml`: one step more in the job `teacher-phone-class`, "The Live room on a phone". No new job; about a minute and a half more.
- `tests/platform/teacherPhoneChecksInCi.test.mjs`: the list of checks still to come held only this one, so the list goes. It now asks for 19 checks at least.

**For the owner, one line:** "May the automatic checks also open the Live room at a phone's size? It adds about a minute and a half to one job. Yes or no; I recommend yes."

**Run so far,** on lanes A, B and C with the first workflow file and C8, `afc3f8d44` beneath, 31 December:

- The test is red with C8 and without this file, green with it. 6 breaks (no step, the step twice, stops after an earlier failure, the plain harness, a failure let through, C8 not there): 6 red.
- 587 of 587 tests that read the workflows.
- The job `teacher-phone-class` as CI would run it, sealed rig: PASSES, 6 of 6 checks, about 7.5 minutes of checks (the Live room's 82 seconds); under the ten `docs/ci.md` asks for.

**Not run:** the whole suites on this, GitHub's own runners. **Not audited.** Lane C's helper cure is not beneath these runs, so the Class page and Files can still go red here by the clock.
