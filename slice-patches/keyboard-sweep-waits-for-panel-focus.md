# keyboard-sweep-waits-for-panel-focus.patch

From lane `claude/lane-ci-repair`, 23 December 2026, night job 2 from the integrator: #922's
failed job "browser-keyboard-sweep (chromebook 3/3)", scene `literal:typed`, `cannotClose 1`,
on a pull request that touches none of it. Test driver only; no product code, no workflow.
Nothing here is applied to main.

| | |
| --- | --- |
| Base commit | `e9327740ce0d4e8ab2805dd6f0a304740c2a7eb0` (main) |
| Tree after | `69c40b580c634053b748c828c6fc90e5e9ea4abd` |
| sha256 of the patch | `dffcaed6d5f14d9f73fd399016c062c5d6b0b3b61f68c8dc988177583c940232` |

```
sha256sum slice-patches/keyboard-sweep-waits-for-panel-focus.patch
git checkout e9327740ce0d4e8ab2805dd6f0a304740c2a7eb0
git apply --index slice-patches/keyboard-sweep-waits-for-panel-focus.patch
git write-tree          # 69c40b580c634053b748c828c6fc90e5e9ea4abd
```

## Why it failed, and whether main has it

**Main has it.** The driver and the Calculator are the same on main as on #922; the pull
request changes neither. It is the sweep's timing, not a fault a student can meet.

The sweep (`tests/browser/keyboardSweep.mjs`, `popupProbe`) opens each dialog and floating
panel with Enter, looks once 450 ms later, then presses Escape and asks whether the panel
closed. The Calculator (`src/components/CalculatorPanel.jsx`) opens at once but moves focus
into its field a frame later (`requestAnimationFrame`), and it closes on Escape while focus is
in it. If the look comes before focus has moved, Escape goes to the button that opened the
panel, the panel stays open, and the gate reports `cannotClose`.

| What I ran, on main `e9327740c` | Result |
| --- | --- |
| Where focus is after Enter on the Calculator, traced every 5 ms | on the trigger, panel already open, until 57 to 79 ms; then in the field |
| The same with the CPU slowed 20 times | in the field at 417 ms and at 619 ms |
| Scratchpad, CPU slowed 20 times | focus moved at 651 ms and 1,124 ms |
| Main's probe, the page's animation frames delayed 700 ms | `literal:typed: cannotClose 1`, Calculator, floating panel: the failure from #922 exactly |
| Main's probe as it is, 7 runs with six CPU burners and 3 with the CPU slowed 20 times | all passed (the nearest look came at 471 ms) |

So the cause is shown by making focus late on purpose; the unchanged driver did not fail here
in 10 tries. The job's uploaded report, which names the control, could not be read: this
session's network does not allow the host GitHub serves it from.

**The 18 scenes that did not open on another lane's machine:** not seen here. In 7 loaded
runs of the two `literal` scenes and one full run of shard 3 (19 scenes), every scene opened.
I do not have that lane's output, so I cannot say what it was. One thing the sweep does that a
slow machine could trip: a scene must show its end marker within 8 s of the page settling.

## The fix

Where a dialog or floating panel has opened and focus is still on its trigger, the sweep waits
for focus to leave the trigger, up to 5 s, then goes on as before.

- `tests/browser/support/popupFocusWait.mjs` (new): `popupAwaitsFocus` (when to wait) and
  `waitForFocusToLeaveTrigger` (the wait, with its limit).
- `tests/browser/keyboardSweep.mjs`: the probe's reading says whether focus is on the trigger;
  the wait, once the kind of panel is known; the report keeps `focusWait` (how long, and
  whether focus moved).
- `tests/platform/keyboardSweepPopupFocusWait.test.mjs` (new, 6 tests).

**Nothing is loosened.** The first look is still at 450 ms. What is judged is unchanged:
Escape, then whether what opened is still open. A panel that never takes focus is waited for
5 s and then judged with Escape where focus is, and fails as it did. A plain disclosure keeps
focus on its trigger by design and is not waited for, so the sweep is no slower where nothing
is late.

| With the fix | Result |
| --- | --- |
| Usual run, both `literal` scenes | passed; no wait was needed |
| Frames delayed 700 ms | passed; the Calculator was waited for 327 ms and 319 ms, then closed on Escape |
| Frames delayed 7 s (focus never arrives in time) | **failed**, `cannotClose 1` in both scenes, after a 5 s wait: a real fault is still caught |
| Full shard `--viewport=chromebook --shard=3/3`, with `--gate` | passed, 19 of 19 scenes |

## Checks run, on a worktree of the base with the patch applied

| Check | Result |
| --- | --- |
| Patch applies to a pristine base | yes; tree `69c40b580…` |
| New platform test | 6 of 6 |
| Planted faults | 14, each red: each part of the rule; the wait never ending on focus, never stopping at its limit, saying "moved" wrongly, polling at the wrong pace, a 500 ms limit; the driver not waiting, dropping the new reading, never reading the trigger, looking at 50 ms, counting no Escape failures, not keeping `focusWait` |
| Tests that pin the sweep driver (54, with the new ones) | all pass |
| `npm run lint` | passed |

Not run: the other five sweep jobs (chromebook 1 and 2, phone 1 to 3); the full platform
suite; a CI runner.

## Not changed, for whoever reads this next

- The same single look decides whether a panel opened at all. On a machine slow enough that a
  panel is not open at 450 ms, the sweep records "did not open", presses nothing, and the
  panel then opens under the next control's probe. I saw that only when I looked at 0 ms, not
  in any normal or slowed run, so it is not part of this patch.
- The wait after Escape (400 ms) is also a single look. No run here closed late.
