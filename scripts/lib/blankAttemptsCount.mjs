/*
 * HOW MANY STORED ATTEMPTS ARE AN EMPTY RESPONSE MARKED WRONG. COUNTS ONLY.
 * (scripts/count-blank-attempts.mjs; docs/handoffs/lanes/blank-submit.md)
 *
 * Until BLANK-SUBMIT-SPENDS-NO-TRY a student could press Submit with nothing
 * entered; it was marked and a try was spent. This counts the ones still
 * stored, by district and by kind of activity, with the very rule the server
 * now refuses them by (blankWork.mjs and each tool's declaration).
 *
 * WHAT IS STORED, and so what can be counted (every number is a floor):
 *   assignments    grades/{student}/responseInspectionEvidence: the response
 *                  of the LAST counted attempt of each question. An empty
 *                  first try followed by a real answer is not kept.
 *   My Math Path   pathSubmissions.recapJson, only on the attempt that closed
 *                  a question, and only typed answers: tool work is not kept.
 *   Live Challenge and Corrections keep no response that shows it.
 *   A secure Test  left a blank item unanswered and spent no try.
 *
 * It reads and returns numbers. No name, id, class or answer is in the result.
 */
import { TOOL_GRADING_DECLARATIONS } from '../../functions/shared/serverGrading/gradingManifest.mjs';
import { toolWorkIsBlank } from '../../functions/shared/serverGrading/blankRules.mjs';
import { isToolResponse, readToolWork } from '../../functions/shared/serverGrading/toolResponseContract.mjs';
import { serverResponseIsBlank } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { isActivityRole } from '../../functions/shared/activityPolicies.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtScope.mjs';
import { getStoredAssignmentQuestions } from '../../src/platform/contract/storedAssignmentV5.js';

export const DEFAULT_PAGE_SIZE = 300;
export const NO_DISTRICT = '(no district on the record)';
export const PATH_ACTIVITY = 'my math path (typed answers)';
export const UNKNOWN_ACTIVITY = '(assignment no longer readable)';
const EVIDENCE_FIELDS = Object.freeze([DISTRICT_FIELD, 'assignmentId', 'questionIndex', 'evidence.submittedResponse', 'evidence.automaticResult', 'evidence.automaticScore']);
const PATH_FIELDS = Object.freeze([DISTRICT_FIELD, 'recapJson']);
const ASSIGNMENT_FIELDS = Object.freeze(['schemaVersion', 'sections']);

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

async function* paged(query, pageSize) {
  let last = null;
  for (;;) {
    let page = query.limit(pageSize);
    if (last) page = page.startAfter(last);
    // eslint-disable-next-line no-await-in-loop
    const { docs } = await page.get();
    yield docs;
    if (docs.length < pageSize) return;
    last = docs.at(-1);
  }
}

/** Is this stored response one the server would now refuse as empty? */
export const storedResponseIsBlank = ({ question = null, response, grading = null } = {}) => {
  if (isToolResponse(response)) {
    const declaration = TOOL_GRADING_DECLARATIONS[response.toolId];
    const read = readToolWork(response);
    if (!declaration || !read.ok || grading?.isCorrect === true) return false;
    // The question tells where a tool opened (a match graph's start). One that
    // has been replaced since is not used: the tool's own defaults are.
    const same = question?.type === response.toolId ? question : { type: response.toolId, ...(response.mode ? { mode: response.mode } : {}) };
    return toolWorkIsBlank(response.toolId, declaration, same, read.work);
  }
  return isObject(response) && isObject(question) && serverResponseIsBlank({ question, response, grading });
};

/** Step Algebra's rewrite with no step taken: 3 of its 4 parts read true of the printed line, so it earned 75%. */
export const isUntouchedRewrite = (response) => {
  if (!isToolResponse(response) || response.toolId !== 'stepAlgebra2') return false;
  const read = readToolWork(response);
  return read.ok && response.mode === 'rewriteLinearForm' && Array.isArray(read.work.steps) && read.work.steps.length === 0;
};

const newRow = () => ({ attemptsRead: 0, emptyMarkedWrong: 0, emptyWithCredit: 0, untouchedRewriteWithCredit: 0 });

