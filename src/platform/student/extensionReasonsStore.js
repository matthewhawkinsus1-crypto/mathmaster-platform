// Why the signed-in student's deadlines moved. Its own chunk: only a student
// who has an extension loads it (useMyExtensionReasons).
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../firebase.js';

export { extensionWordsFor as wordsFor } from './extensionWords.js';

/** The caller's own extensions, by assignment. The server reads whose from the sign-in, never from here. */
export const loadMyExtensionReasons = async () => (await httpsCallable(functions, 'loadMyExtensionReasons')({})).data?.reasons || {};
