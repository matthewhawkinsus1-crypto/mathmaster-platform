// The case review says what an automatic support gave, beside its count, in both of its tabs (supportEvidenceReport.js
// EARLIER_PROVIDED_WORDS and PROVIDED_WORDS). Rendered here, as the page renders them.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { buildStudentCaseReview } from '../../src/platform/caseReview/studentCaseReview.js';
import { EARLIER_PROVIDED_WORDS, PROVIDED_WORDS } from '../../src/platform/supportEvidence/supportEvidenceReport.js';
import { caseInputs } from './helpers/caseReviewFixture.mjs';

let vite = null;
before(async () => {
  const { createServer } = await import('vite');
  vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
});
after(async () => { await vite?.close(); });

test('both case review tabs carry the words of an earlier record and of a new one', async () => {
  const inputs = caseInputs();
  const made = (id, assignmentId, details) => ({
    ...inputs.evidence[0], id, assignmentId, supportId: 'high-contrast', eventType: 'provided', classification: 'accommodation', actorType: 'system', actorEmail: null, voidsEventId: null, details,
  });
  const model = buildStudentCaseReview({ ...inputs, evidence: [...inputs.evidence, made('older', 'L1', null), made('newer', 'L2', { algorithmVersion: 2 })] });
  for (const tab of ['CaseSupportTab', 'CaseAttentionTab']) {
    const { default: Tab } = await vite.ssrLoadModule(`/src/components/teacher/caseReview/${tab}.jsx`);
    const html = renderToStaticMarkup(React.createElement(Tab, { model, onOpenAssignment: () => {}, onOpenQuestion: () => {} }));
    assert.ok(html.includes(`In 1 assignment: ${EARLIER_PROVIDED_WORDS['high-contrast']}`), `${tab}: the earlier record`);
    assert.ok(html.includes(`In 1 assignment: ${PROVIDED_WORDS['high-contrast']}`), `${tab}: the new one`);
  }
});
