# Grab the Graph, re-cut on main `df50a21a8`

The lab's equal-units graph landed with pull request 968, so Grab the Graph now goes straight on main. It ships with its switch off. Nothing of it is merged or deployed.

## The patches, in order

| File in `slice-patches/` | sha256 | Tree after |
| --- | --- | --- |
| `01-grab-the-graph.patch` | `66e413fc7cf446646ea78f9e24d6dd06a4f3384015ac940f68a195d2420bc130` | `1c428232639a125232019c005e1fe47de53bda19` |
| `02-grab-the-graph-in-ci.patch` | `10d44b485a0c8cff7dc8434acfae28505af882c903f49022b6d2161da00166d9` | `867284c38862fcb785da1dbbd62b75e3e65fd8c6` |
| `03-grab-the-graph-message-and-hints.patch` | `75ce6a2a36591e3511331263ee7332cee2088470deb7a12bee7eb3a8ddc25535` | `4c01204023d4d82c2aca714d26c7a00fd837ee04` |
| `04-grab-the-graph-arrow-keys-do-not-scroll.patch` | `c47b180284d141c9745b0bb5925a1d3a0727a353d77127f6b8b44de113dbcc4f` | `6b11901a4f1473c580c3c0b1fe14ff7083522e3d` |
| `05-grab-the-graph-equal-units.patch` | `0efda4d7e61a8b64f7b9394ac25d9eab370e4a78b16c189796c27cd682cbd0f0` | `037d5bb1bd4039b2edfbdec881e504504855d249` |

**What changed in this cut:** 01 and 02 only, because main had added other lines at the same places. Both sides are kept: a table row, a build setting, one ledger record and one browser check step. 03, 04 and 05 are the same files as before, and all the code is what the audits accepted.

**Greyed Submit is not on main yet.** It will meet 01 and 03 in the ledger record `TransformationsLab.jsx.json`. Whichever goes second joins the two records. The forms made for that on an older main are removed, because they no longer apply; they are in history at `ae5e89580`.

## Checks, with all five applied

| Check | Result |
| --- | --- |
| Full platform suite | 22,913 tests: 22,911 pass, 0 fail, 2 skipped |
| Tests that name a changed file, and the CI list tests | 1,278 of 1,278 |
| Grab the Graph's browser check, switch on | 83 of 83 |
| Exact builds, switch off | The same as main, file for file, so nothing is added to any first load |
| Switch ledger after each patch; lint; writing standard | Exit 0 |

**Not checked on this main:** a real Chromebook, phone or screen reader; dragging by touch; the emulator suites (no server file changes); the shared accessibility, forced colours, large text and keyboard walks, which ran on main `06dfdc163`.

## Pull request 961, the step keeps the cursor

The join by the screens lane, `JOIN-PR961.diff` (sha256 `793a3733613039842cc5a5356caf7e5780d815e387f5ecff350bce79ec9d9119`), is right: built separately, mine gives the same tree, `94f17f0fb2f94068c271d28b2a83b718ecfac1be`. Full platform suite on it: 22,901 tests, 22,899 pass, 0 fail, 2 skipped. `secureExamNavigation.mjs`, step and backtrack journeys: 182 of 182. `showTheStep.mjs`: all 159.
