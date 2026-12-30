# Row 55 over the integrator's trial

The same fifteen patches as in `../row-55-on-6d31bab2/`, to go on after the trial.

- **Base:** `claude/lane-after-release-set` at `d84b42b9a5e7bb441d4e40fc95458497e3290438`, then its `slice-patches/launch-trial-other-side/` 02 to 32, without 26 and 27 (01 is on the line). Tree `57992107ffcf11e1ed9a727b4e12bca005d0d482`. The same files on `6d31bab28` give `cf29e8ada983`, the trial list's own last tree.
- **End tree:** `c34cb9b276b909b2836fe148963683685db1435e`. `git apply --index` each file in name order. Checksums: `SHA256SUMS`.
- **Changed here: 12 and 13, ledger records only.** 12 is `2ad814f52c12` (`TeacherWorkspace.jsx.json`), 13 is `03063605a534` (`ClassContextBar.jsx.json`). Every line outside `docs/` is the same by program. The other thirteen are the same files.
- **Checked:** ledger in one step from the trial 0; order test 0 after each; lint 0; 2,020 tests in 180 near platform files pass, 0 fail. No whole suite and no browser job on this tree.

## The first load grows here, and that is the owner's to accept

| Compressed bytes, by content | Trial alone | With row 55 | Change |
|---|---|---|---|
| Sign-in | 133,213 | 133,594 | +381 (0.29%) |
| Student Home | 623,404 | 623,785 | +381 (0.06%) |
| Teacher Home | 749,358 | 749,849 | +491 (0.07%) |

On the bare line the same patches measure -760, -785 and -725. That was the build joining small files, not code taken away. The trial's Lightweight patch joins them already, so here the patches' own size shows. About 360 of the 381 bytes are patch 09, which lets a person sign in when the browser refuses to store anything: it has to run before the rest of the app. The build's own check, `check-first-load-budget.mjs`, passes with and without row 55.
