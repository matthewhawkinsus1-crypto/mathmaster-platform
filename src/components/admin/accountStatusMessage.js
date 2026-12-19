/**
 * What the class screen says after setStudentAccountStatus: the change, then, only when the server could not change
 * a sign-in account for a reason other than "no such account", one more sentence naming how many and why. The
 * server's reply lists them in accountsNotChanged ({ account, step, notFound, code }); "no such account" is nothing
 * to change and is not shown.
 */
export function accountStatusMessage(label, active, result) {
  const said = active ? `${label} can sign in again.` : `${label} is deactivated. Records kept.`;
  const failed = (Array.isArray(result?.accountsNotChanged) ? result.accountsNotChanged : []).filter((entry) => entry && entry.notFound !== true);
  if (!failed.length) return said;
  const codes = [...new Set(failed.map((entry) => String(entry.code || 'failed')))].join(', ');
  const what = active ? 'turned on again' : 'turned off';
  const row = active ? 'active' : 'deactivated';
  return `${said} ${failed.length} sign-in account${failed.length === 1 ? '' : 's'} could not be ${what} (${codes}). The roster row is ${row}.`;
}
