/*
 * THE PREVIEW'S SCHOOL, THE SAME IN EVERY TAB.
 *
 * A Live Challenge is played with a teacher and two students in three tabs of
 * one browser. Saving the whole school from each tab (fakeFirestore.js's
 * localStorage copy) lost changes: two tabs that saved at nearly the same
 * moment each wrote the school without the other's. So the browser's own
 * database (IndexedDB) holds the school as it started and, after it, every
 * change in the order it was saved. A tab adds only the documents it changed,
 * and takes in all changes in that order, so every tab ends with the same
 * school and the last change to a document is the one that stays.
 *
 * A document this tab has changed is not replaced by an older change of
 * another tab's: while a change of its own is still on its way in, that
 * document waits for it.
 */
const NAME = 'mm-preview-school';
const asked = (request) => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
const openDatabase = () => {
  const request = indexedDB.open(NAME, 1);
  request.onupgradeneeded = () => {
    request.result.createObjectStore('start');
    request.result.createObjectStore('changes', { autoIncrement: true });
  };
  return asked(request);
};

/** `apply(docs, { whole })`: put these documents (null: gone) in this tab's school; `whole`, they are all of it. */
export const openSharedSchool = async ({ apply }) => {
  const database = await openDatabase();
  const channel = new BroadcastChannel(NAME);
  const me = crypto.randomUUID();
  let school = null; // the start this tab's school grew from
  let taken = 0; // the last change taken in
  let serial = 0;
  const waiting = new Map(); // path -> this tab's changes to it that are not taken in yet

  const take = async () => {
    const transaction = database.transaction(['start', 'changes']);
    const changes = transaction.objectStore('changes');
    const range = taken ? IDBKeyRange.lowerBound(taken, true) : null;
    const [current, keys, entries] = await Promise.all([
      asked(transaction.objectStore('start').get('id')), asked(changes.getAllKeys(range)), asked(changes.getAll(range)),
    ]);
    if (!current) return;
    if (current !== school) { await load(); return; } // another tab pressed Start fresh
    entries.forEach((entry, index) => {
      taken = keys[index];
      if (entry.school !== school) return;
      const docs = Object.fromEntries(Object.entries(entry.docs).filter(([path]) => {
        const mine = waiting.get(path);
        if (entry.tab === me) mine?.delete(entry.serial);
        if (mine?.size) return false;
        waiting.delete(path);
        return true;
      }));
      // What this tab wrote is on its page already; it is put back only where an older change came in before it.
      apply(docs);
    });
  };
  let last = Promise.resolve();
  const inTurn = (run) => { last = last.then(run, run); return last; };
  const load = async () => {
    const start = database.transaction('start').objectStore('start');
    const [id, docs] = await Promise.all([asked(start.get('id')), asked(start.get('docs'))]);
    if (!docs) return false;
    school = id;
    taken = 0;
    waiting.clear();
    apply(docs, { whole: true });
    await take();
    return true;
  };
  channel.onmessage = () => { inTurn(take); };

  return {
    /** The school as it was left, or false when there is none. */
    load: () => inTurn(load),
    /** A school started fresh, in every open tab. */
    start: (docs) => inTurn(async () => {
      school = crypto.randomUUID();
      taken = 0;
      waiting.clear();
      const transaction = database.transaction(['start', 'changes'], 'readwrite');
      transaction.objectStore('changes').clear();
      transaction.objectStore('start').put(docs, 'docs');
      await asked(transaction.objectStore('start').put(school, 'id'));
      channel.postMessage('started');
    }),
    /** This tab's changes, on their way at once: a page closed right after still saves them. */
    send: (docs) => {
      serial += 1;
      const entry = { school, tab: me, serial, docs };
      Object.keys(docs).forEach((path) => { if (!waiting.has(path)) waiting.set(path, new Set()); waiting.get(path).add(entry.serial); });
      const saved = asked(database.transaction('changes', 'readwrite').objectStore('changes').add(entry));
      saved.then(() => { channel.postMessage('changed'); });
      inTurn(async () => { await saved; await take(); });
    },
    /** Once this resolves, this tab's changes are saved and every change saved before now is here. */
    settle: () => inTurn(take),
  };
};
