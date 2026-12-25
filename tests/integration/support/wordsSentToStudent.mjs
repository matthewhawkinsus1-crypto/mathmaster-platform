/**
 * The words of a payload sent to a student, for a check that bans some words,
 * with the VALUES of its session ids left out.
 *
 * A session id is random letters. One came out as `9pi-sKiPP-…`, and a check
 * that bans /skipp/i in everything the student is sent failed on it (about one
 * id in 447,000). An id says nothing to a student; every other word, and every
 * key name, the id keys' own names included, is still checked.
 *
 * A session id is the string under any key that ends in "sessionId", at any
 * depth. Each such value is taken out wherever it stands in the text, so an id
 * repeated inside another string (a key for saved work, a path) goes too.
 */
export const sessionIdsIn = (payload) => {
  const ids = new Set();
  JSON.stringify(payload ?? null, (key, value) => {
    if (/sessionid$/i.test(key) && typeof value === 'string' && value) ids.add(value);
    return value;
  });
  return [...ids];
};

export const wordsSentToStudent = (payload) => {
  let text = JSON.stringify(payload ?? null);
  // Longest first, so one id that begins another is not left half behind. JSON's own escaping of an id is what is in the text.
  for (const id of sessionIdsIn(payload).sort((a, b) => b.length - a.length)) text = text.split(JSON.stringify(id).slice(1, -1)).join('');
  return text;
};
