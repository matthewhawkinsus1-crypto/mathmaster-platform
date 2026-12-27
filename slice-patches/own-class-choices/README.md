# Only a class's own teacher changes its Path, pacing and skills: the patches

The page: `docs/handoffs/lanes/own-class-choices.md`. Part 01 is behind `OWN_CLASS_CHOICES`, which is off. It goes on after step 5.

| Patch | sha256 | Tree |
|---|---|---|
| (the base: step 5's end tree) | | `3fb384d4ede19b88890fe206c883d1296c92c1c5` |
| `01-own-class-choices.patch` | `70ebd7ca8c4ccc6b700f7d38d7779d6921e2bfb4213509425cd6afe91d9890a1` | `2cd1cce96c098a5758649c298251d41b9171879c` |
| `02-own-class-choices-rules.patch` | `a8cc8b198d9ad78584a9de4d308227faf6cf3dc25c63792d313c72c6364b7e0e` | `34685ac04724688aca2511c17bfa68474505ae9f` |

## The order matters

**Part 02 has no switch: it acts as soon as the rules are released.** Hold it until part 01 is switched on and no older page is open. Before that it would refuse every teacher's save of these three settings.

With both live, a co-teacher who is not the class's teacher of record can no longer change them.

## Results on the end tree (both parts)

| Check | Result |
|---|---|
| Full platform suite, in 16 shards | exit 0: 24,762 tests, 24,760 pass, 2 skipped, 0 fail |
| Emulator: rules | 497 pass, 0 fail |
| Emulator: district settings read, and settings copy | 9 and 9 pass, 0 fail |
| Emulator: callable isolation, callable boundaries | 5 and 153 pass, 0 fail |
| Browser walk, switched on: laptop and phone | 8 of 8 |
| Broken on purpose | 5 of 5 caught |
| Switch ledger; lint | 0; no error |
| Build of part 01, switch off | byte for byte step 5's, 779 files |

The suite, lint, the ledger and callable boundaries ran on this very tree. The other emulator groups, the walk and the builds ran before steps 4 and 5 below it were cut again; this piece's own patches did not change.

## First load, gzip bytes

Off: the same as step 5. On, with steps 4 and 5: 137,491, 667,794 and 786,773.
