"use strict";

/**
 * The two file operations a lesson import needs from Cloud Storage: sign one upload URL, delete one object.
 * Cloud Storage's SDK is loaded only when one of them runs, so no other function's load changes.
 * `standInFilesForTest(stand)` replaces them (a test never reaches Cloud Storage or the network) until the
 * function it returns is called.
 */
const realFiles = {
  async signUpload({ path, options }) {
    const { getStorage } = require("firebase-admin/storage");
    const [url] = await getStorage().bucket().file(path).getSignedUrl(options);
    return url;
  },
  async deleteObject(path) {
    const { getStorage } = require("firebase-admin/storage");
    await getStorage().bucket().file(path).delete({ ignoreNotFound: true });
  },
};

let current = realFiles;
const files = {
  signUpload: (arg) => current.signUpload(arg),
  deleteObject: (path) => current.deleteObject(path),
};
function standInFilesForTest(stand) {
  const original = current;
  current = stand || realFiles;
  return () => { current = original; };
}

module.exports = { files, standInFilesForTest };
