/**
 * Which documents a test file may delete when it cleans a collection it shares.
 *
 * The integration files run side by side in one emulator database. A cleanup
 * that deletes every document whose id merely CONTAINS its prefix also deletes
 * another file's documents when their random id happens to hold those letters:
 * `d7-` is inside `amc2c88ad7-class-a`, and that is how accessMoves lost its
 * class on 25 December 2026 (one random id in 256 ends so).
 *
 * `idIsOurs(prefix)` gives a test for an id: the prefix at the very start, or
 * straight after a separator (`15:d7-…`, `x__d7-…`), never in the middle of a
 * word.
 */
export const idIsOurs = (prefix) => {
  if (!/^[0-9a-z][0-9a-z-]*$/i.test(String(prefix || ''))) throw new RangeError(`not a prefix this can match safely: ${prefix}`);
  const ours = new RegExp(`(^|[^0-9a-z])${prefix}`, 'i');
  return (id) => ours.test(String(id));
};
