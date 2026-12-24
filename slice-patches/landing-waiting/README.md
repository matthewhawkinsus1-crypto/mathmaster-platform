# The second part of the landing set, approved too

**The yes:** Q351, 24 December 2026, about 01:00 UTC, for fixes 20, 24 to 41, 75 and 76. (The folder's name is from before it.) These may merge once their checks are clean. It is no release.

They go on top of `../landing-approved/`, in this order, with `git am`.

| File | Fixes | Rows | sha256 | Tree after it |
| --- | --- | --- | --- | --- |
| `07-PATH-GREETS-BY-NAME.patch` | 20 | 444 | `ab0dfddd7df7e0ee3f8d6ce9e925d18b6303bc0e21bb9c8f3d8aa7ce9d79c251` | `dc96f411b57359e4c7711b8ed095f91c317a9587` |
| `08-BATCH-TEN.patch` | 24 to 29 | 179, 220, 200, 190, 96, 92 | `03aa303da21ba30fda28c9c494bf4c73df0d3fb5f420def8697d6204137c1e46` | `94c12a3d49bf421671f0b087520c4b9049addb9e` |
| `09-BATCH-ELEVEN.patch` | 30 to 35 | 457, 429, N66, 434, 309, 310 | `e5cb99ec0d6875b483bcdb4da24b3850f82b14a5902163143badf3e1f9316219` | `040ef51ed9569df3cb30faac28344a696e8c303a` |
| `10-BATCH-TWELVE.patch` | 36 to 41 | 400, N67, 202, 249, 453, 431 | `6b52d3fbf25283f90232129b5bb6637d24a2b6651f7aa0d95ef1e79e6f7caff6` | `ceddb0da6ca1cd1700707e0a90b89ca6653173d9` |
| `11-NO-CLASS-TO-CHOOSE.patch` | 75 | 550 | `d1cccf35024587dd1af03fdc90f105b7f1ac84e6317ec2a1a02055bab9fb32b1` | `b21bc71725f769ffda774da1c540cd8d540d9563` |
| `12-NO-ROSTER-NOTICE-SPACE.patch` | 76 | 553 | `c509fec45791a35a506576b9dfe84e983027ce5e3da8ccf3ea4e07e51d0da1a6` | `aee02a257dd3b645286c8ee3c0d2ba28f37d7177` |

The end tree is the one audit eight took all eleven files on. The changes and their words are in `../FOR-THE-OWNER.md`.

**Row 444:** a teacher who opens a student's My Math Path sees it headed "Oakley Garza", not "Garza, Oakley".

**Checks:** in `../landing-end-of-queue/README.md`, which has the same end tree.
