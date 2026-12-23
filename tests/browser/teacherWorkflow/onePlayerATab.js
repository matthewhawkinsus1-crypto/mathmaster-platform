/*
 * TWO PLAYERS IN ONE BROWSER, for the new student view preview only (previewFunctions.js).
 *
 * The app keeps a Live Challenge round's answer and result in the browser under the room and the round, with no student
 * in the name. The preview's two students play in two tabs of ONE browser, so the second was shown the first one's
 * result and could not answer. Here each student's tab keeps its own: the name is stored with the student in front, and
 * read back without it. This is the preview's own arrangement. It changes nothing in the app, where the name still has
 * no student in it (docs/preview/polish-notes.md).
 */
const LIVE_CHALLENGE = /^(mm-)?live-challenge-/;

/** `kind` is the Storage class, `storage` the one all the tabs share, `me` the signed-in student's id now (or null). */
export const keepEachPlayersOwn = (kind, storage, me) => {
  const { getItem, setItem, removeItem, key } = kind.prototype;
  const front = () => `player-${me()}:`;
  const own = (store, name) => (store === storage && me() && LIVE_CHALLENGE.test(name) ? front() + name : name);
  kind.prototype.getItem = function get(name) { return getItem.call(this, own(this, name)); };
  kind.prototype.setItem = function set(name, value) { setItem.call(this, own(this, name), value); };
  kind.prototype.removeItem = function remove(name) { removeItem.call(this, own(this, name)); };
  kind.prototype.key = function nth(index) {
    const name = key.call(this, index);
    return this === storage && me() && name?.startsWith(front()) ? name.slice(front().length) : name;
  };
};
