/*
 * ASKING FOR THE ANSWERS A TEACHER'S COPY PRINTS: one worker, one request.
 *
 * Worked out in Pre-Flight's worker, not on the page: loaded by the page, the
 * reviews and graders they come from changed how those shared files are split,
 * and so what a student's Home loads first. About 1 MB gzip, fetched the first
 * time a teacher asks for a copy with answers (or opens the question editor).
 *
 * Where it cannot load, fails, or takes over two minutes, the request fails
 * and the teacher is told: a key is never printed without its answers, and the
 * dialog never waits for ever.
 */
const LONGEST_WAIT = 120000;

// Vite bundles the worker on its own when it is written exactly so.
const startAnswerKeyWorker = () => new Worker(new URL('../preflight/editorPreflightWorker.js', import.meta.url), { type: 'module', name: 'Answer key' });

/** The answer lines of each question, in the order asked. */
export const requestAnswerKeyLines = (questions, { startWorker = startAnswerKeyWorker, longestWait = LONGEST_WAIT } = {}) => new Promise((resolve, reject) => {
  const worker = startWorker();
  let timer = null;
  const end = (settle, value) => { clearTimeout(timer); worker.terminate(); settle(value); };
  const failed = () => end(reject, new Error('The answers could not be worked out, so no PDF was made. Check your connection and try again.'));
  timer = setTimeout(failed, longestWait);
  worker.addEventListener('message', (event) => (event.data?.lines?.length === questions.length ? end(resolve, event.data.lines) : failed()));
  worker.addEventListener('error', failed);
  worker.addEventListener('messageerror', failed);
  worker.postMessage({ answerKeyFor: questions });
});
