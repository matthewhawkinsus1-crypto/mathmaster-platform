# Slice patches carried on this lane

Each patch is `git format-patch --binary` of the slice's commits against the base named; `git am` onto a clean
worktree of the base gives the tree named. The spine drops this folder when it merges the lane.

| Slice | Base | Slice commit | Tree of slice head | sha256 of patch |
|---|---|---|---|---|
| J | ac1b15ee3a3eb43e088e6b910571406bcacf3823 (K + K2 + main ae250b639, #791) | 9a50f1e216af4950e48d55c44c9ea1129445bab7 | 2fa058f22df5737d9e245f052e6947d14da499bf | 8c9278f538f9e0743dc08c358659ba8d571517e3a696c3bf4cac1679a8167aca |
