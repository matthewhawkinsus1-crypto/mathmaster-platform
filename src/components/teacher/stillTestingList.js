/**
 * Who a Test's answers still wait for, as the release confirm says it: each
 * student by name, then those with another teacher now as a number, since they
 * are not this teacher's to name. `held` is the server's answersRelease entry.
 */
export const stillTestingList = (held, labelOf) => {
  const ids = Array.isArray(held?.stillTestingIds) ? held.stillTestingIds : [];
  const moved = Number(held?.stillTestingMoved) || 0;
  const words = ids.map(labelOf);
  if (moved) words.push(moved === 1 ? '1 student who has another teacher now' : `${moved} students who have another teacher now`);
  return { count: ids.length + moved, words: words.join(', '), moved };
};
