# Slice patches, for the lead to apply

This folder is not for the spine; leave it out when this branch is taken. No pull-request branch is pushed for N until the owner says yes.

| Slice | Base | Slice head commit | Tree of the slice head | sha256 of the patch | Contains |
|---|---|---|---|---|---|
| N | `bc54579074133674c4d1a2446204262a01f7f7e0`: `main` `119759fe8` merged into slice M `a821f6e2c` (tree `7527dd3010a9625e9ad4424e2894d1c0c2dd0291`); a local commit, rebuilt by the steps below | `d9aba17aad4483e00f5a8fa6ba62c300be33b69f` | `e480bd58f7539d3fd4c97fbf3f346402eaf1b37d` | `caf68bde3d91358660d03dab329905e634485cf4c54251bbc039ee187d6622c9` | one commit, made with `git format-patch --binary`: the browser carries its district, and its role-wide lists ask by district, both switches off |

## Rebuilding the base and applying N

The base is not on any pushed branch: it is M's patch on `main` `88f2b6c1a`, merged with `main` `119759fe8`. In a fresh worktree:

```
git fetch origin main claude/lane-rules-matrix claude/lane-slice-n
git worktree add --detach ../n-check 88f2b6c1ae26c0372550ab98afd3a92b3337e1ad
cd ../n-check
git show origin/claude/lane-rules-matrix:slice-patches/M.patch > /tmp/M.patch      # sha256 be58a68e…de8da54, at 0e0e0a84b
git show origin/claude/lane-slice-n:slice-patches/N.patch > /tmp/N.patch
export GIT_COMMITTER_NAME=Claude GIT_COMMITTER_EMAIL=noreply@anthropic.com
git am --committer-date-is-author-date /tmp/M.patch                                 # HEAD a821f6e2c, tree 405bb24e3
GIT_AUTHOR_NAME=Claude GIT_AUTHOR_EMAIL=noreply@anthropic.com \
GIT_AUTHOR_DATE="2026-12-17T12:00:00+00:00" GIT_COMMITTER_DATE="2026-12-17T12:00:00+00:00" \
  git merge --no-ff -m "Merge main 119759fe8 into slice M a821f6e2c (the base for slice N)" 119759fe8fce3d9f0ba50742aef2f74c0605d411
                                                                                     # HEAD bc5457907, tree 7527dd301 (no conflict)
git am --committer-date-is-author-date /tmp/N.patch                                 # HEAD d9aba17aa, tree e480bd58f
git rev-parse HEAD^{tree}                                                           # e480bd58f7539d3fd4c97fbf3f346402eaf1b37d
```

The commit hashes above are what this environment gives, where every commit is signed automatically (`commit.gpgsign` true, an ssh key; that is also how M's `a821f6e2c` reproduces). With signing off, or another key, the hashes differ and the trees do not: the trees `405bb24e3`, `7527dd301` and `e480bd58f` are the check. Done twice here from a fresh worktree, the same hashes and trees both times.

The tree after merging nothing else is `e480bd58f`: the patch is the whole of N, on that base alone.

## N: what it is

See `docs/handoffs/lanes/slice-n.md` on this branch: the files and hunks, what was run, what was not, and where it differs from the plan.
