# Worksheets as real text: the boxes

- **The PDF writer, its font reader and the fonts are box (c), no behaviour change.** Nothing in `src/` imports them, so every screen and every file a person can make is as before. The patch that first calls them needs boxes of its own.
