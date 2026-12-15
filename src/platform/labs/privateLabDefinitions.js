/*
 * A MODELING LAB'S PRIVATE DEFINITION: KEPT ON THE SERVER, CARRIED TO EVERY COPY.
 *
 * docs/plans/2026-12-13-modeling-lab-evaluation-lost.md, option (a), the
 * owner's decision 74. A lab is graded against the teacher's target (its
 * `evaluation`), which a student must never read. The compiled package, the
 * assignment and anything handed to an AI carry only the public half
 * (normalizeLabDefinition without includeEvaluation). The private half lives
 * only in modelingLabDefinitions/<labId>, which no student reads, and in the
 * teacher's page while a fresh compile is being reviewed.
 *
 * Every publish and every copy writes the new assignment's lab definitions in
 * the same batch as the assignment, from one of two sources:
 *   - a fresh compile: the evaluations the compile handed back, by lab id;
 *   - a stored assignment (a library item, an added class, Duplicate): the
 *     source's own modelingLabDefinitions/<labId>, read by the teacher.
 * Rebuilding it from the public question, as publish did, is the loss itself.
 */
import { normalizeLabDefinition } from './labDefinitionSchema.js';

/** normalizeLabDefinition keeps a requested lab id only within this length and alphabet. */
export const LAB_ID_MAX_LENGTH = 120;
const LAB_ID_PATTERN = /^[A-Za-z0-9_-]{1,120}$/;

// FNV-1a, twice with different offsets: a short, stable tag for an id that would be too long.
const fnv = (text, offset) => {
  let hash = offset;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(36);
};
const shortHash = (text) => `${fnv(text, 0x811c9dc5)}${fnv(text, 0x050c5d1f)}`;

/**
 * The lab id of a copy: `<source>-<suffix>`, kept within 120 characters and
 * normalizeLabDefinition's alphabet, so the question and its lab never stop
 * matching. Past 120 the end is replaced by a short hash of the whole id
 * (normalizeLabDefinition would otherwise make up a new id for the question).
 */
export const labIdForCopy = (sourceLabId, suffix) => {
  const full = `${String(sourceLabId || 'lab')}-${String(suffix || '')}`.replace(/[^A-Za-z0-9_-]/g, '_');
  if (full.length <= LAB_ID_MAX_LENGTH) return full;
  const tag = shortHash(full);
  return `${full.slice(0, LAB_ID_MAX_LENGTH - tag.length - 1)}-${tag}`;
};

/** The private evaluation of an authored lab, keyed by the lab id its public half compiles to. */
export const authoredLabEvaluation = (authoredLab) => {
  const { labId, evaluation } = normalizeLabDefinition(authoredLab, { includeEvaluation: true });
  return { labId, evaluation };
};

// ---- The words a teacher reads when a lab is refused (decision 74). ----
// OWNER-WORDING (decision 74): each sentence below is the owner's to approve; change none without it.
/** OWNER-WORDING (decision 74, the lead's exact text): a fresh review's lab no longer matches its import. */
export const LAB_CHANGED_AFTER_IMPORT = 'This lab was changed after it was imported, so MathMaster cannot keep its answer private. Nothing was created. Import the lesson\'s JSON again with the change made there.';
/** OWNER-WORDING (decision 74, proposed): a lab whose answer is held nowhere, so it could not be graded. */
export const labAnswerNotFound = (title) => `MathMaster cannot find the answer to the lab "${title}", so it could not be graded. Nothing was created. Import the lesson's JSON again.`;
/** OWNER-WORDING (decision 74, proposed): two labs MathMaster would store as one, with different answers. */
export const labsShareAnId = (first, second) => `${first} and ${second} are labs MathMaster cannot tell apart, but their answers are different. Give each lab its own "labId" in the lesson's JSON, then import it again. Nothing was created.`;

/**
 * OWNER-WORDING (decision 74, proposed): the Honors version is prepared from
 * the review as it is, so an answer typed onto a lab in the review is on it too.
 */
export const LAB_ANSWER_IN_HONORS_VERSION = 'The Honors version of this assignment would show students a lab\'s answer that was added in Assignment Review. Nothing was created. Take the answer out of the lab, or import the lesson\'s JSON again with the answer written there.';

/** OWNER-WORDING (decision 74, proposed): an edit of a saved assignment that would put a lab's answer on it. */
export const LAB_ANSWER_NOT_EDITABLE = 'A lab\'s answer cannot be changed here, because students would see it. Nothing was saved. Take the answer out of the lab, or import the lesson\'s JSON again with the change made there.';

