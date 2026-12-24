# A stopped teacher journey names the step, the line, the locator and its picture

Patch: `slice-patches/teacher-journey-stop-names-step-and-locator.patch`
sha256: `13fe94454fcef3fd416a7501d9271e1dc75da9a115daaf140e985690eb42f0bc`
Base: main `60a4f37aa6169f4d318b66ae6d9a402c39324525`
Tree after: `a0f898fe23f4ed849437e8204bb85165a81d6931`
Tests only: five browser drivers, one new helper, one new platform test. No
product file, no workflow file, no wait or check changed.

## Why

On #966 the job "Student and Teacher Journeys / district-id" stopped once in
`teamsRemovalJourneys.mjs` at 390 wide. All the log said was
"locator.click: Timeout 30000ms exceeded". It named neither the click nor the
step. It passed on re-run and 120 of 120 locally, so nobody could say what it was.

Each driver printed only the first line of Playwright's error. The rest of that
error already named the locator and what kept it from acting, and the stack
already named the driver's line.

## The change

`tests/browser/teacherWorkflow/journeyStop.mjs` (new):

- `describeStop(error, driver)` makes one line: the step (the driver's nearest
  `// T3 ----` marker above the line; a driver without markers gets "after the
  last check of R1"), the driver's file and line with the code on it, Playwright's
  headline, the locator it was waiting for, what the locator resolved to, and the
  last things the call log says about why it could not act.
- `keepStopPicture(page, file)` saves the screen and returns where, or says why no
  picture could be taken. Before, a failed screenshot was swallowed silently.

The five drivers of the district-id job use both in their stop handler:
`districtIdJourneys`, `teamsRemovalJourneys`, `practicePassTeamsJourneys`,
`teamsExtraCreditJourneys`, `actionCenterReopenJourneys`. Nothing else in them
changes: a stop is still a finding and a finding still exits 1.

What a stop prints now (a planted click on a button that is not there, 390 wide):

```
[teams-removal@390] stopped in step T1, at teamsRemovalJourneys.mjs:175 `await card(page).getByRole('button', { name: 'Save the sections now' }).click({ timeout: 3000 });`: locator.click: Timeout 3000ms exceeded. | waiting for locator('[data-teams-sync-class="c-alg1-p1"]').getByRole('button', { name: 'Save the sections now' }) | picture: tests/browser/artifacts/teamsRemoval/stopped-390.png — Algebra I — Period 1 Linked, nothing sent yet …
```

## What it does not do

- The picture is saved on the runner's disk. This job uploads nothing, so on CI
  it is still lost with the machine. Keeping it needs one step in the workflow:
  that is the second patch, `district-id-job-keeps-pictures-on-failure.patch`,
  for the owner's yes. The two patches are independent and apply in either order
  (both together: tree `6522896c60e107e598b06f5d34243d22a683747c`).
- It covers the five drivers of this job, the family asked for. Twenty-one other
  drivers in `tests/browser/teacherWorkflow/` print the bare first line the same
  way; the helper is written so they can take it, and none is changed here.
- It does not find the cause of the one stop on #966. It makes the next one readable.

## Checks

- `tests/platform/teacherJourneyStopReport.test.mjs`: 10 of 10. With the four
  existing tests that read these drivers or this job: 58 of 58. `npm run lint`: 0.
- Planted faults, one at a time: 19 of 19 red after one correction to my own
  test (a commented-out check was at first still counted as a check). They include:
  the locator never named, the step always "T1", the step and line dropped, a
  picture claimed that was not taken, a driver put back to the bare first line,
  a stop that is no longer a finding, findings that no longer fail the run, a
  check taken out of a driver, a time limit taken out.
- The test counts each driver's live checks and time limits against main
  (50/6, 45/30, 22/16, 24/19, 10/6) and fails if any driver has fewer.
- In the browser, the real harness, all five drivers unplanted at 1440 and 390:
  all pass (31, 51, 31, 55, 29 s).
- In the browser, a planted stop in two drivers at 390: the Teams removal line
  above, and in extra credit "stopped in step E2, at
  teamsExtraCreditJourneys.mjs:167 … waiting for getByRole('button', { name: 'A
  button nobody drew' }) | picture:
  tests/browser/artifacts/teamsExtraCredit/stopped-teacher-390.png". Both
  pictures were on disk afterwards.
- The whole platform suite: not run on this patch. Audit four, please run it.
