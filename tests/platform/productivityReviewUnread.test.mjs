/*
 * GRADING → TO REVIEW: "NO RECENT SESSION MEETS THE THRESHOLD" IS SAID ONLY OF SESSIONS THAT WERE READ.
 *
 * When the read failed, the screen said so and offered "Try again", and the
 * Productivity Review below still said no session met the threshold.
 */
import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { RERENDERING_SHIM, findElement, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';

let loader;
let mount;
let ToReview;
let Dashboard;
before(async () => {
  loader = await startRerenderingLoader();
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
  ToReview = (await loader.ssrLoadModule('/src/components/teacher/next/ToReview.jsx')).default;
  Dashboard = (await loader.ssrLoadModule('/src/components/teacher/StudentSupportDashboard.jsx')).default;
});
after(async () => { await loader?.close(); });

const words = (node) => {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (Array.isArray(node)) return node.map(words).join('');
  if (typeof node === 'object') return words(node.props?.children);
  return String(node);
};
const NONE_MEET = /No recent session meets the productivity-review threshold\./;
const NOT_READ = /Not checked: recent sessions could not be read\./;

test('To review, its sessions unread: the review says it was not checked', () => {
  const classRecord = { classId: 'c3', name: 'Algebra II', period: 'Period 3', status: 'active' };
  // With no teacher e-mail the listener would never answer, which the screen counts as a failed read.
  const view = mount(ToReview, { homeProps: { teacherEmail: '', activeClassId: 'c3', classes: [classRecord], nowValue: Date.parse('2026-12-02T17:00:00Z') } });
  const fold = findElement(view.output, (node) => node.type === 'details' && /Productivity review and notes/.test(words(node)));
  fold.props.onToggle({ currentTarget: { open: true } });
  assert.match(words(view.output), /Recent sessions could not be read/);
  const review = findElement(view.output, (node) => node.type === Dashboard);
  const said = words(mount(Dashboard, review.props).output);
  assert.match(said, NOT_READ);
  assert.doesNotMatch(said, NONE_MEET);
});

test('sessions that were read, with none to look at, still say so', () => {
  const said = words(mount(Dashboard, { students: [], classId: 'c3', sessionSummaries: [], nowValue: 0 }).output);
  assert.match(said, NONE_MEET);
  assert.doesNotMatch(said, NOT_READ);
});
