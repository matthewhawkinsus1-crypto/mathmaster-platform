# Landing steps 2 to 5 on main `5083a3cd6aac`

Each step is `git merge` of the step before into the pull request's head, then `git checkout <step before>` of the files git stopped at, then one `git apply --index`. The trees are the ones audit nine and this lane both built.

| Step | Head | Merged with | File | Tree |
|---|---|---|---|---|
| 2, new pull request | main `5083a3cd6aac` | | `2a`, `2b`, `2c`, `2d`, one commit each | `e4d9041d44cee0be97597b766e6eb8d9d9eeb3a2` |
| 3, #925 | `9daec8848c9d` | step 2's head | `3-pr925.diff` | `0b89255fea6d90be396f1a9c8107f85742af275c` |
| 4, #926 | `f22aa60c6215` | step 3's head | `4-pr926.diff` | `74a92766b67d2017054c57452a3e8820ce5b85d5` |
| 5, #958 | `8070abae66d5` | main, once #926 is on it | `5-pr958.diff` | `272a602a87265d1b3b1f4d37493ffffbce82befd` |

Steps 2, 3 and 4 can be pushed and checked at the same time, because each head contains the one before. They must land in order, and by merge commits: a squash would make the next one conflict.

Step 5 waits. #926 and #958 add lines side by side in `ToReview.jsx`, so against a main without #926 the switch ledger reads them as one change with no record, and exits 1.
