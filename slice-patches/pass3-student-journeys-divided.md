# pass3-student-journeys divided in two

**A workflow change: its merge needs the owner's yes (the integrator's Q564).**
Tests and CI only; no product file.

| Patch | sha256 | Base | Tree after |
| --- | --- | --- | --- |
| `pass3-student-journeys-divided.patch` | `657de32a89416788bf23071cf7c1c60ee9b8cca3c34a2c8eb0327ee1394090c0` | `07714767a9efbe4c4228b389490c7c531bb4f1bf` (head of #1015; tree `8ef84cfa0259`) | `7aea60c2e23ab142a7eed206f1c9515112779591` |

It does not apply on main `e079f93ece87`: the test file there lacks the rows
#1015 adds. It is cut for #1015's head, as asked.

## The fault

`.github/workflows/student-teacher-journeys.yml`, job `pass3-student-journeys`,
limit 30 minutes. On `1d0c8fcc1c88` it took 27 min 17 s. On `07714767a9ef` it
was cancelled at 30 minutes, twice, inside its last step, with every step
before it passed. Nothing failed: the job ran out of time.

## The change

- The job keeps its first 8 drivers. A new job `pass3-student-journeys-2` runs
  the other 11. Each has its own checkout, setup with a browser, teacher
  harness and accessibility App harness (the first half's lobby invite and the
  second half's Ask my teacher each need it).
- Both limits are 30 minutes, as the one job's was. No limit is raised, no step
  is skipped, no step's text changes.
- The second job answers to its own name in the `only` input, as every job of
  this workflow must. The CI gate reads the workflow's result, not job names,
  so it needs no change.
- `tests/platform/pass3BrowserDriversInCi.test.mjs`: the rows of the moved
  drivers name the new job; a new test holds the two halves to: each driver in
  exactly one half, in the stated order; each limit at most 30; each half its
  own checkout, setup and both harnesses before its first driver; no step run
  at night only, allowed to fail, or given its own limit; no `needs`.
- One comment in `matrixLabPhoneJourneys.mjs` names the new job.

## The steps before and after are the same set

Compared as text with comments left out, and again as parsed YAML: the 19
driver steps are identical, in the same order, each exactly once. The other 25
jobs of the workflow are unchanged. The script is in the lane's scratch space;
the list:

### pass3-student-journeys

| # | Step | 1d0c8fcc1c88 | 07714767a9ef | Now in |
| --- | --- | --- | --- | --- |
| 1 | The assignment's chrome, and the Live Challenge lobby invite inside a lesson | 301 s | 336 s | `pass3-student-journeys` |
| 2 | A Warm-Up and an exit ticket that closed unanswered, and an answered one | 33 s | 39 s | `pass3-student-journeys` |
| 3 | Every surface names every student the same way | 99 s | 108 s | `pass3-student-journeys` |
| 4 | "Open full student record" opens that student's record | 22 s | 34 s | `pass3-student-journeys` |
| 5 | A colleague's class is not on a teacher's screens | 138 s | 155 s | `pass3-student-journeys` |
| 6 | The proctor monitor asks before it submits a student's test | 18 s | 23 s | `pass3-student-journeys` |
| 7 | A draft-save notice survives a reload | 25 s | 28 s | `pass3-student-journeys` |
| 8 | On a phone the save line and the draft-save notice are seen | 169 s | 188 s | `pass3-student-journeys` |
| 9 | The line under a question when MathMaster cannot be reached | 12 s | 15 s | `pass3-student-journeys-2` |
| 10 | Ask my teacher answers back, and a raised hand is seen | 133 s | 156 s | `pass3-student-journeys-2` |
| 11 | Review's Practice Passes switch, saved and reopened, on a desktop and a phone | 44 s | 48 s | `pass3-student-journeys-2` |
| 12 | Edit Setup on a lesson students have worked in | 91 s | 114 s | `pass3-student-journeys-2` |
| 13 | Leaving a lesson that is not saved asks first | 43 s | 54 s | `pass3-student-journeys-2` |
| 14 | Edit Setup says the lesson's title once | 20 s | 27 s | `pass3-student-journeys-2` |
| 15 | The matrices lesson on a phone, in the real App (first screen, Check, a wide matrix by keyboard) | 190 s | 196 s | `pass3-student-journeys-2` |
| 16 | No ResizeObserver loop on a phone (Work View, 200% text, turned, keypad, navigator) | 39 s | 41 s | `pass3-student-journeys-2` |
| 17 | A closed section's tab leads to its Recovery (locked, ready, started) | 55 s | 63 s | `pass3-student-journeys-2` |
| 18 | STAAR mode (the test screen around a practice review) | 104 s | 119 s | `pass3-student-journeys-2` |
| 19 | The calculator's number keys sit as a keypad, in every mode and on every screen | 34 s | cancelled | `pass3-student-journeys-2` |

Driver time, 1d0c8fcc1c88: `pass3-student-journeys` 13 min 25 s, `pass3-student-journeys-2` 12 min 45 s.  
Driver time, 07714767a9ef: `pass3-student-journeys` 15 min 11 s, `pass3-student-journeys-2` 14 min 27 s (the cancelled step counted at its time in the other run).

Add about one minute to each half for checkout, setup and the harnesses. Over
the four runs the integrator gave, the first half's drivers come to at most
about 15 min 15 s, so each half ends near 16 minutes of its 30.

## Checks

- Here, on harnesses started cold for the job: the second half's 11 drivers,
  11 of 11 exit 0, 805 s. Its first driver now meets a cold server, which it
  did not before; it passed. The first half, run the same way after this page
  was first written: 8 of 8 exit 0, 834 s.
- `pass3BrowserDriversInCi.test.mjs` and `ciPlan.test.mjs`: 140 of 140. The
  45 platform test files that read workflows: 527 of 527. Lint 0.
- Faults 17 of 17 red: a driver dropped from either half; one in both; one
  moved across; either limit raised; either harness missing from the second
  half, the accessibility harness from the first; a driver at night only;
  allowed to fail; without `!cancelled()`; `needs`; the wrong name in `only`;
  no browser in setup; a step limit; Ask my teacher on the wrong harness.
- Not run: the workflow itself (I may not dispatch one); any full suite;
  CI's Playwright 1.55.

## What follows

`polish-screens` (20 of its 30 minutes) is cut the same way as a second patch
on top of this one.

## Audit eleven: TAKE, nothing owed (its page, round 128)

Tree confirmed; 23 steps before (4 setup, 19 drivers), the halves hold 8 and
11, each once, old order kept, no other job differs; both harnesses once in
each half before the first driver; no test name removed; `only` and the gate
need nothing more. Not checked by it: the workflow on GitHub, any driver run,
whether each half fits in 30 minutes.
