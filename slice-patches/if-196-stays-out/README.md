# Only if row 196 stays out

The owner is being asked which words the Weekly Path column takes (Q399). **Until then, land nothing from this folder.**

| The answer | Land after the twelve files |
| --- | --- |
| Row 196's own words | `../landing-third/13-EIGHTEEN…`, then `../landing-fourth/15-OLDER-GROUPS.patch` |
| The other lane's words | The two files here, in this order |

| File | sha256 | Base tree | Tree after it |
| --- | --- | --- | --- |
| `13-SEVENTEEN-APPROVED-PATCHES.patch` | `9075f89923e042be905619fd431bbfeba1f83946fe5d680d489e781072af6b53` | `aee02a257dd3b645286c8ee3c0d2ba28f37d7177` | `48e9df807896cd781b7cda22c55f95f9e2863397` |
| `15-OLDER-GROUPS.patch` | `92acfd0dcf4d3678de3d592972e2dc697e9ed4b30e758cd2896c8d6fb8e197ff` | `48e9df807896cd781b7cda22c55f95f9e2863397` | `8a808882eefb72a4d4cc3deedeaaa35c592627fc` |

The end trees differ from the first pair's by row 196 (WEEKLY-PATH-WEEK) and nothing else: its three product files, its note and ledger records, its browser check and its two places in the CI lists, and its unit tests.

**Checks:** ledger, workflow file and build are clean; the 417 Weekly Path and CI list tests pass. The full platform run on `8a808882eefb` is last in the queue. No audit has seen this pair.
