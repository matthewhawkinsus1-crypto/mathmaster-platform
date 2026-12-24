# Stage 4 resize check waits for the tool's state to settle after a turn (second cut)

Patch: `slice-patches/stage4-resize-check-waits-for-settled-state-2.patch`
sha256: `c5f098910a33dac44dca41063d0f43343015640f782110dac4f0fd7bd35456f9`
Base: main `5083a3cd6aac95c48951c8bc15d2cf4bf755cd4c`
Tree after: `4fb288082f79c3fdd8c3c56e4a2404f5bcd547f9`
Tests only. No product file, no workflow file. Replaces the first cut
(`d62e8cfd…`), which audit four refused in part.

## What audit four found in the first cut

The first cut read the state settled in four places: twice before the turn (after
the student's edit, and after the edit is made again following Undo) and twice
after it. The two before the turn loosened the check. If a tool loses work by
itself just after the edit, a settled reading waits until the work is gone and
takes that as the starting state, so nothing differs later. Audit four's plant (a
mark added on the edit's change event and removed T ms later) was red on main's
driver and green on the first cut for T = 200 to 290 ms.

## The second cut

- `editedState` is read once with `mathStateSnapshot(toolRoot)` in both places,
  exactly as on main.
- Only `afterResize` and `turnedBack`, the two readings after the screen is
  turned, go through `readSettledState` (two readings 100 ms apart that agree,
  3,000 ms at most, a state that never settles reported as its own problem).
- The fixed 180 ms waits and the comparison are untouched.
- The test that pinned "all four readings" now pins two settled and two single,
  that the settled reading is used exactly twice in the driver, and that no other
  reading (baseline, Fit, Undo) uses it.

A redraw caught at the moment of the edit can still fail falsely, as on main.
That is the safe side, and audit four's choice.

## Why at all, and what is not proven

Main's run 51418936180 failed once on android-landscape (dataModelingLab,
"resize/orientation changed mathematical state after changed a selection") and
passed on its one re-run. It was not #901's change. I could not repeat it in 110
local runs, so the cause is argued from the code, not shown: on that device the
tool draws fewer fields upright and draws them again when turned back, and the
check read once, 180 ms after turning back, on a saturated runner.

## What it does not do

- A state that holds still for a whole 100 ms and then changes is read at the
  pause. A test says so by name.
- The resize check does not run on iphone-portrait or android-narrow for any of
  the 26 tools, old driver or new (the driver certifies a phone inline since the
  owner's decision of 2 December). Unchanged here; reported to the integrator.

## Checks on the second cut

- `tests/platform/workViewStage4SettledState.test.mjs`: 12 of 12; with the two
  existing tests that read the driver: 27 of 27. `npm run lint`: exit 0.
- Planted faults in helper and driver, one at a time: 25 of 26 red. Four of them
  put a settled reading back where it must not be (each edit reading, the
  baseline, the Fit reading): all red. The one green fault removes the "needs a
  sleep function" check; the call still rejects with a TypeError.
- In the browser, dataModelingLab, each device on its own. Plants are in
  `slice-patches/stage4-resize-plants/` and are not in the patch.

| plant | six devices where the check runs |
| --- | --- |
| none | green |
| Q1 every turn loses the work at once | red, "resize/orientation changed mathematical state" |
| Q2 a 450 ms redraw that ends with the work lost | red, same words |
| Q3 the tool never stops redrawing | red: "still changing 3000 ms after the screen was turned", "turned back", and the state-changed problem |
| Q4 a 450 ms redraw, work kept exactly | green (main's driver: red, the false failure) |
| audit four's plant, work gone 200, 260, 320 ms after the edit | red at all three (first cut: green at 200 and 260) |

  The six: chromebook, laptop, tablet-portrait, tablet-landscape,
  iphone-landscape, android-landscape. On the two portrait phones every plant is
  green with every driver, because the check is not reached.
- All 26 tools, no plant, second cut: android-landscape 79.7 s and chromebook
  74.8 s, both pass (main's driver: 78.9 s and 73.8 s). The other six devices
  were run whole on the first cut only, and passed.
- The whole platform suite: not run on this cut. On the first cut it was stopped
  by this session's time limit at 21,726 passed, 0 failed. Audit four runs it
  whole on this cut.
