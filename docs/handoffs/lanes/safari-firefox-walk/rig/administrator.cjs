// THE RIG'S OWN ADMINISTRATOR, a made-up address, known only to the rig's emulators (inside.sh loads this there and
// nowhere else). From #974 on, the app keeps a fingerprint of the real administrator's address and not the address, so
// seed.mjs has nobody to sign in as. This puts the made-up address's fingerprint in its place, in memory, as the
// repository's own tests do (tests/support/standInAdministrator.mjs). No file of the checkout is written. On an older
// checkout, which still names an address, it does nothing.
const crypto = require('node:crypto'); const fs = require('node:fs'); const path = require('node:path');
const ADMINISTRATOR = 'administrator@school.example';
const file = path.join(process.env.RIG_TREE || '', 'functions/shared/rolePolicyIdentity.cjs');
if (process.env.RIG_ADMINISTRATOR === 'made-up' && process.env.RIG_TREE && fs.existsSync(file)) {
  const identity = require(file);
  if (identity.ROOT_ADMIN_FINGERPRINT) identity.ROOT_ADMIN_FINGERPRINT = crypto.createHash('sha256').update(ADMINISTRATOR).digest('hex');
}
module.exports = { ADMINISTRATOR };
