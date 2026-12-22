# The bank keys patch and the first load

Measured on main `4d3a1e29f` and on main with the keys and sentence patches (tree `e0b410689`), both built with the same fixed commit and build time. `compare.mjs`, in this folder, is the measure.

**The patch puts no content in the first load. The file it changes is not in it.** `pathReleaseManifest.generated.js` is built into `PathCoverageAudit`, which loads when a teacher opens that screen.

| | Sign-in | Student home | Teacher home |
| --- | --- | --- | --- |
| Raw bytes, main and patch | 431,517, same | 2,173,760, same | 2,520,352, same |
| Gzip, main | 136,896 | 707,572 | 821,283 |
| Gzip, patch | 136,902 | 707,575 | 821,274 |
| **Gzip, difference** | **+6** | **+3** | **-9** |
| Gzip, difference, file names held still | 0 | 0 | 0 |

**Where the few bytes come from.** `PathCoverageAudit` gets a new name because its content changed. Files that name it get new names too: 218 of 742. In the teacher's first load, 38 of 232 files hold some of those names, and nothing else in them differs. Their raw length is the same to the byte. The new letters only compress a little better or worse: 16 files go up, 14 go down, 8 stay.

**It is chance, up or down.** I built main sixteen more times, changing only the seconds in that file's `builtAt`:

| | Sign-in | Student home | Teacher home |
| --- | --- | --- | --- |
| Lowest of 16 | +2 | -22 | -50 |
| Highest of 16 | +13 | +19 | +30 |

The lanes lead measured +5, +16 and +38 for the same patch with another build time.

**Can a form of the patch hold the gzip number still?** Not one that is right.

- The bank's hash has to change when the bank does. It is how the server sees that the site and the release come from different builds.
- Leaving the old hash in the file would change no name, and would be false.
- Changing how the hash is stored or loaded still changes a file, so it still changes names.
- Trying build times until the number comes out at 0 or below would work, and would mean nothing.

**The same holds for every patch** that changes any file of the site, in the first load or not. So a rule of "gzip must not grow by one byte" can only be tested with the file names held still, or on raw bytes.
