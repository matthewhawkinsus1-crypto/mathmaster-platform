// Stands in for src/firebaseApp.js in the demo school's build, whose firebase/* are the repository's in-memory fakes. The
// same three things, from made-up settings: a build that keeps the settings as text then holds nothing of the live project.
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFunctions } from 'firebase/functions';
export const app = initializeApp({ apiKey: 'demo-school-only', projectId: 'demo-browser-walk', authDomain: 'demo-browser-walk.invalid', storageBucket: 'demo-browser-walk.invalid', appId: 'demo' });
export const auth = getAuth(app);
export const functions = getFunctions(app);