/** `db` is a Firestore; only collection, collectionGroup, orderBy, select, limit, startAfter, get, doc and getAll are used. */
export const countBlankAttempts = async ({ db, pageSize = DEFAULT_PAGE_SIZE, documentIdField = '__name__' } = {}) => {
  const districts = {};
  const totals = newRow();
  let unreadable = 0;
  const tally = (district, activity, found) => {
    const byActivity = (districts[district || NO_DISTRICT] ??= {});
    const row = (byActivity[activity] ??= newRow());
    for (const target of [row, totals]) {
      target.attemptsRead += 1;
      for (const [name, yes] of Object.entries(found)) if (yes) target[name] += 1;
    }
  };

  const questionsOf = new Map();
  const loadAssignments = async (ids) => {
    const missing = [...new Set(ids)].filter((id) => id && !questionsOf.has(id));
    if (!missing.length) return;
    const snapshots = await db.getAll(...missing.map((id) => db.collection('assignments').doc(id)), { fieldMask: [...ASSIGNMENT_FIELDS] });
    snapshots.forEach((snapshot, index) => {
      let questions = [];
      try { questions = snapshot.exists ? getStoredAssignmentQuestions(snapshot.data()) : []; } catch { questions = []; }
      questionsOf.set(missing[index], questions);
    });
  };

  // No orderBy: an unfiltered collection-group query already runs in document
  // order and needs no index.
  for await (const docs of paged(db.collectionGroup('responseInspectionEvidence').select(...EVIDENCE_FIELDS), pageSize)) {
    const rows = docs.map((doc) => doc.data() || {});
    // eslint-disable-next-line no-await-in-loop
    await loadAssignments(rows.map((row) => String(row.assignmentId || '')));
    for (const row of rows) {
      const { submittedResponse: response, automaticResult: grading, automaticScore } = row.evidence || {};
      if (!isObject(response)) { unreadable += 1; continue; }
      const question = questionsOf.get(String(row.assignmentId || ''))?.[Number(row.questionIndex)] || null;
      const role = String(question?.activityRole || '').toLowerCase();
      const blank = storedResponseIsBlank({ question, response, grading });
      const credit = Number(automaticScore ?? 0) > 0;
      // An empty typed answer was refused by the grader by name, and the try
      // the device claimed was counted all the same.
      const marked = grading?.graded !== false || grading?.reason === 'blank-response';
      tally(row[DISTRICT_FIELD], isActivityRole(role) ? role : UNKNOWN_ACTIVITY, {
        emptyMarkedWrong: blank && marked && grading?.isCorrect === false && !credit,
        emptyWithCredit: blank && credit,
        untouchedRewriteWithCredit: credit && grading?.isCorrect !== true && isUntouchedRewrite(response),
      });
    }
  }
  for await (const docs of paged(db.collection('pathSubmissions').orderBy(documentIdField).select(...PATH_FIELDS), pageSize)) {
    for (const doc of docs) {
      const row = doc.data() || {};
      if (!row.recapJson) continue;
      let recap = null;
      try { recap = JSON.parse(row.recapJson); } catch { /* counted below */ }
      if (!isObject(recap?.response)) { unreadable += 1; continue; }
      if (recap.response.kind === 'tool') continue;
      tally(row[DISTRICT_FIELD], PATH_ACTIVITY, { emptyMarkedWrong: recap.response.kind === 'none' && recap.grading?.isCorrect === false });
    }
  }
  return { districts, totals, unreadable };
};

const COLUMNS = Object.freeze([['attemptsRead', 'read'], ['emptyMarkedWrong', 'empty, marked wrong'], ['emptyWithCredit', 'empty, given credit'], ['untouchedRewriteWithCredit', 'untouched rewrite with credit']]);

/** The lines the terminal shows: a district's id, a kind of activity, and numbers. */
export const countLines = ({ districts, totals, unreadable }) => {
  const cells = (row) => COLUMNS.map(([key, label]) => `${label} ${row[key]}`).join(' · ');
  return [
    ...Object.keys(districts).sort().flatMap((district) => [
      `District ${district}`,
      ...Object.keys(districts[district]).sort().map((activity) => `  ${activity}: ${cells(districts[district][activity])}`),
    ]),
    `All districts: ${cells(totals)}`,
    `Records with no readable response: ${unreadable}`,
  ];
};
