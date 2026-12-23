# Finding 57: "Submit" on the proctor monitor asks first

- **Base:** `main` `c9734b4b6bbe`. Recut on 23 December; the code is what was audited.
- **Patch:** `proctor-submit-asks.patch`, sha256 `d8df774a6cc2ca7d1b151a91c0311b2dfa5df282747aff4fa4ad112a021d65da`, resulting tree `a735b7e8d9d4`
- **Owner's yes needed:** the new words, listed on `docs/handoffs/lanes/grades-6-8-tools.md`. No switch.

**Before.** One press of "Submit" ended a student's test and released the result, with no question. Seen in the demo school in both teacher views: 0/10, released.

**After.** It asks, names the student and the test, and says what happens. It opens on "Keep it open". What Submit does is unchanged.

**Checks.** Faults planted: 4 of 4 made a test fail (one by unit test only, three by unit test and walk). The new walk `proctorSubmitJourneys.mjs` passes and is in the workflow. `secureResults` stops with 40 findings in this container, the same list with and without the patch: outside requests are blocked here. First load: 0 bytes. The monitor's own file: +205 compressed. The switch ledger exits 0.

**Full test run:** on the earlier base, 22,128 tests, 22,126 passed, 0 failed, 2 skipped. On this one: running.

**Audit nine: TAKE**, with the owner's yes on the words. `secureResults` runs cleanly there with this patch in: 350 pass, 0 fail.

**Landing.** The polish landing set changes the same Submit button in `ProctorLiveMonitor.jsx` (it stands apart, in the danger colour). If that set lands first, this patch needs a new cut that keeps both changes. It also meets #925 in `student-teacher-journeys.yml`: keep both steps.
