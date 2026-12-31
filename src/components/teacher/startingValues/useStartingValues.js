import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { currentClasses, openTeachingSettings } from '../../../platform/teacher/teachingSettings/teachingSettingsClient.js';

/**
 * A teacher's starting values, read when the part that needs them opens and
 * again after a change. `settings` is null until they are in; `status` is
 * 'loading', 'ready' or 'error'.
 */
export default function useStartingValues(classes) {
  const [state, setState] = useState({ status: 'loading', settings: null });
  const asked = useRef(0);
  const list = useRef(classes);
  list.current = classes;
  const classKey = useMemo(() => currentClasses(classes).map((entry) => entry.classId).join('|'), [classes]);
  const reload = useCallback(async () => {
    asked.current += 1;
    const mine = asked.current;
    setState((current) => ({ ...current, status: 'loading' }));
    try {
      const settings = await openTeachingSettings(list.current);
      if (mine === asked.current) setState({ status: 'ready', settings });
    } catch (error) {
      console.warn('Starting values could not be read:', error);
      if (mine === asked.current) setState({ status: 'error', settings: null });
    }
  }, []);
  useEffect(() => { reload(); return () => { asked.current += 1; }; }, [reload, classKey]);
  return { ...state, reload };
}
