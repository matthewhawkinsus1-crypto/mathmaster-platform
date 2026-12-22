// THE OWNER'S CONDITION ON Q76: BEFORE ANYONE CONFIRMS A COMBINE, THE SCREEN SAYS THE RETIRED ACCOUNT'S GOAL WORDS ARE
// DELETED AND DO NOT COME BACK (the goal-setting build, S1b; the lanes lead's ruling of 2026-12-21 19:45 UTC).
//
// combineStudentAccounts' dry run reports retiredAccount.stays.goalWords only when the retired account has some
// (proven in the emulator: tests/integration/studentAccountMerge/studentGoalsMerge.test.mjs). The dialog draws
// GoalWordsNotice from that same plan, in the same render as the confirm, after the unfinished-answers warning and
// before the confirm: so the confirm cannot be pressed for a plan with goal words unless the sentence was drawn.
// Rendered here with Vite's SSR loader, as gameReportAccessibility.test.mjs does.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

import { executableSource, region } from './helpers/sourceContract.mjs';

let server = null;
let GoalWordsNotice = null;
before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  ({ GoalWordsNotice } = await server.ssrLoadModule('/src/components/admin/CombineAccountsDialog.jsx'));
});
after(async () => { await server?.close(); });

const text = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const draw = (count) => text(renderToStaticMarkup(React.createElement(GoalWordsNotice, { retireLabel: 'Riley Example (5550102)', count })));

test('one goal and several goals: the exact sentence, singular and plural', () => {
  assert.equal(draw(1), 'Riley Example (5550102) has words the student typed on 1 goal. Combining deletes those words, and they do not come back, even if the combine is undone later.');
  assert.equal(draw(3), 'Riley Example (5550102) has words the student typed on 3 goals. Combining deletes those words, and they do not come back, even if the combine is undone later.');
});

test('no goal words (every account today): nothing is drawn', () => {
  for (const count of [0, undefined, null]) assert.equal(draw(count), '', String(count));
});

test('the sentence is drawn from the same plan as the confirm, after the unfinished-answers warning and before the confirm', () => {
  const dialog = executableSource(readFileSync(new URL('../../src/components/admin/CombineAccountsDialog.jsx', import.meta.url), 'utf8'));
  const shown = region(dialog, '  return (\n', null, 'what the dialog renders');
  const notice = shown.indexOf('<GoalWordsNotice retireLabel={retireLabel} count={stays.goalWords} />');
  assert.ok(notice > shown.indexOf('stays.unfinishedAnswers > 0'), 'after the unfinished-answers warning');
  assert.ok(notice > 0 && notice < shown.indexOf('{plan.ok && ('), 'before the confirm, in the same plan section');
  assert.match(dialog, /const stays = plan\?\.retiredAccount\?\.stays \|\| \{\};/, 'stays is the plan\'s, the plan the confirm sends');
});
