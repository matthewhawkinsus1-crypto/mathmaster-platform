// WHAT A STUDENT'S SCREEN SAYS WHEN SOMETHING IS EMPTY, SLOW, OR COULD NOT BE READ.
//
// A read that failed, or has not answered, is not an empty answer: "0 available" and
// "Nothing here yet" are said only of what was read. The same on the real app:
// newStudentViewScreens.mjs ('unread').
import test from 'node:test';
import assert from 'node:assert/strict';
import { startAppModuleLoader } from './helpers/appModuleLoader.mjs';
import { RERENDERING_SHIM, findElement } from './helpers/rerenderingComponent.mjs';

const text = (node) => (node === null || node === undefined || typeof node === 'boolean' ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node));
const button = (node, label) => findElement(node, (entry) => entry.type === 'button' && text(entry).trim() === label);
const named = (node, name) => findElement(node, (entry) => typeof entry.type === 'function' && entry.type.name === name);
const settle = async () => { for (let i = 0; i < 20; i += 1) await new Promise((resolve) => { setImmediate(resolve); }); };

let loader;
let mount;
const load = (file) => loader.ssrLoadModule(file);
test.before(async () => {
  // The services as the deployed app has them, not the in-memory sandbox: with the Firebase SDK inert, each read fails.
  process.env.VITE_MATHMASTER_EXECUTION_MODE = 'firebaseProduction';
  loader = await startAppModuleLoader({ components: true });
  ({ mount } = await load(RERENDERING_SHIM));
  globalThis.window ||= globalThis;
});
test.after(() => loader.close());
// The clock of the "still loading" line, run by hand.
const withTimers = (t) => { t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] }); return (ms) => t.mock.timers.tick(ms); };

test('My Rewards: a number of passes or points is said only once it was read, and a student in no class is told so', async () => {
  const Rewards = (await load('/src/components/student/rewards/StudentRewardsCenter.jsx')).default;
  const wallet = { practicePasses: { count: 0, grants: [] }, latePasses: { count: 0 }, classPoints: { canBuyPass: false, pointsNeeded: 100 }, badges: [], excusedAssignments: [] };
  const student = { id: 's1', role: 'student', classId: 'c1', firstName: 'Avery' };
  const cards = (props) => {
    const { output } = mount(Rewards, { student, wallet, classRewards: {}, ...props });
    return ['PracticePassCard', 'ClassPointsWallet'].map((name) => { const card = named(output, name); return text(mount(card.type, card.props).output); });
  };
  const points = { account: null, transactions: [], grants: null, unavailable: true, failed: false };
  const [pass, purse] = cards({ classPoints: points });
  assert.match(pass, /—available.*Reading your passes…/);
  assert.doesNotMatch(pass, /0 available|100 more to go/);
  assert.equal(/Reading your points…/.test(purse) && !/Temporarily unavailable/.test(purse), true);
  const [passFailed, purseFailed] = cards({ classPoints: { ...points, failed: true }, inventoryUnavailable: true });
  assert.match(passFailed, /Your passes could not be read right now/);
  assert.match(purseFailed, /Temporarily unavailable/);
  const [passNone, purseNone] = cards({ classPoints: points, student: { ...student, classId: null, classPeriod: 'Unassigned' } });
  assert.match(passNone, /You are not in a class yet/);
  assert.match(purseNone, /You are not in a class yet/);
  const [passRead, purseRead] = cards({ classPoints: { ...points, grants: [], unavailable: false } });
  assert.match(passRead, /0 available.*100 more to go/);
  assert.match(purseRead, /You haven't earned Class Points in this class yet/);
});

test('a student\'s Tests that could not be read are not "Nothing here yet"', async (t) => {
  t.mock.method(console, 'warn', () => {});
  const Dashboard = Object.values(await load('/src/components/assessment/StudentSecureExamDashboard.jsx')).find((entry) => typeof entry === 'function');
  globalThis.sessionStorage ||= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  const view = mount(Dashboard, { studentId: 's1', studentProfile: {} });
  await settle();
  assert.match(text(view.output), /Your tests could not be read\./);
  assert.doesNotMatch(text(view.output), /Nothing here yet/);
  assert.ok(button(view.output, 'Try again'));
});

test('an account still loading after twelve seconds says so, and one that failed is asked for again before signing out', async (t) => {
  const Gate = (await load('/src/app/shell/SessionGate.jsx')).default;
  const tick = withTimers(t);
  const waiting = mount(Gate, { authStatus: 'ready', hydrating: true }).output;
  const view = mount(waiting.type, waiting.props);
  assert.equal(text(view.output), 'Loading your MathMaster workspace…');
  tick(12_000);
  assert.match(text(view.output), /still loading\. Check the Wi-Fi/);
  assert.ok(button(view.output, 'Reload'));
  const failed = mount(Gate, { authStatus: 'ready', hydrationError: Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied', name: 'FirebaseError' }) }).output;
  assert.doesNotMatch(text(failed), /insufficient permissions/);
  assert.ok(button(failed, 'Try again') && button(failed, 'Return to sign in'));
});
