# Finding 57: "Submit" on the proctor monitor asks first

- **Base:** `main` `5f52032a5c5c`. Merges cleanly with `44403d0d1`.
- **Patch:** `proctor-submit-asks.patch`, sha256 `a80467e34cf6119af5e13d72483830ca8711abb3a3ff3c7061eba2b6cbe05d18`, resulting tree `308229e09c71`
- **Owner's yes needed:** the new words, listed on `docs/handoffs/lanes/grades-6-8-tools.md`. No switch.

**Before.** One press of "Submit" ended a student's test and released the result, with no question. Seen in the demo school in both teacher views: 0/10, released.

**After.** It asks, names the student and the test, and says what happens. It opens on "Keep it open". What Submit does is unchanged.

**Checks.** Faults planted: 4 of 4 made a test fail (one by unit test only, three by unit test and walk). The new walk `proctorSubmitJourneys.mjs` passes and is in the workflow. `secureResults` stops with 40 findings in this container, the same list with and without the patch: outside requests are blocked here. First load: 0 bytes. The monitor's own file: +205 compressed. The switch ledger exits 0.

**Full test run:** in progress; the result is added here when it finishes.
