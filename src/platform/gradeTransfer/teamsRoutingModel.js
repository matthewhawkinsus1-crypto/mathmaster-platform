// THE ROUTING SCREEN (phase 2b of docs/plans/2026-12-03-teams-make-up-rules.md,
// owner 2026-12-03: "can easily see how assignments are routed and route the
// make-up assignments"). One line per MathMaster lesson section and per TEAMS
// assignment no lesson goes to, side by side: the lesson's route, the TEAMS
// assignment it goes to in each linked section, and the make-up rule on that
// TEAMS assignment. Unmatched items first.
//
// It decides nothing new. Routes are teamsGradebookMirror.js's, matches are
// teamsSyncMatch.js's (saved whole with setTeamsSyncMatches, as Match lessons
// does), make-ups are teamsGradebookCopyView.js's (setTeamsSyncMakeupRule).
// Pure: no Firestore, no React.

import { teamsMatchTable } from './teamsSyncMatch.js';
import { buildTeamsMakeupRows, makeupMixedRefusal, makeupRuleToSave } from './teamsGradebookCopyView.js';

const text = (value) => String(value ?? '').trim();
const isMakeupRaiseKey = (targetKey) => text(targetKey).includes('__makeup:');

/*
 * WHAT THE ROUTING SCREEN MAY SAVE FOR A MAKE-UP (review of #731). The screen's
 * control edits one option; a stored rule with several options (phase 3) is
 * shown read-only and edited in Grade Export's make-up list. So a save from
 * here is refused unless it keeps a several-option rule's options and how
 * many are needed exactly as stored: it never sends a narrower rule ("all of
 * A, B, C" saved as "A alone"), nor clears one.
 *
 * `{ rule }` (what setTeamsSyncMakeupRule takes; null clears) or `{ refused }`.
 */
export const ROUTING_MAKEUP_SEVERAL = 'This make-up has several options. Change it in "Make-ups for grades below 70", in the TEAMS gradebook copy.';
/*
 * A ROW WHOSE SECTIONS DIFFER (review round 2 of #731): a choice made on it
 * is saved to every section, so it is refused when any section's stored rule
 * has several options (makeupMixedRefusal), unless it is exactly that rule.
 */
export const ROUTING_MAKEUP_MIXED_SEVERAL = 'The sections have different make-ups, and one has several options. Choosing here would replace it in every section. Change it in "Make-ups for grades below 70", in the TEAMS gradebook copy.';
export const routingMakeupToSave = (row = null, choice = null) => {
  if (makeupMixedRefusal(row, choice && choice.assignmentId ? choice : null)) return { refused: ROUTING_MAKEUP_MIXED_SEVERAL };
  const rule = makeupRuleToSave(choice && choice.assignmentId ? choice : null);
  const stored = row?.current && row.current !== 'mixed' ? makeupRuleToSave(row.current) : null;
  if (stored && stored.options.length > 1) {
    const sameOptions = rule && rule.options.length === stored.options.length
      && rule.options.every((option, index) => option.assignmentId === stored.options[index].assignmentId && option.section === stored.options[index].section)
      && rule.need === stored.need;
    if (!sameOptions) return { refused: ROUTING_MAKEUP_SEVERAL };
  }
  return { rule };
};

/** A lesson's route as saved: 'zero', 'none', another the server knows, or '' (counted). */
export const savedRouteOf = (routes, targetKey) => text(routes && typeof routes === 'object' ? routes[targetKey]?.post : '');

/** The Daily or Test the teacher saved for a lesson section, or ''. */
export const savedCategoryOf = (categories, targetKey) => {
  const value = text(categories && typeof categories === 'object' ? categories[targetKey]?.category : '');
  return value === 'Daily' || value === 'Test' ? value : '';
};

/*
 * DAILY OR TEST (owner 2026-12-07). The choices, and what is saved for one:
 * `null` when it is the lesson's default (the category the builder gave it,
 * which is what Grade Export's targets carry), so a lesson set back to its
 * default keeps nothing stored.
 */
