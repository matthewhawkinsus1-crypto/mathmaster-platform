"use strict";

/**
 * WHOSE CLASSROOM COURSES A STUDENT'S GRADE MAY GO TO.
 *
 * A Classroom post stays published in the course of the teacher who made it.
 * A grade is sent to it only while that teacher is the student's teacher now
 * (lib/currentTeacher.js), or is the root administrator, who may map any class.
 *
 * The publishing teacher's address is on the course mapping the post was made
 * through (classroomCourseMappings). A post with no such address, made before
 * mappings recorded it, is taken to be the teacher's of the class it names. A
 * post that names neither cannot be placed and is sent as it always was.
 */
const crypto = require("crypto");
const { currentTeacherLists } = require("./currentTeacher");

const lower = (value) => String(value || "").trim().toLowerCase();
const validId = (value) => {
  const id = String(value ?? "").trim();
  return id && !id.includes("/") ? id : "";
};

/** The mapping's document id for one teacher and course (saveClassroomCourseMapping writes it). */
const classroomMappingDocumentId = (teacherUid, courseId) => crypto
  .createHash("sha256")
  .update(`${teacherUid}|${courseId}`)
  .digest("hex")
  .slice(0, 32);

/** The publishing teacher's address for one post, or "" when nothing says. */
async function publisherAddress(db, publication) {
  const teacherUid = String(publication?.teacherUid || "").trim();
  const courseId = String(publication?.courseId || "").trim();
  const classId = validId(publication?.classId);
  if (teacherUid && courseId) {
    const mapping = await db.collection("classroomCourseMappings").doc(classroomMappingDocumentId(teacherUid, courseId)).get();
    const address = lower(mapping.exists ? mapping.data()?.teacherEmail : "");
    if (address) return address;
  }
  if (!classId) return "";
  const classSnapshot = await db.collection("classes").doc(classId).get();
  return lower(classSnapshot.exists ? classSnapshot.data()?.teacherOfRecord : "");
}

/** The posts (classroomLinks snapshots) this student's grade may be sent to. */
async function publicationsForStudent(db, { studentId, publications, isRootAdminEmail = () => false }) {
  if (!publications.length) return publications;
  const lists = await currentTeacherLists(db, [studentId]);
  const teachers = lists.get(String(studentId)) || [];
  const addresses = new Map();
  const keep = [];
  for (const entry of publications) {
    const publication = entry.data() || {};
    const key = [publication.teacherUid, publication.courseId, publication.classId].map((part) => String(part || "")).join("|");
    // eslint-disable-next-line no-await-in-loop
    if (!addresses.has(key)) addresses.set(key, await publisherAddress(db, publication));
    const address = addresses.get(key);
    if (!address || teachers.includes(address) || isRootAdminEmail(address)) keep.push(entry);
  }
  return keep;
}

module.exports = { classroomMappingDocumentId, publicationsForStudent };
