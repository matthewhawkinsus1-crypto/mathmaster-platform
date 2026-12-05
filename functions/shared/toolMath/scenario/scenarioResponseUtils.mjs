/*
 * Text matching for the scenario question types (graphComparison,
 * relationshipModel, contextInterpretation).
 *
 * Moved verbatim from src/scenarioResponseUtils.js so the browser and the
 * server grade with the same normalization (server-authoritative grading
 * parity). src/scenarioResponseUtils.js re-exports this file.
 *
 * Pure: no imports.
 */
export const normalizeResponseText = (value) =>
  String(value ?? '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9+\-./ ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/*
 * What two typed answers are compared by. normalizeResponseText drops every
 * symbol, so an answer made only of symbols ("$", "%", "?") normalizes to ""
 * and every such answer looked the same: with "$" accepted as a unit, "?",
 * "€" or "!!!" was marked right too. Text that keeps no letters or digits is
 * compared as typed instead (case and spacing aside), so "$" still matches
 * "$" and nothing else. An empty answer stays empty.
 */
export const responseTextKey = (value) => {
  const normalized = normalizeResponseText(value);
  if (normalized) return normalized;
  const typed = String(value ?? '').toLowerCase().replace(/\s+/g, '');
  return typed ? `symbols:${typed}` : '';
};

export const matchesAcceptedText = (value, accepted = []) => {
  const key = responseTextKey(value);
  return (Array.isArray(accepted) ? accepted : [accepted]).some(
    (candidate) => responseTextKey(candidate) === key,
  );
};

/**
 * Each required concept may be a string or an array of acceptable alternatives.
 * All concept groups must be represented somewhere in the response.
 */
export const matchesConceptGroups = (value, conceptGroups = []) => {
  const normalized = normalizeResponseText(value);
  const groups = Array.isArray(conceptGroups) ? conceptGroups : [];
  if (!groups.length) return normalized.length > 0;
  return groups.every((group) => {
    const alternatives = Array.isArray(group)
      ? group
      : group && typeof group === 'object' && Array.isArray(group.anyOf)
        ? group.anyOf
        : [group];
    return alternatives.some((candidate) => {
      const concept = normalizeResponseText(candidate);
      return concept && normalized.includes(concept);
    });
  });
};

export const stableStringify = (value) => {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  return `{${Object.keys(value)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`)
    .join(',')}}`;
};
