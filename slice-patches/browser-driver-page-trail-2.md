# browser-driver-page-trail-2.patch

From lane `claude/lane-ci-repair`, 23 December 2026. The follow-up audit four noted on
`browser-driver-page-trail.patch` (which is unchanged, sha256 `33ebcaef…`). Tests only.

**It applies on top of the first patch, not on main alone.**

| | |
| --- | --- |
| Base | main `870b3d78159bfaa05668ed6b359b1c62bd8dcd85` with `browser-driver-page-trail.patch` applied: tree `ca022381162c906f4aa42f79ffe9dbdac2948825` |
| Tree after | `f8c12c6f1d9e386c463b6e67283db0eb8daf2cdd` |
| sha256 of the patch | `f185ff748849e8a14e8d70d144674224c8bb7cce9080bb530b85adddcd28e239` |

```
git checkout 870b3d78159bfaa05668ed6b359b1c62bd8dcd85
git apply --index slice-patches/browser-driver-page-trail.patch      # tree ca0223811…
git apply --index slice-patches/browser-driver-page-trail-2.patch
git write-tree          # f8c12c6f1d9e386c463b6e67283db0eb8daf2cdd
```

## What it does

`tests/browser/everyQuestionRenders.mjs` has three passes. The first patch gave the main pass a
trace. This gives the same to the other two, the 200% text pass and the work-view pass: each
question starts its own trace, and when one throws, the driver waits 0.4 s, then the finding's
text says where the page navigated and what it was refused, and the finding carries `trace`.

Unchanged: these two passes keep their page after an error, as before (no reopen was added), the
finding's other fields, and what counts as a finding.

`tests/platform/browserDriverPageTrail.test.mjs`: one new test (12 in all), and the main-pass
assertion now reads the main pass alone. Found while checking: once the later passes had the
same lines, removing the main pass's wait no longer failed a test. It does again.

## Checks run

| Check | Result |
| --- | --- |
| Applies on the first patch's tree | yes; tree `f8c12c6f1…` |
| `browserDriverPageTrail.test.mjs` | 12 of 12 |
| Planted faults | 9 (each pass's wait, trace and trace start removed in turn), each turned a test red |
| `everyQuestionRenders.mjs --serve --only T2_L1_Solving_Systems_by_Graphing_Honors` in a real browser | 0 findings; both later passes ran (6 questions each) |
| `npm run lint` | passed |
| Whole platform suite and tool tests | all three of this lane's test patches together, in a full clone (tree `ac7ace8db…`): platform 22,122 tests, 22,120 pass, 2 skipped, 0 fail; tool tests 2,029 of 2,029 |

Not run: the full every-question sample with this patch; CI's browser workflows.
