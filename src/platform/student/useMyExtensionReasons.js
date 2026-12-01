import { useEffect, useMemo, useState } from 'react';

const clean = (value) => String(value ?? '').trim();

/**
 * Which extensions the student holds, as one string: it changes when one is
 * granted or moved, and is empty for the many students who have none, who
 * never make the call.
 */
export const extensionSignature = (byAssignmentId = {}) => Object.entries(byAssignmentId || {})
  .filter(([, control]) => control?.extension || control?.lateDueAt)
  .map(([assignmentId, control]) => `${assignmentId}@${control.extension?.grantedAt ?? ''}@${control.lateDueAt ?? ''}`)
  .sort()
  .join('|');

const NONE = Object.freeze({});

/**
 * Why each of the signed-in student's deadlines moved: { [assignmentId]:
 * { why, when, text } } (functions/shared/extensionReasons.mjs). Loaded only
 * when they hold an extension, and again when one changes. Until it answers,
 * or if it cannot, the screens show the date as they always have: the reason
 * adds to the deadline and never decides it.
 */
export default function useMyExtensionReasons({ studentId, controls, assignments }) {
  const owner = clean(studentId);
  const signature = owner ? extensionSignature(controls?.byAssignmentId) : '';
  const [loaded, setLoaded] = useState(null);

  useEffect(() => {
    if (!owner || !signature) return undefined;
    let active = true;
    import('./extensionReasonsStore.js')
      .then(async ({ loadMyExtensionReasons, wordsFor }) => ({ reasons: await loadMyExtensionReasons(), wordsFor }))
      .then(({ reasons, wordsFor }) => { if (active) setLoaded({ owner, reasons, wordsFor }); })
      .catch((error) => console.warn('The reasons for your extensions could not be loaded.', error?.code || error?.message || error));
    return () => { active = false; };
  }, [owner, signature]);

  // Filtered by owner on every render: the next student on a shared Chromebook
  // is never shown the last one's absences.
  return useMemo(() => {
    if (!loaded || loaded.owner !== owner || !signature) return NONE;
    return loaded.wordsFor({ studentId: owner, reasons: loaded.reasons, assignments, byAssignmentId: controls?.byAssignmentId });
  }, [loaded, owner, signature, assignments, controls]);
}
