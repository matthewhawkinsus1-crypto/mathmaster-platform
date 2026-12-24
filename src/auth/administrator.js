// Whether a signed-in teacher's screens offer Administration.
//
// THE SERVER SAYS SO, and no address is kept here to compare with:
// resolveSignedInRole answers `rootAdmin` at every start of the app, and puts
// the same answer on the sign-in as two labels. Either is enough to offer it,
// so labels that are out of date do not hide the way in. This only decides
// what is offered: every administrative call and the database rules check again.

/** `session` as AuthProvider.jsx builds it: `isRootAdmin` from the labels, `serverSaysAdmin` from the answer. */
export const offersAdministration = (session) => session?.role === 'teacher'
  && (session.isRootAdmin === true || session.serverSaysAdmin === true);
