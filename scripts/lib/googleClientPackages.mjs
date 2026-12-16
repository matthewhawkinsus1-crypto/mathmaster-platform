// GOOGLE'S CLIENT PACKAGES: the one list both layers of the one-opener rule
// read (the runtime guard, scripts/lib/operatorLoadGuard.mjs, and the static
// walk, tests/platform/helpers/scriptLoadGraph.mjs). The audit's fourth pass on
// 393ab921, N1: a package that reaches Google's credentials or its transport
// can open the live project without firebase-admin, so loading one is guarded
// as the Admin SDK is.
//
// tests/platform/googleClientClosure.test.mjs derives, from the packages
// installed in the root, functions/ and functions-path-admin/, every package
// whose dependencies reach CREDENTIAL_AND_TRANSPORT_SEEDS, and fails when one
// is not covered here: a package that joins the closure has to be listed.
//
// Import-free on purpose: the guard reads it before anything else loads.

/** The packages (a trailing /* names a whole scope) whose loading opens, or can open, Google's services. */
export const GOOGLE_CLIENT_PACKAGES = Object.freeze([
  'firebase-admin', 'firebase-functions', 'firebase', 'firebase-tools', '@firebase/*',
  '@google-cloud/*', '@googleapis/*', '@grpc/*',
  'google-auth-library', 'googleapis', 'googleapis-common', 'google-gax', 'gaxios', 'gcp-metadata', 'gtoken',
]);

/** Where Google's credentials and transport live: a package whose dependencies reach one of these must be listed. */
export const CREDENTIAL_AND_TRANSPORT_SEEDS = Object.freeze([
  'google-auth-library', 'gaxios', 'gtoken', 'gcp-metadata', '@grpc/grpc-js', '@firebase/app',
]);

/** Whether a package name is one of Google's client packages. */
export const isGoogleClientPackage = (name) => GOOGLE_CLIENT_PACKAGES.some((listed) => (listed.endsWith('/*') ? name.startsWith(listed.slice(0, -1)) : name === listed));

/** The package a bare specifier names ('@scope/name/sub' -> '@scope/name', 'name/sub' -> 'name'), '' for a relative or absolute one. */
export const packageOfSpecifier = (specifier) => {
  if (typeof specifier !== 'string' || !specifier || /^(?:\.{1,2}(?:\/|$)|\/|#|[a-z]+:)/i.test(specifier)) return '';
  const parts = specifier.split('/');
  return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
};

/** The first of Google's client packages a file path runs through (…/node_modules/<package>/…), or ''. */
export const googleClientPackageInPath = (file) => {
  const parts = String(file).split(/[\\/]/);
  for (let index = 0; index < parts.length - 1; index += 1) {
    if (parts[index] !== 'node_modules') continue;
    const name = parts[index + 1].startsWith('@') ? `${parts[index + 1]}/${parts[index + 2] ?? ''}` : parts[index + 1];
    if (isGoogleClientPackage(name)) return name;
  }
  return '';
};
