// Read only. The My Math Path banks, compiled, drawn, issued and graded as the product does.
import { createRequire } from 'node:module';
import { compiledCourseDocuments, issueAsServed } from '../../scripts/lib/pathBankAnswerSweep.mjs';
import * as generation from '../../functions/shared/pathQuestionGeneration.mjs';
const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
export const BANKS = ['grade6', 'grade7', 'grade8', 'algebra1', 'algebra2', 'act', 'digitalSAT', 'tsia2', 'asvab'];
const docs = new Map();
export const documents = (bank) => { if (!docs.has(bank)) { const r = compiledCourseDocuments(bank); r.errors.forEach((e) => console.error('COMPILE', bank, e.questionId, e.code)); docs.set(bank, r.documents); } return docs.get(bank); };
export const draw = (doc, variant = 0, n = 0) => {
  const row = generation.effectivePathVariants(doc)[variant]; if (!row) return null;
  return generation.hasPathGenerator(row.template) ? generation.generatePathInstanceWithRetries(row.template, `review-${n}`, 4)?.question || null : (n ? null : row.template);
};
export const variants = (doc) => generation.effectivePathVariants(doc).length;
export const grade = async (question, raw) => { const { stored, served, plan } = await issueAsServed(question); return { plan, served, result: stored && await mathPath.gradePathToolResponse(stored.privateGrading, raw) }; };
/** One box: typed text, or an option's label for a choice box. */
export const tryBox = async (question, field, value) => {
  const { stored, served, plan } = await issueAsServed(question); if (!stored) return `not issuable: ${plan?.reason}`;
  let v = value; const f = (question.responseFields || []).find((x) => String(x.id) === field);
  if (String(f?.inputProfile).toLowerCase() === 'choice') { const o = [...(served.responseFields?.find((x) => x.id === field)?.choices || []), ...(served.choices || [])].find((x) => String(x.label ?? x.text).trim() === value); if (!o) return `no option ${value}`; v = o.id; }
  const r = await mathPath.gradePathToolResponse(stored.privateGrading, { responses: { [field]: v } });
  return r.fieldResults?.find((x) => x.id === field)?.isCorrect ? 'right' : 'wrong';
};
