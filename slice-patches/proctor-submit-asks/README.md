# Finding 57: "Submit" on the proctor monitor asks first

- **Base:** `main` `c9734b4b6bbe`. Recut on 23 December; the code is what was audited.
- **Patch:** `proctor-submit-asks.patch`, sha256 `4336bc8397a6b298fb2c1fcc65d05315de1cf7982d51042c6333acb923a251c4`, resulting tree `8b2e62c929dd`
- **Owner's yes:** given to the words, Q280, 23 December. No switch.

**Before.** One press of "Submit" ended a student's test and released the result, with no question. Seen in the demo school in both teacher views: 0/10, released.

**After.** It asks, names the student and the test, and says what happens. It opens on "Keep it open". What Submit does is unchanged.

**Checks.** Faults planted: 4 of 4 made a test fail (one by unit test only, three by unit test and walk). The new walk `proctorSubmitJourneys.mjs` passes and is in the workflow. `secureResults` stops with 40 findings in this container, the same list with and without the patch: outside requests are blocked here. First load: 0 bytes. The monitor's own file: +205 compressed. The switch ledger exits 0.

**Full test run:** on the earlier base, 22,128 tests, 22,126 passed, 0 failed, 2 skipped. On this one: 22,220 tests, 22,218 passed, 0 failed, 2 skipped.

**Audit nine: TAKE**. `secureResults` runs cleanly there with this patch in: 350 pass, 0 fail.

**Landing.** The polish landing set changes the same Submit button in `ProctorLiveMonitor.jsx` (it stands apart, in the danger colour). If that set lands first, this patch needs a new cut that keeps both changes. It also meets #925 in `student-teacher-journeys.yml`: keep both steps.
