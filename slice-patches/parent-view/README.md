# A parent's view: patches

Base: `ad2e1ba374aa7a25847181ff51889fd07c052b81`, tree `e0e6a530627c`. Not applied to this branch.

| # | File | Tree after | What |
| --- | --- | --- | --- |
| 01 | `01-WHAT-A-PARENT-MAY-READ.patch` | `3e9fcff0f765` | A model of what a parent may read, with its tests. Its switch is off, no part is open, and nothing imports it. |

The sha256 is in `SHA256SUMS`. Apply with `git apply --index`. What was run is in `docs/handoffs/lanes/parent-view.md`.

`breaks.mjs.txt` breaks the model 54 ways, one at a time, and expects red each time. With 01 applied, copy it outside the checkout as `breaks.mjs` and run it from the repository root. It puts the file back when it ends.