export const TEAMS_CATEGORY_CHOICES = Object.freeze([
  Object.freeze({ value: 'Daily', label: 'Daily' }),
  Object.freeze({ value: 'Test', label: 'Test' }),
]);
export const routingCategoryToSave = (line = {}, category = '') => (category && category !== line.defaultCategory ? category : null);

/** What the routing screen says once a category is saved. */
export const categorySavedText = (name, category) => (
  `Saved. ${name} goes to TEAMS as ${category} from the next sync. Your own TEAMS assignments keep the category you gave them.`
);

/**
 * The lines of the routing screen.
 *
 *   targets      the class's sync targets (buildTargets): every lesson section
 *   sections     the class's linked TEAMS sections ([{ sectionRef }])
 *   teamsColumns getTeamsSyncState's teamsColumns ({ [sectionRef]: { columns } })
 *   matches      getTeamsSyncState's matches; columnMap its columnMap
 *   routes       saved routes; pendingRoutes / pendingMatches: choices not answered yet
 *   copies       buildTeamsCopyView's sections (to know the teacher's own TEAMS assignments)
 *   makeupRules, makeups   getTeamsSyncMirror's
 *
 * Each line: { key, kind: 'lesson' | 'teams', name, due, route, category,
 * defaultCategory, sections:
 * [{ sectionRef, synced, columnId, columnName, options }], makeup (a make-up
 * list row from buildTeamsMakeupRows, or null), unmatched }.
 */
