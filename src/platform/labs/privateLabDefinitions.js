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
 * The private definitions of a publish, by the lab id the reviewed questions carry.
 *
 *   evaluations  the fresh compile's, by lab id (null when the review was opened
 *                from a stored assignment);
 *   stored       the source's own definitions, by lab id (from readStoredDefinitions).
 *
 * A lab with neither is published as it was before this fix (the public half,
 * no target): a stored lab published before the fix has no target to carry,
 * and grades as it always has until it is authored again. A fresh compile that
 * no longer knows a lab (its id changed after the compile) is refused rather
 * than published without its target.
 */
export const privateLabDefinitionsForPublish = ({ assignmentV5, evaluations = null, stored = {} }) => {
  const byId = new Map();
  modelingLabsOf(assignmentV5).forEach((activity) => {
    const publicHalf = normalizeLabDefinition(activity.labDefinition);
    let evaluation;
    if (evaluations) {
      if (!Object.prototype.hasOwnProperty.call(evaluations, activity.labId)) {
        throw new Error(`Modeling lab ${activity.labId} could not be matched to its private assignment definition.`);
      }
      evaluation = evaluations[activity.labId];
    } else if (stored[activity.labId]?.evaluation) {
      evaluation = stored[activity.labId].evaluation;
    } else {
      evaluation = normalizeLabDefinition(activity.labDefinition, { includeEvaluation: true }).evaluation;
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
