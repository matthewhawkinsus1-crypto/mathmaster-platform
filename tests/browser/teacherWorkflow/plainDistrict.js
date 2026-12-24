/*
 * `&district=plain`: the same school in a district with none of the optional
 * features: no TEAMS sync or attendance read, no failure notices or family
 * messages, no discipline tracker, no Google Classroom, no AI help. Invented.
 * vite.config.mjs puts the three plainDistrict*.js files in for the modules
 * that say what the current district has; without the parameter each answers
 * as the real one does.
 */
export const PLAIN = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('district') === 'plain';
export const allOff = (switches) => (PLAIN ? Object.freeze(Object.fromEntries(Object.keys(switches).map((id) => [id, false]))) : switches);
