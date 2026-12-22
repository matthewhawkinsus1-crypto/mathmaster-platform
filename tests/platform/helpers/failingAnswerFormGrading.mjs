// What functions/shared/answerFormGrading.mjs resolves to under
// answerFormKeyWrites.test.mjs's second server: a form rule that never loads,
// as when its file cannot be fetched. Each attempt is counted.
globalThis.__answerFormLoadAttempts = (globalThis.__answerFormLoadAttempts || 0) + 1;
throw new Error('The form rule could not be fetched.');
