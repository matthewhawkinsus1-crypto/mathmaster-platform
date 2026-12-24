# Home patches 1 to 8 on main after #990 and #991

**Use these two files once #990 and #991 are on main** (tree `970b418ca9c1`: main `e27e20318380` with #990 at `462e535f0` and #991 at `8efe38d80`). The other six are used as they are. No code differs from `../after-954/`; one ledger record differs in each.

| File | sha256 (first 16) | Ledger record joined |
|---|---|---|
| `01-home-says-who-is-behind.patch` | `bc65ebc69a166c64` | `src/TeacherHome.jsx.json` |
| `06-to-review-unfinished-work.patch` | `32ee9e9baa9f011f` | `src/components/teacher/next/ToReview.jsx.json` |

| After patch | Tree |
|---|---|
| 1 | `dbbc0db1fde7` |
| 2 | `a1a5a04218ea` |
| 3 | `7f851bb33703` |
| 4 | `5b1a944d9081` |
| 5 | `e1edb4c2784d` |
| 6 | `69ccb1e3bfa7` |
| 7 | `0b0e52046cae` |
| 8 | `a108e58ebd98` |

My Math Path (Q459), `my-path-teacher-words-after-928-and-home-5.patch`, applies as it is: `3de5ec941245` after 4, `bf10ccc2adcd` after 8.

Ledger 0 after each patch. The Home tests and the full suite have not run on this base yet.
