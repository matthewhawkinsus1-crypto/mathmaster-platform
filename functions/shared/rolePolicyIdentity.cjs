// WHO THE ROOT ADMINISTRATOR IS, as a fingerprint: the SHA-256 of the account's
// address, trimmed and in lower case. No address is written in the code.
//
// Not a setting. A setting can be missing from the computer a release is made
// from, and that release would leave the platform with no administrator.
// Changing the administrator is a change here, reviewed and released.
//
// CommonJS, because `functions/lib/*.js` needs it while it is still loading.
// rolePolicy.mjs answers from this file, so there is one declaration.
const crypto = require("node:crypto");

const identity = module.exports = {
  ROOT_ADMIN_FINGERPRINT: "3b2f4284410cb913feed4fe4cbc615b6958e4c8362fc1b9ae4c0bb3e3821fe52",
  /** Whether this is the administrator's address. Nothing at all is never it. */
  isRootAdminEmail(value) {
    const email = String(value ?? "").trim().toLowerCase();
    if (!email) return false;
    return crypto.createHash("sha256").update(email).digest("hex") === identity.ROOT_ADMIN_FINGERPRINT;
  },
};
