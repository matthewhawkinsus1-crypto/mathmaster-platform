// Module resolve hook (node:module register) for tests/platform/simplifyGivesUp.test.mjs:
// functions/shared/algebra/simplifyFirstMatch.mjs resolves to
// simplifyWithARuleThatNeverSettlesModule.mjs, which is the platform's own
// simplify with two made rules more. Everything else loads unchanged.
const withTheRule = new URL('./simplifyWithARuleThatNeverSettlesModule.mjs', import.meta.url).href;

export async function resolve(specifier, context, nextResolve) {
  const resolved = await nextResolve(specifier, context);
  if (resolved.url.endsWith('/functions/shared/algebra/simplifyFirstMatch.mjs')) return { url: withTheRule, shortCircuit: true };
  return resolved;
}
