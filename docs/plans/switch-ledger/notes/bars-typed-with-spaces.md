# Absolute value bars typed with spaces are one absolute value (audit ten's finding on rows 533 and 534)

Box **a**: a visible change with no switch. **It waits for the owner's yes** to merge.

`y = 2|x - 3| + 4` typed with its spaces was marked wrong: the space after the x left the bars and the closing bar opened an empty pair. The space still leaves them, because "|x +3" for |x| + 3 is right today, and a closing bar now takes in what was typed since. In a set, a bar that starts an item opens an absolute value, `{1, |x + 1|}`; the bar of `{x | x > 3}` is unchanged. The marking is unchanged, and no stored work is marked again.

If one more bar follows an item, `|x + 2|y|`, the bars are paired as |x| + 2|y|, as today.

**Read the other way now:** absolute values the student never closes, `|x + 2|y` for |x| + 2|y|, are held as |x + 2|y, the plain reading of the same characters.

**Held by:** `typedBarsEntry.test.mjs`, and `mathEntryContract.mjs` typed into the real box.
