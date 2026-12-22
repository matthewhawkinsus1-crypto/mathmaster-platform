# Slice patches

| Patch | sha256 | Base | Resulting tree |
| --- | --- | --- | --- |
| `05-question-frame-and-tools-sheet.patch` | `f61c98e436379bbc05fbfd98c9e78e652971331c1637970bb0aacc0b4e88289f` | `c874fbe1d87fd1da27a9a654b16f88f609092950` | `83aacba8584cf36c7bda95feaaaf6b1d5ec448af` |

Slice 5 of the student view build: the question frame and its tools sheet. One
patch, because the frame's shell and the sheet share one file and one
stylesheet. Apply with `git apply --index` on the base; `git write-tree` then
gives the resulting tree. The status page and this folder are not in it.
