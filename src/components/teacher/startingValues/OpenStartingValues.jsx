import { Suspense, lazy, useState } from 'react';
import './startingValues.css';

const StartingValuesPage = lazy(() => import('./StartingValuesPage.jsx'));

/** The button that opens "How new lessons start". The page's code comes when it is pressed. */
export default function OpenStartingValues({ classes, classId = null, assignments = [], onChanged = null, children = 'Change how new lessons start' }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="tw-btn nls-open" onClick={() => setOpen(true)} aria-haspopup="dialog">{children}</button>
      {open && (
        <Suspense fallback={<span role="status">Opening…</span>}>
          <StartingValuesPage classes={classes} initialClassId={classId} assignments={assignments} onChanged={onChanged} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