/** Whether an authored lab object carries any of its private half (normalizeLabDefinition reads these). */
export const labCarriesPrivateHalf = (lab) => Boolean(lab && typeof lab === 'object' && !Array.isArray(lab) && (
  lab.evaluation !== undefined
  || lab.modelEquations?.objectiveExpression !== undefined
  || lab.rubric?.targetCriteria !== undefined
));

const LAB_KEYS = ['labDefinition', 'lab', 'modeling'];

/**
 * A lab with only its private half deleted: the three fields
 * labCarriesPrivateHalf looks for (`evaluation`, `modelEquations.objectiveExpression`,
 * `rubric.targetCriteria`), and nothing else. Every other key, its value and
 * its order are as they were (no normalising): what is left is what was there.
 */
export const withoutPrivateLabHalf = (lab) => {
  if (!labCarriesPrivateHalf(lab)) return lab;
  const { evaluation: _evaluation, ...kept } = lab;
  if (kept.modelEquations && typeof kept.modelEquations === 'object' && 'objectiveExpression' in kept.modelEquations) {
    const { objectiveExpression: _objective, ...equations } = kept.modelEquations;
    kept.modelEquations = equations;
  }
  if (kept.rubric && typeof kept.rubric === 'object' && 'targetCriteria' in kept.rubric) {
    const { targetCriteria: _criteria, ...rubric } = kept.rubric;
    kept.rubric = rubric;
  }
  return kept;
};

/**
 * The flat `questions` an assignment with sections may still keep from the
 * older assignment it was (a V5 save writes `sections` and never deletes
 * `questions`), with each lab's private half deleted and nothing else changed,
 * in the same order: or null when that copy carries no private half (or there
 * is no such copy), so nothing is written. The copy is not deleted: today's
 * mastery, late-pass and rigor readers still read it on an assignment with
 * student work. The server grades a lab only from modelingLabDefinitions, never
 * from a question, so the half deleted here is used by nothing.
 */
export const staleFlatQuestionsWithoutPrivateHalves = (storedAssignment) => {
  if (!Array.isArray(storedAssignment?.sections) || !storedAssignment.sections.length) return null;
  if (!Array.isArray(storedAssignment.questions)) return null;
  let changed = false;
  const questions = storedAssignment.questions.map((question) => {
    if (!question || typeof question !== 'object' || Array.isArray(question)) return question;
    const keys = LAB_KEYS.filter((name) => labCarriesPrivateHalf(question[name]));
    if (!keys.length) return question;
    changed = true;
    return Object.fromEntries(Object.entries(question).map(([name, value]) => [name, keys.includes(name) ? withoutPrivateLabHalf(value) : value]));
  });
  return changed ? questions : null;
};

/**
 * A value as text that does not depend on the order of its keys: a lab that
 * Preflight, Firestore or a teacher's editor wrote back with its keys in
 * another order is the same lab. Arrays keep their order, which means something.
 */
const canonicalText = (value) => JSON.stringify(value, (key, item) => (
  item && typeof item === 'object' && !Array.isArray(item)
    ? Object.fromEntries(Object.keys(item).sort().map((name) => [name, item[name]]))
    : item
));
const sameEvaluation = (a, b) => canonicalText(a) === canonicalText(b);

/**
 * Hold `evaluation` for `labId`, named `where` (e.g. "Classwork question 2").
 * Two labs that compile to one id with different answers are refused: the
 * first would be graded against the second's (labsShareAnId).
 */
export const holdLabEvaluation = (held, labId, evaluation, where) => {
  const previous = held.get(labId);
  if (previous && !sameEvaluation(previous.evaluation, evaluation)) throw new Error(labsShareAnId(previous.where, where));
  if (!previous) held.set(labId, { evaluation, where });
  return held;
};

/**
 * The assignment with every lab's private half taken out of its questions (the
 * public half left in place, under the same key), and the halves taken out, by
 * lab id. A question carries a private half only as authored (an import the
 * compile refused, a question pasted into a review): whatever opened the
 * review, nothing private is published on a question.
 */
export const separatePrivateLabHalves = (assignmentV5) => {
  const held = new Map();
  if (!assignmentV5 || !Array.isArray(assignmentV5.sections)) return { assignmentV5, evaluations: {} };
  let questionNumber = 0;
  const sections = assignmentV5.sections.map((section) => {
    if (!Array.isArray(section?.questions)) return section;
    let changed = false;
    const questions = section.questions.map((question) => {
      questionNumber += 1;
      const key = LAB_KEYS.find((name) => labCarriesPrivateHalf(question?.[name]));
      if (!key) return question;
      const { labId, evaluation } = authoredLabEvaluation(question[key]);
      holdLabEvaluation(held, labId, evaluation, `Question ${questionNumber}`);
      changed = true;
      return { ...question, [key]: normalizeLabDefinition(question[key]) };
    });
    return changed ? { ...section, questions } : section;
  });
  return {
    assignmentV5: held.size ? { ...assignmentV5, sections } : assignmentV5,
    evaluations: Object.fromEntries([...held].map(([labId, { evaluation }]) => [labId, evaluation])),
  };
};

