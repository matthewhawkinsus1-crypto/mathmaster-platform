// The TEAMS audit grid (TeamsAuditGrid.jsx) and the routing screen
// (TeamsRoutingScreen.jsx), mounted with a stand-in for the TEAMS sync
// callables: a synthetic class of 35 students and 40 TEAMS assignments in two
// sections, with every reason a cell can give. Driven by
// tests/browser/teamsAuditGrid.mjs.
//
//   ?theme=light|dark   <html data-theme>
//   ?screen=grid|routing
//   window.__teamsAudit = { calls }   what the screen asked the server
import { createRoot } from 'react-dom/client';
import { lazy, Suspense } from 'react';
import '../../src/index.css';
import '../../src/components/teacher/teacherWorkspace.css';
import '../../src/components/teacher/gradeExport.css';
import { auditFixture } from './teamsAuditGridFixture.mjs';

const params = new URLSearchParams(window.location.search);
document.documentElement.dataset.theme = params.get('theme') || 'light';
document.body.style.background = 'var(--mm-page-bg)';
document.body.style.color = 'var(--mm-text)';
document.body.style.margin = '0';

const fixture = auditFixture();
const calls = [];
let answer = structuredClone(fixture.answer);
const api = {
  getTeamsSyncMirror: async (input) => { calls.push(['getTeamsSyncMirror', input]); return structuredClone(answer); },
  getTeamsSyncState: async (input) => { calls.push(['getTeamsSyncState', input]); return structuredClone(fixture.state); },
  setTeamsSyncRoute: async (input) => {
    calls.push(['setTeamsSyncRoute', input]);
    const routes = { ...answer.routes };
    if (input.post) routes[input.targetKey] = { post: input.post }; else delete routes[input.targetKey];
    answer = { ...answer, routes };
    return { routes };
  },
  setTeamsSyncMatches: async (input) => {
    calls.push(['setTeamsSyncMatches', input]);
    const matches = Object.fromEntries(input.matches.filter((entry) => entry.columnId).map((entry) => [`${entry.targetKey}@${entry.sectionRef}`, { columnId: entry.columnId }]));
    return { matches, matchesReviewedAt: '2026-12-05T15:00:00Z' };
  },
  setTeamsSyncMakeupRule: async (input) => {
    calls.push(['setTeamsSyncMakeupRule', input]);
    const makeupRules = { ...answer.makeupRules };
    input.columns.forEach(({ sectionRef, columnId }) => {
      const key = `${sectionRef}|${columnId}`;
      if (input.rule) makeupRules[key] = { ...input.rule, options: input.rule.options.map((option) => ({ ...option, title: fixture.assignments.find((entry) => entry.id === option.assignmentId)?.title || '' })) };
      else delete makeupRules[key];
    });
    answer = { ...answer, makeupRules };
    return { makeupRules, makeups: {} };
  },
};
window.__teamsAudit = { calls };

const TeamsAuditGrid = lazy(() => import('../../src/components/teacher/TeamsAuditGrid.jsx'));
const TeamsRoutingScreen = lazy(() => import('../../src/components/teacher/TeamsRoutingScreen.jsx'));
const screen = params.get('screen') || 'grid';
const common = {
  classId: fixture.classId, className: 'Period 1', buildTargets: () => fixture.targets,
  labelFor: fixture.labelFor, studentIdFor: fixture.studentIdFor, api,
};

createRoot(document.getElementById('root')).render(
  <main style={{ padding: 16, maxWidth: 1400, margin: '0 auto', boxSizing: 'border-box' }}>
    <h1 style={{ fontSize: 20, margin: '0 0 8px' }}>Grade Export · Automatic TEAMS sync · Period 1</h1>
    <Suspense fallback={<div role="status">Loading…</div>}>
      {screen === 'routing'
        ? <TeamsRoutingScreen {...common} makeupOptionsFor={() => fixture.assignments} />
        : <TeamsAuditGrid {...common} />}
    </Suspense>
  </main>,
);
