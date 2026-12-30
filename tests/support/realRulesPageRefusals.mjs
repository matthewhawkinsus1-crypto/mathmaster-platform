/*
 * WHAT A REAL-RULES JOURNEY COUNTS AS REFUSED, AND THE ONE THING IT WAITS TO JUDGE.
 *
 * A refusal is a line the app logs with one of the words below. Every line is one, except a lesson draft's save that
 * the server answered "already-exists" AND that was then saved.
 *
 * WHY THAT ONE. A lesson's draft (studentWorkspaceDrafts) is saved in a Firestore transaction, whose first save says
 * "only if there is none yet". When the server already holds the draft, it answers already-exists; Firestore's library
 * logs that, reads the draft, merges the save into it and sends it again by itself (its
 * `isRetryableTransactionError`). Nothing was refused by a rule, and nothing is lost. GitHub's runner met it in two
 * runs on 28 December 2026, for three students, about when a lesson is first saved; the reason the draft was already there is
 * not known, so each one is printed with the record's name and the server's own answer.
 *
 * WHY A JOURNEY WAITS (`settled`). The library sends the draft again after a pause of its own, up to about a second and a
 * half after the 409. A journey that judged inside that pause called a draft refused that was about to be saved. So a
 * journey first waits, up to a limit, while a repeat has no answer yet. Nothing else is waited for.
 *
 * WHAT STILL FAILS. A repeat never saved afterwards; any other code, permission-denied first; any other collection; a
 * commit that writes another record too; and a line whose request cannot be read whole. The journey itself checks that
 * what the student typed is in the stored draft.
 */
const REFUSED = /permission-denied|insufficient permissions|evaluation error|FirebaseError/i;
const DRAFT = /^studentWorkspaceDrafts\/[^/]+$/;

/** The paths a commit's body writes, or null when it cannot be read whole or has a write that is not a plain save. */
export const commitWrites = (body) => {
  try {
    const { writes } = JSON.parse(body);
    const paths = writes.map((write) => /\/documents\/(.+)$/.exec(write.update.name)[1]);
    return paths.length ? paths : null;
  } catch { return null; }
};

/** The draft a logged line says was already there, or null when the line is about anything else. */
export const repeatedDraft = (text) => {
  const line = /RPC 'Commit' \S+ failed with error:\s+(\{.*?\})\s+url:\s+\S+\s+request:\s+(\{.*\})\s*$/s.exec(text);
  if (!line) return null;
  try { if (JSON.parse(line[1]).code !== 'already-exists') return null; } catch { return null; }
  const writes = commitWrites(line[2]);
  return writes?.length === 1 && DRAFT.test(writes[0]) ? writes[0] : null;
};

export const createPageRefusals = () => {
  const lines = [];
  const lastAnswer = new Map();
  const unsaved = (path) => lastAnswer.get(path) !== 200;
  // The answer and the logged line arrive apart: either one says that a second save is on its way.
  const repeatWaits = () => lines.some(({ draft }) => draft && unsaved(draft)) || [...lastAnswer].some(([path, status]) => status === 409 && DRAFT.test(path));
  return {
    /** Wait while a repeated draft has not been saved, `limitMs` at most: judge after this. */
    async settled(limitMs = 10_000, pauseMs = 100) {
      for (const end = Date.now() + limitMs; repeatWaits() && Date.now() < end;) await new Promise((resolve) => { setTimeout(resolve, pauseMs); });
    },
    /** A line the page logged. */
    logged(text) {
      if (REFUSED.test(text)) lines.push({ text: text.replace(/\s+/g, ' ').slice(0, 300), draft: repeatedDraft(text) });
    },
    /** The server's answer to a commit: its body, and the HTTP status. */
    answered(body, status) {
      commitWrites(body)?.forEach((path) => lastAnswer.set(path, status));
    },
    /** What was refused, as of now. */
    get refusals() {
      return lines.filter(({ draft }) => !draft || unsaved(draft)).map(({ text }) => text);
    },
  };
};
