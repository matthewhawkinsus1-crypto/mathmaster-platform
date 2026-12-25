# A press on a row opens that row (new student view)

The row's Open button was stretched over its row by `position: relative` on a `<tr>`. Safari long gave that no box (WebKit bug 240961), so the last row's button lay over the page and every press on a tab, a field or another row opened the last assignment. The row now takes the press itself. Every hunk is box (b): the new student view's switch is off.

One expectation of main's is edited, `tests/platform/studentNextScreensStyles.test.mjs` line 28. Old: `assert.ok(layers.length >= 2);`. New: `assert.deepEqual(layers.map((rule) => rule.selectors.join(', ')), ['.svn-dock']);`. The table no longer has a layer, and the new line names the one that is left.
