/*
 * THE APP SHELL: SIGN-IN FIRST, THE APP WHEN THERE IS SOMEONE TO SHOW IT TO.
 *
 * main.jsx used to import App.jsx statically, so the sign-in screen waited for
 * every screen in MathMaster — the teacher workspace, the tools, the graders —
 * about 1.4 MB compressed. The shell renders the sign-in and "finishing sign
 * in" states itself (SessionGate) and loads App only once an account is
 * signed in. App is prefetched as soon as the sign-in screen has painted, so
 * signing in is not slower; and once loaded, App stays mounted for the rest of
 * the page's life, so everything after the first sign-in (Log Out, the next
 * student on a shared Chromebook, another account signing in over this one)
 * behaves exactly as before — App's own SessionGate takes over.
 *
 * The address the page opened at is untouched until App reads it
 * (app/routes/urlArrival.js), so a deep link still waits through sign-in.
 */
import { Suspense, lazy, useEffect, useState } from 'react';
import { useAuth } from '../../auth/AuthProvider.jsx';
import SessionGate from './SessionGate.jsx';
import { pageTitleFor, useDocumentTitle } from '../../components/common/pageChrome.jsx';
import { useClassroomLaunchPreview } from './useClassroomLaunchPreview.js';

export const loadApp = () => import('../../App.jsx');
const App = lazy(loadApp);
// Before and during a closing (platform/maintenance/maintenanceSwitch.js, off): loads by itself after sign-in, beside the app.
const MaintenanceNotice = globalThis.__SHOW_MAINTENANCE__ ? lazy(() => import('./Closing.jsx')) : null;

const accountPresent = (status) => status === 'ready';

export default function AppShell() {
  const auth = useAuth();
  const [appWanted, setAppWanted] = useState(() => accountPresent(auth.status));
  // Whether the account has been read once (signed out, linking or signed in):
  // from then on the page shows the sign-in screen or the app.
  const [accountRead, setAccountRead] = useState(() => auth.status !== 'loading');
  const launchAssignment = useClassroomLaunchPreview(!appWanted);
  // WCAG 2.4.2 before App exists: the sign-in screen names itself (App's own
  // pageTitleFor call takes over once it is loaded).
  useDocumentTitle(appWanted ? null : pageTitleFor({ signedIn: false }));

  useEffect(() => {
    if (accountPresent(auth.status)) setAppWanted(true);
    if (auth.status !== 'loading') setAccountRead(true);
  }, [auth.status]);

  // The likely next chunk: fetch App while the student is typing their
  // sign-in, so Home does not wait on it afterwards. Not before the account
  // has been read: until then the sign-in screen has not drawn, and App's
  // code arriving and running would hold it up. (With Firestore off this
  // path, the first idle moment can come while Auth is still reading the
  // device's session.) An account already signed in loads App at once
  // (appWanted), and once the account has been read, a sign-in in progress
  // ('loading' again) keeps the prefetch already scheduled.
  useEffect(() => {
    if (appWanted || !accountRead) return undefined;
    const prefetch = () => { loadApp().catch(() => { /* retried by the real load */ }); };
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(prefetch, { timeout: 2000 });
      return () => window.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(prefetch, 300);
    return () => window.clearTimeout(timer);
  }, [appWanted, accountRead]);

  const gate = (
    <SessionGate
      authStatus={auth.status}
      hydrationError={null}
      hydrating={false}
      launchAssignment={launchAssignment}
      onSignOut={() => auth.signOut()}
    />
  );
  if (!appWanted) return gate;
  const loading = <SessionGate authStatus="loading" hydrationError={null} hydrating launchAssignment={null} onSignOut={() => auth.signOut()} />;
  // Written twice, so that with the switch off the build is exactly the one without it.
  if (globalThis.__SHOW_MAINTENANCE__) return <Suspense fallback={loading}><Suspense><MaintenanceNotice auth={auth} /></Suspense><App /></Suspense>;
  return <Suspense fallback={loading}><App /></Suspense>;
}
