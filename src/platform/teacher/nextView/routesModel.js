/*
 * TEAMS → Routes & make-ups, one line a lesson (plan 2026-12-07, section 12):
 * what a line says before it is opened, and which lines a filter keeps. The
 * lines are buildTeamsRouting's own (teamsRoutingModel.js), in its order:
 * nothing here decides a route, a match or a grade.
 */
const isLesson = (line) => line.kind === 'lesson';

export const ROUTE_FILTERS = Object.freeze([
  Object.freeze({ id: 'all', label: 'Everything', keeps: () => true }),
  Object.freeze({ id: 'unmatched', label: 'Unmatched lessons', keeps: (line) => isLesson(line) && line.unmatched }),
  Object.freeze({ id: 'notSent', label: 'Not sent', keeps: (line) => isLesson(line) && line.route === 'none' }),
  Object.freeze({ id: 'zero', label: '#Count 0 or extra credit', keeps: (line) => isLesson(line) && ['zero', 'extra'].includes(line.route) }),
  Object.freeze({ id: 'test', label: 'Test category', keeps: (line) => line.category === 'Test' }),
  Object.freeze({ id: 'makeups', label: 'With a make-up', keeps: (line) => Boolean(line.makeup?.current) }),
  Object.freeze({ id: 'teams', label: 'My own TEAMS assignments', keeps: (line) => !isLesson(line) }),
]);

export const filterRoutes = (lines = [], { only = 'all', search = '' } = {}) => {
  const { keeps } = ROUTE_FILTERS.find((entry) => entry.id === only) || ROUTE_FILTERS[0];
  const words = String(search).trim().toLowerCase().split(/\s+/).filter(Boolean);
  // A lesson is found by its own name or by the TEAMS assignment it goes to.
  const says = (line) => [line.name, ...(line.sections || []).map((entry) => entry.columnName)].join(' ').toLowerCase();
  return lines.filter((line) => keeps(line) && words.every((word) => says(line).includes(word)));
};

const ROUTE_WORDS = Object.freeze({ '': 'Counted', zero: '#Count 0', extra: 'Extra credit', none: 'Not sent' });

/** The closed line's facts, in reading order: { text, tone } each. */
export const routeFacts = (line) => {
  const makeup = line.makeup?.current ? { text: 'Make-up' } : null;
  if (!isLesson(line)) return [{ text: 'Your own' }, line.category && { text: line.category }, makeup].filter(Boolean);
  return [
    // A route the list does not know is said as it is stored, never as Counted.
    { text: Object.hasOwn(ROUTE_WORDS, line.route) ? ROUTE_WORDS[line.route] : line.route, tone: line.route === '' ? null : 'warning' },
    line.route !== 'none' && { text: line.category },
    line.unmatched && { text: 'Unmatched', tone: 'warning' },
    makeup,
  ].filter(Boolean);
};
