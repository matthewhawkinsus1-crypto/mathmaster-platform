// A new lesson's sections, as the creator starts them. A file of its own: a screen that needs only this
// must not bring in the authoring contract that assignmentCreatorPlan.js works with.
export const CREATOR_SECTION_DEFAULTS = Object.freeze({
  warmup: Object.freeze({ enabled: true, count: 3, mode: 'shared', label: 'Warm-Up' }),
  classwork: Object.freeze({ enabled: true, count: 6, mode: 'shared', label: 'Classwork' }),
  practice: Object.freeze({ enabled: true, count: 8, mode: 'personalized', label: 'Practice' }),
  dol: Object.freeze({ enabled: true, count: 2, mode: 'shared', label: 'DOL' }),
  quiz: Object.freeze({ enabled: false, count: 8, mode: 'shared', label: 'Quiz' }),
  test: Object.freeze({ enabled: false, count: 15, mode: 'shared', label: 'Test' }),
});
