/*
 * THE TYPING SHORTCUTS A MATH FIELD KEEPS (classroom faults, CF1;
 * docs/plans/2026-12-18-five-classroom-faults.md, fault 4b/4c).
 *
 * MathLive 0.110 turns some typed character pairs into a symbol as the second
 * one lands (its `inlineShortcuts`). Two of them catch ordinary typing:
 *
 *   xx  → \times   a student typing a variable twice ("2xx" for 2x·x) got
 *                  "2×": the variable was gone, and the answer graded wrong
 *   +-  → \pm      "x+-3" for x + (−3) became "x±3", which grades wrong
 *
 * One Backspace then deleted the whole symbol, taking both typed characters
 * with it. A student who meant × or ± has a key for each.
 *
 * Every other MathLive default stays, by the owner's decision (2026-12-18):
 * <=, >= and != (they make the symbol the student meant), sqrt, pi, and
 * * → · (the grader reads · as ×).
 *
 * Applied to the field's own shortcut table rather than written over it, so
 * a field that adds its own (the secure test field's "and" / "or",
 * secureAnswerEntry.js) keeps them, whichever is applied first.
 */
export const DROPPED_INLINE_SHORTCUTS = Object.freeze(['xx', '+-']);

/** The shortcut table without the dropped pairs; anything that is not a table comes back as it was. */
export const withoutTypingTraps = (shortcuts) => {
  if (!shortcuts || typeof shortcuts !== 'object') return shortcuts;
  if (!DROPPED_INLINE_SHORTCUTS.some((trigger) => Object.prototype.hasOwnProperty.call(shortcuts, trigger))) return shortcuts;
  const kept = { ...shortcuts };
  DROPPED_INLINE_SHORTCUTS.forEach((trigger) => { delete kept[trigger]; });
  return kept;
};

/** Takes the two pairs out of one <math-field>'s table, now or once the element has upgraded. */
export const dropTypingTraps = (mathField) => {
  if (!mathField) return;
  const apply = () => {
    const current = mathField.inlineShortcuts;
    const next = withoutTypingTraps(current);
    if (next !== current) mathField.inlineShortcuts = next;
  };
  if (mathField.inlineShortcuts) apply();
  else globalThis.customElements?.whenDefined?.('math-field').then(apply);
};
