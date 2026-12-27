# What a shared device keeps after a sign-out

Four patches, in this order, on next main `54ecf00dcbd106149eb47736d9353b26097b3d36` (`claude/lane-after-release-set`). For their own pull request after the district releases. Audit four took them as `348659b93`, `c7dd2d652`, `67106c561` and `ffcd9a6d9` on this branch.

| Patch | Was | Tree after it | sha256 |
|---|---|---|---|
| `0001-…` | `348659b93` | `4ac43c866757b906d217b9949b7c7dc5bf8a0839` | `71a8627a653ae15ef86894b773a6b3f0c041cbdb28721c7fbab03379c80506d0` |
| `0002-…` | `c7dd2d652` | `b8af24a10ccc93de83d550ddc686c3f11fd6309c` | `14ede3ae4014da3277b59b91e222599a8e75295572cf92dfd901ac074add96fe` |
| `0003-…` | `67106c561` | `bccda9318d8b5fd2674807e3334d56558b5a053e` | `625bd135381eb138b840ce249d7f5a24a3e20eb4e547baff54944da4d52d4455` |
| `0004-…` | `ffcd9a6d9` | `41066dfec7c9017af52b8e2e5e637f51d88d279f` | `a03f264e54dc5e52746b1d4a5954683cbf8103dc84c07d3319cf146eb4b85fe3` |

Each was applied with `git apply --index` to a clean checkout and gave the tree above.

## What needed mending

Only the switch ledger's list for `src/App.jsx` (patches 1 and 2): next main had added entries of its own beside ours. Both sets are kept. No line of code, test or note changed: added and removed lines are the audited commits' own.

## First load, gzip bytes

The build stamp was held fixed, so the same code always measures the same.

| | Sign-in | Student Home | Teacher Home |
|---|---|---|---|
| `54ecf00dc` | 137,706 | 665,949 | 786,543 |
| With patch 1 | 137,847 | 666,376 | 786,986 |
| With all four | 137,899 | 666,442 | 787,052 |
| Added | 193 | 493 | 509 |

## Checks

On tree `41066dfec`:

- Switch ledger: every hunk has a box, against main and against `54ecf00dc`.
- Lint: no errors.
- The eleven test files these patches change or add: 141 pass, 0 fail.
- Real-browser journeys, all green: shared-device sign-out (its three endings), shared-device supports, late sign-in answer, the student lesson, stored copies.
- Full platform suite: 24,946 tests, 24,931 pass, 13 fail, 2 skipped. The 13 (in `ciWorkflow`, `deploymentVouches` and `switchLedger`) make commits of their own, and the sandbox the run was in hid the machine's commit signing program from them. Run again outside it, those three files pass whole.

Not run on this tree: the CI browser jobs, all 22 clean on `ffcd9a6d9`, and the emulator and server jobs. The patches change no server code.
