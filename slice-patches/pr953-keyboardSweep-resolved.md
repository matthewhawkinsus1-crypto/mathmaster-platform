# #953 and main conflict in one file: the resolution

`slice-patches/pr953-keyboardSweep-resolved.patch`
sha256: `40a8b9a90083960ef06b3eb43b35d386a1d36593747559f8bd4b20639d6c8b1f`

#953 (head `297c662c6d9d272cca769c45f2fbcaa4b40a06d6`) no longer merges into main
(`60a4f37aa6169f4d318b66ae6d9a402c39324525`): GitHub shows it as conflicting.
One file, one hunk: `tests/browser/keyboardSweep.mjs`. Everything else merges
by itself.

## Why

Both sides changed the same lines where the sweep records a popup it opened.

- Main (#965, "the keyboard gate names the open panel") made `floating` a list
  of the fixed panels' names, and added `floating` and `seenOpenMs` to the record.
- #953 (my keyboard-sweep patch) added the wait for focus to leave the trigger
  and `focusWait` to the record, and still had `floating` as true or false.

## The resolution: both

- `floating` and `kind`: main's lines, unchanged (the list, `floating.length`).
- The wait for focus: #953's block, unchanged.
- The record: one line with both sides' fields.
- One line is new to both sides: `const seenOpenMs = sincePress();`, taken
  before the wait for focus. On main it was read where the record is built,
  straight after the first look. With #953's wait in between it would have
  counted the wait too, so it is read first and keeps main's meaning.

## How to use it

The patch is the resolved file as a diff from main's copy. During the merge of
main into #953's branch:

```
git checkout 60a4f37aa6169f4d318b66ae6d9a402c39324525 -- tests/browser/keyboardSweep.mjs
git apply --index slice-patches/pr953-keyboardSweep-resolved.patch
```

The merged tree is then `fe7fd06955005eb9495c4e1b837336f91f7ab8ef` (the file's
blob `d5503186d47b250dd520113ca2fec1cc7c4ee4bf`). I reproduced that tree from
the patch on a fresh merge.

## Checks on the merged tree

- The 9 platform test files that read the keyboard sweep or its focus wait,
  from both sides: 116 of 116. `npm run lint`: 0.
- Not run: the keyboard sweep in a browser on the merged tree, and the whole
  platform suite. CI on #953 runs both once the merge is pushed.

I cannot push to #953's branch, so this is for whoever does.
