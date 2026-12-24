# Only if row 196 stays out

The owner is being asked which words the Weekly Path column takes (Q399). **Until then, land nothing from this folder.**

| The answer | Land after the twelve files |
| --- | --- |
| Row 196's own words | `../landing-third/13-EIGHTEEN…`, then `../landing-fourth/15-OLDER-GROUPS.patch` |
| The other lane's words | The two files here, in this order |

| File | sha256 | Base tree | Tree after it |
| --- | --- | --- | --- |
| `13-SEVENTEEN-APPROVED-PATCHES.patch` | `63a0d48ad3d6c279622aa3867e9d76d3bfde81fc67068e205a7643f1c879eae0` | `aee02a257dd3b645286c8ee3c0d2ba28f37d7177` | `b382c548a8ede9a3370e2dd8ecdf6dee5abba41d` |
| `15-OLDER-GROUPS.patch` | `b7ee1ea53685d6b403415658fd5181cd502d70d00bbf02d998909ea7ee2a30dd` | `b382c548a8ede9a3370e2dd8ecdf6dee5abba41d` | `0039f157f1c968a8cc74358ef39decb1eb3f5576` |

The end trees differ from the first pair's by row 196 (WEEKLY-PATH-WEEK) and nothing else: its three product files, its note and ledger records, its browser check and its two places in the CI lists, and its unit tests.

**Checks:** ledger, workflow file and build are clean; the 417 Weekly Path and CI list tests pass. The full platform run on `0039f157f1c9` is last in the queue. No audit has seen this pair.
