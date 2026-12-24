# Stage 4 resize check waits for the tool's state to settle (first cut: SUPERSEDED)

**Do not take this cut.** Audit four found that it loosens the check: its settled reading of the state BEFORE the turn hides work a tool loses by itself within about 300 ms of the edit. Take the second cut, `stage4-resize-check-waits-for-settled-state-2.patch`, described in `stage4-resize-check-waits-for-settled-state-2.md`. The rest of this page is the first cut's record.

Patch: `slice-patches/stage4-resize-check-waits-for-settled-state.patch`
sha256: `d62e8cfd7dd89429c3eec8cead4c50f82106ca4f1e97dea64fa829bf2659787b`
Base: main `5083a3cd6aac95c48951c8bc15d2cf4bf755cd4c`
Tree after: `495a921dbb49f395e29865c5fe4d1c042cbd493a`
Tests only. No product file, no workflow file, no check loosened or skipped.

## What failed

Main's run 51418936180 on 5083a3cd6aac failed once in Universal Work View Stage 4
Certification, certify (android-landscape): tool dataModelingLab,
"resize/orientation changed mathematical state after changed a selection". The
other 25 tools and the other seven devices passed. The one re-run the integrator
ordered (attempt 2, job 159024498776) passed.

It was not the merged change (#901): no tool, Work View or Stage 4 file changed
between the last green main and that commit. Locally the tool passed 55 of 55
times on that commit and 55 of 55 on its parent, quiet and with every processor
busy, and the whole 26-tool sequence passed 3 of 3 on each.

## The cause, as far as it is known

Not proven: I could not make it fail. What the code shows: the check turns the
screen, waits a fixed 180 ms, and reads the tool's state once. On android-landscape
this tool draws fewer fields when turned upright and draws them again when turned
back, so the reading after turning back is taken while fields are returning. All
40 runners were busy at the time. A reading taken part-way through that redraw
differs from the reading before the turn, and the check calls that lost work.

## The change

`tests/browser/support/settledState.mjs` (new): `readSettledState` reads the
state again and again, 100 ms apart, until two readings in a row are the same,
and returns that reading. It never waits more than 3,000 ms; a state still
changing then comes back as not settled.

`tests/browser/workViewCertification.mjs`: the four readings of the resize check
(after the student's edit, after the edit is made again following Undo, after the
turn, after turning back) go through it. A state that never settles is reported
as a problem of its own: "mathematical state was still changing 3000 ms after the
screen was turned". The fixed 180 ms waits stay, so no reading is taken sooner
than before. The comparison is untouched, character for character.

## What it does not do

- A state that holds still for a whole 100 ms and then changes is read at the
  pause. A test says so by name.
- The resize check does not run at all on iphone-portrait and android-narrow, for
  any of the 26 tools, with the old driver or the new. Since the owner's decision
  of 2 December (a phone draws no Open Work View) the driver certifies those two
  inline and never reaches the resize check. This patch leaves that as it is.
  So a planted fault can be shown on six devices, not eight.

## Checks

- `node --test tests/platform/workViewStage4SettledState.test.mjs`: 12 of 12.
- The two existing tests that read this driver
  (`workViewStage4Certification`, `workViewPhoneChrome`): 15 of 15.
- `npm run lint`: exit 0.
- Planted faults in the helper and the driver, one at a time: 23 of 24 turn the
  new tests red. The one that stays green removes the "needs a sleep function"
  check; the call still rejects with a TypeError without it, so nothing differs.
  The faults include: reading once as before, no limit, calling an unsettled
  state settled, a limit of a minute, each of the four readings put back to a
  single reading, the driver ignoring an unsettled state, the driver widening the
  limit, the comparison loosened three ways, and the fixed wait removed.
- The whole platform suite: NOT finished. It was stopped by this session's time
  limit at 21,726 tests passed, 0 failed, of about 22,250. Audit four, please run
  it whole.

### In the browser: no fault planted

All 26 tools on all eight devices, patched driver and old driver, locally
(Chromium, Playwright 1.63; CI uses 1.55): every one of the 16 runs passes.

| device | old driver | patched |
| --- | --- | --- |
| chromebook | 73.8 s | 82.3 s |
| laptop | 73.6 s | 82.3 s |
| tablet-portrait | 85.5 s | 92.6 s |
| tablet-landscape | 81.3 s | 92.7 s |
| iphone-portrait | 13.1 s | 13.2 s |
| iphone-landscape | 79.1 s | 88.0 s |
| android-narrow | 12.7 s | 12.6 s |
| android-landscape | 78.9 s | 87.9 s |
| all eight | 498 s | 552 s |

Cost: about 9 s more on each of six jobs, 54 s of runner time on a full run.

### In the browser: faults planted in the harness page

The plants are in `slice-patches/stage4-resize-plants/` (each is `common.js`
followed by the two lines of the named file, loaded by one script tag added to
`tests/browser/workViewCertification.html` in a scratch tree; they are not in the
patch). A redraw is modelled as a mark inside the tool that reads differently at
every moment while the tool is redrawing and is gone when it has finished. Tool
dataModelingLab, each device on its own.

| plant | patched driver, six devices | old driver, six devices |
| --- | --- | --- |
| Q1 every turn loses the work at once | red on all six, "resize/orientation changed mathematical state" | red on all six |
| Q2 a 450 ms redraw that ends with the work lost | red on all six, same words | red on all six |
| Q3 the tool never stops redrawing | red on all six: "still changing 3000 ms after the screen was turned", and "turned back", and the state-changed problem | not run |
| Q4 a 450 ms redraw, work kept exactly | green on all six | red on all six: the false failure |

The six: chromebook, laptop, tablet-portrait, tablet-landscape, iphone-landscape,
android-landscape. On iphone-portrait and android-narrow every plant is green
with both drivers, because the resize check is not reached there (see above).

Q4 is the case the patch is for. It is a model of the failure, not a recording of
it: the real one was seen once and I could not repeat it.
