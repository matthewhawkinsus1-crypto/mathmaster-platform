# Slice patches, for the lead to apply

This folder is not for the spine; leave it out when this branch is taken. No pull-request branch is pushed for N until the owner says yes.

| Slice | Base | Slice head commit | Tree of the slice head | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| N | `dc69e97c5265a19282c107eb65ca67faa5ac9569`: `main` with M (#803) and S6 (#802); tree `1ce6264aae99c36b09e7d862327cbaa87b7ff1f5` | `a5778a582e8cdb08b211f17b2bb38266f91b5639` | `2793da8b7b219ea02e7dfadc2b4d2e1ac3e281bd` | `d16d3553f52672ac64cc9a4f0d4f95b625ae24a67d90dbe29badcc86f202b9a7` | one commit, made with `git format-patch --binary`: the browser carries its district, and its role-wide lists ask by district, both switches off |

## Applying N

```
git fetch origin main claude/lane-slice-n
git worktree add --detach ../n-check dc69e97c5265a19282c107eb65ca67faa5ac9569
cd ../n-check
git show origin/claude/lane-slice-n:slice-patches/N.patch > /tmp/N.patch
GIT_COMMITTER_NAME=Claude GIT_COMMITTER_EMAIL=noreply@anthropic.com git am --committer-date-is-author-date /tmp/N.patch
git rev-parse HEAD HEAD^{tree}     # a5778a582…  2793da8b7…
```

The commit hash is what this environment gives, where every commit is signed automatically (`commit.gpgsign` true, an ssh key). With signing off or another key the hash differs and the tree does not: the tree `2793da8b7` is the check. Applied on a fresh worktree of `dc69e97c5`, the same commit and tree as the cut. The tree after merging nothing else is `2793da8b7`.

## History of this cut

The first cut (`caf68bde…` on this branch's commit `fb056711`) was on a locally rebuilt base, M's patch merged with `main` `119759fe8` (tree `7527dd301`). M is now on `main`, and `main` `dc69e97c5` differs from that base only in S6's 42 lines in `tests/integration/twoDistrictRehearsal/twoDistrictRehearsal.rehearsal.mjs`, which N does not touch. N's diff against its base is the same, byte for byte, on both.

The second cut (`4aa49dc9…`, commit `6d15a95c4`, tree `a7e097921`, on this branch's `f22aeac0`) is the one the audit read (TAKE). This third cut adds only the four changes the lead asked for after the second reader and the audit; the status file lists the delta line by line.

## N: what it is

See `docs/handoffs/lanes/slice-n.md` on this branch: the files and hunks, what was run, what was not, and where it differs from the plan.
