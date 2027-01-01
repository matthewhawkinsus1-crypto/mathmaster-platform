// Stands in for src/firebase.js and src/firebaseApp.js on a test page that
// reads or calls something on the way to what it tests. The same SDK, for a
// project that does not exist, switched off, at a port of this machine where
// nothing listens: every read and call fails, as it does with no network.
// A script asks for it with answerNothing() (guardedBrowser.mjs).
import { initializeApp } from 'firebase/app';
import { initializeAuth } from 'firebase/auth';
import { disableNetwork, initializeFirestore } from 'firebase/firestore';
import { connectFunctionsEmulator, getFunctions } from 'firebase/functions';

export const app = initializeApp({ apiKey: 'none', projectId: 'demo-no-such-project' });
// No popup resolver: on a phone it fetches Google's sign-in script by itself.
export const auth = initializeAuth(app);
export const functions = getFunctions(app);
connectFunctionsEmulator(functions, '127.0.0.1', 9);
export const db = initializeFirestore(app, { host: '127.0.0.1:9', ssl: false });
// Off, a listener is never opened: one that fails makes the SDK ask google.com
// whether the network is up. A transaction asks even when off, so the host too.
await disableNetwork(db);
