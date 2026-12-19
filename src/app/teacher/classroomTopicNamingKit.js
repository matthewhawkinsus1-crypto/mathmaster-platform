/*
 * What an automatic Classroom post needs to name its topic (classroom faults,
 * CF3): the resolver and the teacher's saved topic style. It is loaded when a
 * post is made (teacherKit.js loadClassroomTopicNaming), so the week-name code
 * costs a teacher's Home first load nothing.
 */
export { automaticClassroomTopicName } from '../../platform/classroom/classroomTopicNaming.js';
export { syncTeacherTopicStyle as teacherClassroomTopicStyle } from '../../platform/classroom/teacherTopicStyle.js';
