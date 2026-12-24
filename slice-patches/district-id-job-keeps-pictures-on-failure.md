# The district-id job keeps its journeys' pictures when it fails

Patch: `slice-patches/district-id-job-keeps-pictures-on-failure.patch`
sha256: `694a3fe455497e0d46ef556e6fe5127edc68e3189e3c1ac7a9e2b0be5aafb136`
Base: main `60a4f37aa6169f4d318b66ae6d9a402c39324525`
Tree after: `5cf8a4322c670dc9a8947c8cfe6df28d6609e5c5`

**A workflow change: it needs the owner's yes, and reaches main only as a pull
request the integrator opens.** One step added to one job, and its test.

## The change

`.github/workflows/student-teacher-journeys.yml`, job `district-id`, a last step:

```yaml
      - uses: actions/upload-artifact@v4
        if: ${{ failure() }}
        with:
          name: district-id-journeys-screenshots
          path: |
            tests/browser/artifacts/districtId
            tests/browser/artifacts/teamsRemoval
            tests/browser/artifacts/practicePassTeams
            tests/browser/artifacts/teamsExtraCredit
            tests/browser/artifacts/actionCenterReopen
          if-no-files-found: ignore
          retention-days: 14
```

The five folders are where the job's five drivers already save their pictures,
including the picture a stopped journey takes of the screen as it stood. Until
now nothing uploaded them, so they were lost with the runner.

## What it costs and what it does not touch

- A passing run uploads nothing and takes no longer: the step runs only when the
  job has failed. A failing run uploads a few megabytes, kept 14 days, like the
  25 other uploads in the workflows.
- No journey, no time limit and no `if:` of an existing step is changed. No
  required check is loosened: the step is after every journey and cannot turn a
  red job green.
- It is independent of `teacher-journey-stop-names-step-and-locator.patch` and
  applies before or after it (both: tree `6522896c60e107e598b06f5d34243d22a683747c`).
  Without that patch the stop picture is still taken and kept; with it the log
  also says where the picture is.

## Checks

- `tests/platform/districtIdJourneyPictures.test.mjs`: 4 of 4. It reads each
  driver's own folder from the driver, so a driver that moves its folder turns
  it red.
- All 46 platform test files that read the workflows: 446 of 446 (one file first
  failed because my scratch tree lacked the functions dependencies; with them it
  passes, 6 of 6, and it does not read this workflow's upload step).
  `npm run lint`: 0.
- Planted faults in the workflow, one at a time: 9 of 9 red: uploading on every
  run, no `if:`, one folder left out, every folder kept, no pictures made an
  error, a journey with `|| true`, `continue-on-error` on a journey, the artifact
  renamed, the step moved before the last journey.
- A limit (audit four): a job stopped by its 20-minute limit is cancelled, not
  failed, so `failure()` is false and no picture is kept for that case.
- Not checked: the step itself on a runner. It runs only on a failed job, so its
  first real run will be the next failure of this job.
