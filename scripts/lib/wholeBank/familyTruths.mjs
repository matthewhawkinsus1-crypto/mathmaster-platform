/*
 * QUESTIONS WHOSE OPTIONS ARE SENTENCES.
 *
 * "The height should be divided by three instead" cannot be read as a sum, so
 * no general rule can say whether it is true. For a family where a second
 * sentence has been found to be true, the mathematics is written out here by
 * hand and worked for every version: each entry gives, for the filled numbers,
 * the option labels that are right.
 *
 *   id -> (scope, options) => option ids that are true
 *
 * Add an entry with the question it belongs to whenever a reader finds one. The
 * family keeps its entry after the fix, so the fault cannot come back.
 */
const matching = (options, tests) => options.filter((option) => tests.some((test) => test.test(option.label))).map((option) => option.id);

export const FAMILY_TRUTHS = Object.freeze({
  // V = (1/3)πr²h or πr²h: a third of the radius is a ninth of the volume, so
  // dividing the HEIGHT by nine does it, and dividing it by three gives the
  // volume the student was after.
  mm_asvab_mk_8_6B_thirding_the_radius: (scope, options, key) => [key, ...matching(options, [/height should be divided by three instead/i])],
  // A cube's net holds six squares, so "six rectangles all the same size" is true of it.
  mm_asvab_mk_7_9D_what_the_net_of_a_box_holds: ({ l, w, h }, options, key) => (l === w && w === h ? [key, ...matching(options, [/six rectangles all the same size/i])] : [key]),
});

/**
 * A question that asks how far or where, whose key is negative, with the same
 * number unsigned among the options, and no word that says which way is
 * negative. Both can be read as right.
 */
export const unsignedReading = (prompt, keyValue, otherValues) => {
  // The words that say which way is negative belong to the question itself:
  // "a level 12 cm ABOVE a mark ... Where is it now, in cm from the mark?" does not say.
  const asked = prompt.trim().split(/(?<=[.?!])\s+(?=[A-Z])/).at(-1);
  return keyValue < 0
    && otherValues.some((value) => value !== null && Math.abs(value + keyValue) < 1e-9)
    && /\bwhere is\b|\bhow far\b|\bfrom the (?:mark|start|line)\b/i.test(asked)
    && !/\bnegative\b|\bsigned\b/i.test(prompt)
    && !/\b(?:above|below|change in)\b|-\d/i.test(asked);
};