export const buildTeamsRouting = ({
  targets = [], sections = [], teamsColumns = {}, matches = {}, columnMap = {}, routes = null,
  pendingRoutes = {}, pendingMatches = {}, copies = [], makeupRules = {}, makeups = {},
  // getTeamsSyncMirror's categories, and choices not answered yet.
  categories = null, pendingCategories = {},
} = {}) => {
  // Saved matches only: nothing is proposed here (Match lessons proposes), so
  // a change saved here never confirms a proposal the teacher did not see.
  const table = teamsMatchTable({ targets, sections, teamsColumns, matches, columnMap, reviewed: true });
  const chosenFor = (row) => (Object.prototype.hasOwnProperty.call(pendingMatches, row.key) ? text(pendingMatches[row.key]) : row.choice);
  const makeupRows = buildTeamsMakeupRows({ copies, makeups, makeupRules });
  const makeupByColumn = new Map();
  makeupRows.forEach((row) => row.columns.forEach(({ sectionRef, columnId }) => makeupByColumn.set(`${sectionRef}|${columnId}`, row)));
  const routeOf = (targetKey) => (Object.prototype.hasOwnProperty.call(pendingRoutes, targetKey) ? text(pendingRoutes[targetKey]) : savedRouteOf(routes, targetKey));
  // Every TEAMS column a lesson writes to or is matched to, per section.
  const claimed = new Map(table.map((section) => [section.sectionRef, new Set(section.rows.map((row) => row.synced || chosenFor(row)).filter(Boolean))]));

  const lessons = (targets || []).map((target, index) => {
    const route = routeOf(target.key);
    const perSection = table.map((section) => {
      const row = section.rows[index];
      const columnId = row.synced || chosenFor(row);
      const column = section.columns.find((entry) => entry.id === columnId) || null;
      const taken = claimed.get(section.sectionRef);
      return {
        sectionRef: section.sectionRef,
        rowKey: row.key,
        synced: Boolean(row.synced),
        columnId: columnId || '',
        columnName: column ? text(column.name) : '',
        read: Boolean(section.readAt) || section.columns.length > 0,
        // What the lesson can be matched to: its own choice, and any TEAMS
        // assignment no other lesson goes to.
        options: row.synced ? [] : section.columns.filter((entry) => entry.id === columnId || !taken.has(entry.id)).map((entry) => ({ id: entry.id, name: text(entry.name), dueDate: text(entry.dueDate) })),
      };
    });
    const makeup = perSection.map((entry) => (entry.columnId ? makeupByColumn.get(`${entry.sectionRef}|${entry.columnId}`) : null)).find(Boolean) || null;
    // Unmatched: sent (not "Not sent"), and in some linked section neither
    // written by the sync nor matched, so the next sync makes a new TEAMS
    // assignment there.
    const unmatched = route !== 'none' && perSection.some((entry) => !entry.columnId);
    return {
      key: target.key, kind: 'lesson', name: text(target.name), due: text(target.dueDate), closed: target.closed === true,
      route, savedRoute: savedRouteOf(routes, target.key), sections: perSection, makeup, unmatched,
      // Daily or Test: a choice not answered yet, the saved one, else the default.
      category: (Object.prototype.hasOwnProperty.call(pendingCategories, target.key) ? text(pendingCategories[target.key]) : '')
        || savedCategoryOf(categories, target.key) || text(target.category) || 'Daily',
      defaultCategory: text(target.category) || 'Daily',
    };
  });

  // TEAMS assignments no lesson goes to: the teacher's own (a district test,
  // a paper quiz). Their only control here is a make-up rule.
  const teamsOnly = [];
  (copies || []).filter((section) => section.read).forEach((section) => {
    const taken = claimed.get(section.sectionRef) || new Set();
    section.columns.forEach((column) => {
      if (taken.has(column.id)) return;
      // A column a lesson writes to names it (buildTeamsCopyView's `lesson`);
      // one a make-up rule raises (a hand-made assignment) names none.
      if (column.source !== 'teams' && column.lesson && !isMakeupRaiseKey(column.lessonKey || '')) return;
      teamsOnly.push({
        key: `teams:${section.sectionRef}|${column.id}`, kind: 'teams', name: column.name, due: column.due || '', category: column.category,
        sectionRef: section.sectionRef, columnId: column.id,
        makeup: makeupByColumn.get(`${section.sectionRef}|${column.id}`) || null,
        unmatched: true,
      });
    });
  });
  // One line per TEAMS name across sections (an inclusion class has two), as the make-up list has.
  const byName = new Map();
  teamsOnly.forEach((line) => {
    const key = line.makeup?.key || line.key;
    if (!byName.has(key)) byName.set(key, { ...line, key: `teams:${key}`, sectionRefs: [line.sectionRef] });
    else byName.get(key).sectionRefs.push(line.sectionRef);
  });
  const byDue = (left, right) => (left.due || '9').localeCompare(right.due || '9') || left.name.localeCompare(right.name);
  const unmatchedLessons = lessons.filter((line) => line.unmatched).sort(byDue);
  const others = lessons.filter((line) => !line.unmatched).sort(byDue);
  const teams = [...byName.values()].sort((left, right) => left.name.localeCompare(right.name));
  return {
    lines: [...unmatchedLessons, ...teams, ...others],
    counts: { lessons: lessons.length, unmatched: unmatchedLessons.length, teamsOnly: teams.length, notSent: lessons.filter((line) => line.route === 'none').length, withMakeup: [...lessons, ...teams].filter((line) => line.makeup?.current && line.makeup.current !== 'mixed').length },
    table,
  };
};

/**
 * What setTeamsSyncMatches is sent when one lesson's TEAMS assignment in one
 * section changes: every lesson section the sync does not write yet, each
 * with its saved match (or the choice still waiting), and this one changed.
 */
export const routingMatchPayload = (table = [], pendingMatches = {}) => table.flatMap((section) => section.rows
  .filter((row) => !row.synced)
  .map((row) => {
    const chosen = Object.prototype.hasOwnProperty.call(pendingMatches, row.key) ? text(pendingMatches[row.key]) : row.choice;
    return { targetKey: row.targetKey, sectionRef: row.sectionRef, columnId: chosen || null };
  }));

/** The words for a lesson's TEAMS side in one section. */
export const routingTeamsWords = (entry, route) => {
  if (route === 'none') return entry.columnName ? `Not sent. "${entry.columnName}" stays in TEAMS as it is.` : 'Not sent: no TEAMS assignment.';
  if (entry.synced) return `The sync writes to "${entry.columnName || 'its TEAMS assignment'}".`;
  if (entry.columnId) return `Matched to your "${entry.columnName}".`;
  return 'No TEAMS assignment yet: the next sync makes one.';
};
