"use strict";

/**
 * The file operations a lesson import needs from Cloud Storage: sign one upload URL, delete one object, ask an object's size, read one object.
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
  // The object's size, or null when there is none: asked BEFORE the file is read, so a file larger than allowed is never downloaded.
  async objectInfo(path) {
    const { getStorage } = require("firebase-admin/storage");
    const file = getStorage().bucket().file(path);
    const [exists] = await file.exists();
    if (!exists) return null;
    const [metadata] = await file.getMetadata();
    return { size: Number(metadata.size) || 0 };
  },
  async readObject(path) {
    const { getStorage } = require("firebase-admin/storage");
    const [bytes] = await getStorage().bucket().file(path).download();
    return bytes;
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
  objectInfo: (path) => current.objectInfo(path),
  readObject: (path) => current.readObject(path),
};
function standInFilesForTest(stand) {
  const original = current;
  current = stand || realFiles;
  return () => { current = original; };
}

module.exports = { files, standInFilesForTest };
