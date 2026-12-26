// What 'firebase/*' and src/firebase.js resolve to under appModuleLoader.mjs:
// the few SDK functions the app calls WHILE A MODULE LOADS (a callable made
// at the top of a store, a collection named in a constant), as things that do
// nothing. A callable made here refuses when it is called: a test that
// reaches the network through it has stopped testing the app's own code. A test
// that must see WHAT the app would send puts its own stand-in for one callable
// in globalThis.__appModuleCallables, and takes it out after.
const refuses = (name) => async () => { throw new Error(`${name} was called under appModuleLoader: nothing is connected.`); };
const handle = () => ({});

// A test that is about what a screen does with a callable's answer makes that answer up here, by name.
export const callableAnswers = new Map();
export const httpsCallable = (_functions, name) => async (data) => (callableAnswers.has(name)
  ? { data: await callableAnswers.get(name)(data) }
  : (globalThis.__appModuleCallables?.[name] || refuses(`The callable ${name}`))(data));
export const getFunctions = handle;
export const getFirestore = handle;
export const initializeFirestore = handle;
export const persistentLocalCache = handle;
export const persistentMultipleTabManager = handle;
export const getAuth = handle;
export const initializeApp = handle;
export const collection = handle;
export const collectionGroup = handle;
export const doc = handle;
export const query = handle;
export const where = handle;
export const orderBy = handle;
export const limit = handle;
// A listener that never reports: a screen that listens stays at its first answer.
export const onSnapshot = () => () => {};
// A read refuses in words, as a callable does: a screen shows what it shows when a read fails.
export const getDoc = refuses('The read getDoc');
export const serverTimestamp = handle;
export const db = {};
export const app = {};
export const auth = {};
export const functions = {};
export default {};
