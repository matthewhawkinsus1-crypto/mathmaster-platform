/*
 * STAAR MODE IS A PRESENTATION, NOT A TEST LOCK (owner decision 3,
 * docs/plans/2026-12-04-staar-mode-and-dol5-review.md).
 *
 * A V5 assignment, or one of its sections, may say `presentation: "staar"`.
 * Its questions are then shown on a screen laid out like the STAAR online test
 * (src/components/staar/StaarShell.jsx, its own lazy chunk). Nothing about
 * grading, feedback, hints or tries changes: each section keeps its own rules.
 *
 *   - on the file's top level, every section is shown that way;
 *   - on a section, that section is (and `"default"` on a section opts it out
 *     of a top-level `"staar"`);
 *   - absent everywhere, nothing changes: off by default.
 *
 * Pure, and small on purpose: it is on the student's first load (the workspace
 * decides with it whether a section is shown this way). What an author is told
 * about a wrong value is in staarPresentationRules.js, off that load.
 */

export const STAAR_PRESENTATION = 'staar';
export const DEFAULT_PRESENTATION = 'default';

/** The value as stored: "staar" / "default", or null when absent or unknown. */
export const normalizePresentation = (value) => {
  const clean = String(value ?? '').trim().toLowerCase();
  return clean === STAAR_PRESENTATION || clean === DEFAULT_PRESENTATION ? clean : null;
};

/**
 * How a section is presented: "staar" or "default". The section's own value
 * wins; otherwise the assignment's. A section is found by its id, else by its
 * role (a runtime section is grouped by role).
 */
export const resolveSectionPresentation = (assignment, { sectionId, role } = {}) => {
  const sections = Array.isArray(assignment?.sections) ? assignment.sections : [];
  const section = (sectionId && sections.find((candidate) => candidate?.id === sectionId))
    || (role && sections.find((candidate) => String(candidate?.role).toLowerCase() === String(role).toLowerCase()));
  return normalizePresentation(section?.presentation) || normalizePresentation(assignment?.presentation) || DEFAULT_PRESENTATION;
};

export const isStaarPresentation = (assignment, where) => resolveSectionPresentation(assignment, where) === STAAR_PRESENTATION;

/** The top-level field to store, or nothing: an assignment without one keeps its shape. */
export const presentationPersistenceField = (source) => {
  const value = normalizePresentation(source?.presentation);
  return value ? { presentation: value } : {};
};
