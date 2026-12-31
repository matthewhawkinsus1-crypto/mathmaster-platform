// THE ADMINISTRATOR IN TESTS: a made-up address.
//
// The code holds a fingerprint of the real one (functions/shared/
// rolePolicyIdentity.cjs), so a test cannot sign in as it. Importing this file
// puts the made-up address's fingerprint in its place, for this process only.
// Both functions codebases read that file. The program has no switch for this:
// the test reaches into the loaded module. adminAuthority.test.mjs does NOT
// import this file; it tests the real one.
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

export const ROOT_ADMIN_EMAIL = 'administrator@example.com';

const identity = createRequire(import.meta.url)('../../functions/shared/rolePolicyIdentity.cjs');
identity.ROOT_ADMIN_FINGERPRINT = createHash('sha256').update(ROOT_ADMIN_EMAIL).digest('hex');