/**
 * The questions of `after` whose lab carries a private half that `before` did
 * not carry exactly (as "Question N"): an edit of a saved assignment writes no
 * lab definition, so an answer it adds would be stored only on the question,
 * where students read it. A lab saved that way before decision 74 and left as
 * it is, is not the edit's doing and is not named.
 */
export const privateLabHalvesAdded = (before, after) => {
  const labsOf = (assignmentV5) => (assignmentV5?.sections || []).flatMap((section) => section?.questions || [])
    .map((question) => LAB_KEYS.map((name) => question?.[name]).find(labCarriesPrivateHalf) || null);
  const already = new Set(labsOf(before).filter(Boolean).map(canonicalText));
  return labsOf(after).flatMap((lab, index) => (lab && !already.has(canonicalText(lab)) ? [`Question ${index + 1}`] : []));
};

/** Every modeling lab question of a V5 assignment, with its section. */
export const modelingLabsOf = (assignmentV5) => (assignmentV5?.sections || []).flatMap((section) => (
  (section?.questions || [])
    .filter((question) => question?.type === 'modelingLab' && question?.labDefinition?.labId)
    .map((question) => ({
      labId: question.labDefinition.labId,
      labDefinition: question.labDefinition,
      activityId: section.id || null,
      role: section.role || 'classwork',
    }))
));

/**
 * The private definitions of a publish, by the lab id the reviewed questions
 * carry. `assignmentV5` is the review's, its private halves already taken out
 * (separatePrivateLabHalves); a lab's answer comes from, in order:
 *
 *   carried      the halves taken out of its own questions;
 *   evaluations  the fresh compile's, held with the review (null when the review
 *                was opened from a stored assignment);
 *   stored       the source's own definition documents, by lab id. A document
 *                with no evaluation is a lab published before decision 74: it is
 *                carried as it is, with no target, and grades as it always has.
 *
 * A lab with none of these is refused, never published without its answer:
 * in a review that holds a fresh compile, as changed after its import
 * (LAB_CHANGED_AFTER_IMPORT); otherwise as an answer not found.
 */
export const privateLabDefinitionsForPublish = ({ assignmentV5, carried = {}, evaluations = null, stored = {} }) => {
  const byId = new Map();
  const has = (map, key) => Boolean(map) && Object.prototype.hasOwnProperty.call(map, key);
  modelingLabsOf(assignmentV5).forEach((activity) => {
    const publicHalf = normalizeLabDefinition(activity.labDefinition);
    let evaluation;
    if (has(carried, activity.labId)) evaluation = carried[activity.labId];
    else if (has(evaluations, activity.labId)) evaluation = evaluations[activity.labId];
    else if (has(stored, activity.labId)) {
      evaluation = stored[activity.labId]?.evaluation || normalizeLabDefinition(activity.labDefinition, { includeEvaluation: true }).evaluation;
    } else {
      throw new Error(evaluations ? LAB_CHANGED_AFTER_IMPORT : labAnswerNotFound(publicHalf.title));
    }
    byId.set(activity.labId, { definition: { ...publicHalf, labId: activity.labId, evaluation }, activity });
  });
  return byId;
};

/**
 * Re-point a copy's labs: each modeling lab question gets labIdForCopy(id,
 * suffix), and its private definition is planned for the same batch, for
 * `assignmentId`. Questions without a lab are returned as they are.
 */
export const repointLabs = ({ questions, privateById, suffix, assignmentId }) => {
  const writes = [];
  const repointed = questions.map((question) => {
    if (question?.type !== 'modelingLab' || !question.labDefinition?.labId) return question;
    const source = privateById.get(question.labDefinition.labId);
    if (!source) throw new Error(`Modeling lab ${question.labDefinition.labId} could not be matched to its private assignment definition.`);
    const nextLabId = labIdForCopy(question.labDefinition.labId, suffix);
    if (!LAB_ID_PATTERN.test(nextLabId)) throw new Error(`Modeling lab id ${nextLabId} cannot be stored.`);
    writes.push({
      labId: nextLabId,
      record: {
        ...source.definition,
        labId: nextLabId,
        assignmentId,
        activityId: source.activity.activityId || null,
        activityRole: source.activity.role || 'classwork',
      },
    });
    return { ...question, labDefinition: { ...question.labDefinition, labId: nextLabId } };
  });
  return { questions: repointed, writes };
};
