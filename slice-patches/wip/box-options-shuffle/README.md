# NOT FOR AUDIT, NOT A CUT: PATH-BOX-OPTIONS-SHUFFLED, saved work

**What it is.** The built but unapproved change that gives a box's own options a drawn order. It becomes the cut only on the integrator's go-ahead for `functions/lib/mathPath.js`. Until then nobody should apply it to anything that ships.

- **Patch:** `PATH-BOX-OPTIONS-SHUFFLED.wip.patch`, sha256 `4cec87b9b35b1cd85f1c889d7f5b0302c47c55f2e70be5f1a70dd9bc7dbbc5ae`
- **Base:** main `4d3a1e29f206e00da8dab731974c29b3e0c84c76`
- **Tree after:** `97a7756e57eb25d2ed300e7181d5475bfde97170`
- **Rebuild:** `git apply PATH-BOX-OPTIONS-SHUFFLED.wip.patch` on that base. The two heading lines are ignored.
- **Other files:** `against-main.mjs` compares the change with main's own code; `mutate.py` is the mutation run.
- **Design:** `docs/plans/2026-12-22-box-options-shuffle-design.md`

## What ran

| Command | Exit |
| --- | --- |
| `node --test tests/platform/boxOptionOrder.test.mjs` (8 of 8) | 0 |
| `tests/integration/pathBoxOptionOrder.test.mjs` on the Firestore emulator (3 of 3) | 0 |
| `mutate.py` (19 of 19 caught, the control green) | 0 |
| `against-main.mjs` (7,314 versions) | 0 |
| `npm run lint` | 0 |
| `node scripts/switch-ledger.mjs --base 4d3a1e29f` | 0 |
| `npm run build` | 0 |
| `node scripts/check-first-load-budget.mjs` | 0 |
| `npm run release:path:verify` | 0 |
| `npm run test:path-release` | 0 |

The built browser files are the same as main's by content, except the build time and commit stamp.

## What has not finished

- The full platform suite, four shards: running
- The emulator suites that issue and grade: not started

Results go in `docs/handoffs/lanes/box-options-shuffle-build.md`.
