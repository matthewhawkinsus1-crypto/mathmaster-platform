/*
 * WHAT A STUDENT TYPED INTO A MY MATH PATH QUESTION, KEPT ON THIS DEVICE.
 *
 * A tool question on the Path always kept its work here (its engine's draft
 * key). An ordinary one, answer boxes and choices, kept it only in the page: a
 * refresh, a closed lid or "Back to My Math Path" emptied the boxes under the
 * line "Your work so far is saved." (chromebook-day review, finding 3).
 *
 * WHOSE IT IS. The key is the question instance's own id: a random id the
 * server makes each time it gives one student one question. Another student on
 * the same Chromebook is given another id, so there is nothing here for them
 * to read. The server is still the only judge: this is what the box shows,
 * never an answer that counts.
 *
 * HOW LONG. Until the question closes. A miss with tries left keeps it, as the
 * box on the screen does. A session never finished leaves its copy behind, and
 * its id is never asked for again, so the first save for each question also
 * drops every other Path question's copy older than the drafts' age limit (45
 * days, questionDraftStorage.js). No other draft is touched.
 */
import { removeQuestionDraft, writeQuestionDraft } from '../../questionDraftStorage.js';
import { readCheckedQuestionDraft } from '../persistence/checkedQuestionDraft.js';
import { draftNormalizer, draftShape } from '../../tools/shared/toolDraftShape.js';

// Each box's entry by its field id (a step's line beside it); anything else is dropped.
const ANSWERS = draftNormalizer(draftShape.map(draftShape.cell()));
const NOTHING_TYPED = Object.freeze({});

export const pathAnswerDraftKey = (questionInstanceId) => (questionInstanceId ? `path-${questionInstanceId}:answers` : null);

const readPathDraft = (key) => readCheckedQuestionDraft(key, NOTHING_TYPED, { normalize: ANSWERS });

export const readPathAnswers = (questionInstanceId) => readPathDraft(pathAnswerDraftKey(questionInstanceId));

const PATH_ANSWERS_KEY = /^path-.+:answers$/;
let sweptFor = null;
const dropOldPathAnswers = (ownKey) => {
  if (sweptFor === ownKey) return;
  sweptFor = ownKey;
  try {
    const { localStorage } = window;
    Array.from({ length: localStorage.length }, (_, index) => localStorage.key(index))
      .filter((key) => key !== ownKey && PATH_ANSWERS_KEY.test(key))
      .forEach(readPathDraft); // a read past the age limit removes the draft
  } catch { /* storage blocked: there is nothing to drop */ }
};

export const savePathAnswers = (questionInstanceId, answers) => {
  const key = pathAnswerDraftKey(questionInstanceId);
  if (key) dropOldPathAnswers(key);
  return writeQuestionDraft(key, answers, { edit: true });
};

export const forgetPathAnswers = (questionInstanceId) => { if (questionInstanceId) removeQuestionDraft(pathAnswerDraftKey(questionInstanceId)); };
