import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ensureClassroomTopics,
  getClassroomConnectionStatus,
  getGoogleAuthUrl,
  getGoogleClassroomDiagnostics,
  linkClassroomRosterBatch,
  listClassroomCourseMappings,
  listClassroomRosterLinks,
  listClassroomGradeSyncs,
  listGoogleCourses,
  listClassroomStudents,
  listPublishedAssignments,
  inspectClassroomPublication,
  repairClassroomAssignmentPublications,
  forceRepublishAssignmentToClassrooms,
  removeAssignmentClassroomPackage,
  publishAssignmentToClassrooms,
  publishClassroomMaterial,
  storeLessonNotesPdf,
  retryClassroomGradeSync,
  retryAllClassroomGradeSyncs,
  reconcileClassroomSectionGrades,
  saveClassroomCourseMapping,
  updateAssignmentClassroomPublications,
} from './classroomApi';
import { assertPublishable, isLibraryAssignment } from './assignmentDestinations';
import { summarizeAssignmentSync } from './classroomSyncState';
import {
  applyRosterIdentityRows,
  buildRosterMatchPlan,
  buildTopicPlan,
  mathMasterStudentLabel,
  parseRosterIdentityText,
  studentsForClass,
  suggestClassroomTopic,
} from './classroomRosterMatching';
import { blobToBase64, generateLessonNotesPdfBlob, notesPdfSummary } from './platform/resources/lessonNotesPdf';
import {
  CLASSROOM_TOPIC_STYLE_OPTIONS,
  classroomTopicNameFor,
  readClassroomTopicStyle,
} from './platform/classroom/classroomTopicNaming.js';
import { chooseTeacherTopicStyle, syncTeacherTopicStyle } from './platform/classroom/teacherTopicStyle.js';
import { takeClassroomSignInReturn } from './platform/classroom/classroomSignInReturn.js';
import { db } from './firebase.js';
import { teacherErrorSentence } from './platform/teacher/teacherErrorWords.js';
import ClassroomSectionGradeSelector from './components/ClassroomSectionGradeSelector';
import ClassroomForceRepublishPreview from './components/ClassroomForceRepublishPreview';
import {
  gradeSyncStudentDisplay,
  gradeSyncErrorText,
  gradeSyncStatusLabel,
  reconcileRunForAssignment,
  reconcileRunSummaryText,
  retryEligibleGradeSyncs,
} from './classroomGradeSyncUi';

const card = { background: 'var(--mm-surface)', border: '1px solid var(--mm-border)', borderRadius: 12, padding: 16 };
// A field's label, tied to its field (htmlFor and id). Untied, the field had no name a screen reader could say: the
// first audit of the connected screen found six choosers and the instructions box so (the November build's section 6).
const label = { display: 'block', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text-muted)', marginBottom: 6 };
// A section's title is a heading, one level under the screen's own (h2), and drawn as the bold line it was, at the size
// of the text around it and with no margin of its own. As bold text a screen reader could neither list the sections nor
// move from one to the next (WCAG 1.3.1, 2.4.6; the connected screen's first audit, the November build's section 6).
const sectionTitle = { margin: 0, fontSize: 'inherit' };
// The bold line that titles a box of controls inside a section is a heading one level under the section's, in the
// screen's order, drawn exactly as the line it was (its own styles, with no margin of its own); as bold text a screen
// reader could not find it (WCAG 1.3.1, 2.4.6; the connected screen's audit, the November build's section 6).
const boxTitle = { margin: 0, fontSize: 'inherit' };
const input = { width: '100%', padding: '10px 12px', fontSize: 'calc(14 * var(--mm-px))', borderRadius: 8, border: '1px solid var(--mm-border)', boxSizing: 'border-box', background: 'var(--mm-surface)' };
const btn = { padding: '10px 15px', fontSize: 'calc(13 * var(--mm-px))', fontWeight: 800, borderRadius: 8, border: 0, cursor: 'pointer' };
const primary = { ...btn, background: '#1a73e8', color: '#fff' };
const secondary = { ...btn, background: 'var(--mm-primary-subtle)', color: 'var(--mm-text-strong)', border: '1px solid var(--mm-border)' };
const danger = { ...btn, background: 'var(--mm-error-bg)', color: 'var(--mm-error-text)', border: '1px solid var(--mm-error-border-soft)' };
const okPill = { display: 'inline-block', padding: '3px 8px', borderRadius: 99, background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)', fontSize: 'calc(11 * var(--mm-px))', fontWeight: 800 };
const warnPill = { ...okPill, background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)' };
const badPill = { ...okPill, background: 'var(--mm-error-bg)', color: 'var(--mm-error-text)' };

const clean = (value) => String(value || '').trim();
const classIdOf = (record) => clean(record?.classId || record?.id);
// The topic a publish goes to: the assignment's folder topic, renamed by the
// teacher's chosen style ("Week of Oct 12", …). See classroomTopicNaming.js.
const topicForAssignment = (assignment, style) => classroomTopicNameFor({
  style,
  moduleTopic: assignment?.classroomPackage?.topic?.name || suggestClassroomTopic(assignment),
  assignment,
});
const classNameOf = (record) => clean(record?.name || record?.className || record?.title || record?.period || classIdOf(record));
const classPeriodOf = (record) => clean(record?.period || record?.classPeriod);

function courseLabel(course) {
  const details = [course.section, course.room].filter(Boolean).join(' · ');
  return details ? `${course.name} — ${details}` : course.name;
}

function matchingCoursesForAssignment(assignment, mappings, classes) {
  const assignedClassIds = new Set((assignment?.assignedClassIds || []).map(clean).filter(Boolean));
  const assignedPeriods = new Set((assignment?.assignedClassPeriods || []).map(clean).filter(Boolean));
  if (!assignedClassIds.size && !assignedPeriods.size) return [];
  const byId = new Map(classes.map((record) => [classIdOf(record), record]));
  return mappings
    .filter((mapping) => (
      assignedClassIds.size
        ? assignedClassIds.has(clean(mapping?.classId))
        : assignedPeriods.has(classPeriodOf(byId.get(clean(mapping?.classId))))
          || assignedPeriods.has(clean(mapping?.classPeriod))
    ))
    .map((mapping) => String(mapping.courseId));
}

export default function ClassroomManagerV2({
  assignments = [],
  classes = [],
  students = [],
  teacherEmail = '',
  // The teacher's sign-in id: their saved Classroom topic style is read and
  // written under it (teacherTopicStyle.js, TT07).
  teacherUid = '',
  initialAssignmentId = '',
}) {
  const [connection, setConnection] = useState({ connected: false, needsReconnect: false, missingScopes: [] });
  const [diagnostics, setDiagnostics] = useState(null);
  const [courses, setCourses] = useState([]);
  const [mappings, setMappings] = useState([]);
  const [links, setLinks] = useState([]);
  const [gradeSyncs, setGradeSyncs] = useState([]);
  // Grade pushes waiting in the server's paced queue (functions/lib/classroomPushQueue.js).
  const [pushQueueWaiting, setPushQueueWaiting] = useState(0);
  // What this teacher's last "Reconcile section grades" did, one entry an
  // assignment (functions/lib/classroomReconcileRuns.js).
  const [reconcileRuns, setReconcileRuns] = useState([]);
  const applyGradeSyncResult = (result) => {
    setGradeSyncs(result?.syncs || []);
    setPushQueueWaiting(Number(result?.pushQueue?.waiting) || 0);
    setReconcileRuns(Array.isArray(result?.reconcileRuns) ? result.reconcileRuns : []);
  };
  const [selectedCourseIds, setSelectedCourseIds] = useState([]);
  const [rosterCourseId, setRosterCourseId] = useState('');
  const [roster, setRoster] = useState([]);
  const [rosterLinks, setRosterLinks] = useState([]);
  const [manualMatches, setManualMatches] = useState({});
  const [identityText, setIdentityText] = useState('');
  const [identityRows, setIdentityRows] = useState([]);
  const [identityRejected, setIdentityRejected] = useState([]);
  const [assignmentId, setAssignmentId] = useState(() => String(initialAssignmentId || ''));
  const [selectedClassroomSectionKeys, setSelectedClassroomSectionKeys] = useState(['whole']);
  const [topicName, setTopicName] = useState('');
  const [topicStyle, setTopicStyle] = useState(readClassroomTopicStyle);
  // The style the teacher saved, from any device, replaces this browser's own
  // once it is read; the topic below follows whichever style is in force.
  useEffect(() => {
    let current = true;
    syncTeacherTopicStyle({ db, uid: teacherUid }).then((style) => { if (current) setTopicStyle(style); });
    return () => { current = false; };
  }, [teacherUid]);
  const [instructions, setInstructions] = useState('');
  const [resourceMode, setResourceMode] = useState('separate');
  const [materials, setMaterials] = useState([{ title: '', url: '' }]);
  const [materialTitle, setMaterialTitle] = useState('Lesson Notes & Resources');
  const [materialDescription, setMaterialDescription] = useState('');
  const [topicNamesText, setTopicNamesText] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  // What is known of the two things this screen states as facts: 'loading', 'ready' or 'failed'.
  const [known, setKnown] = useState({ connection: 'loading', grades: 'loading' });
  const [unread, setUnread] = useState([]);

  const classById = useMemo(
    () => new Map(classes.map((record) => [classIdOf(record), record])),
    [classes],
  );
  const mappingByCourse = useMemo(
    () => new Map(mappings.map((mapping) => [String(mapping.courseId), mapping])),
    [mappings],
  );
  const selectedAssignment = useMemo(
    () => assignments.find((assignment) => String(assignment.id) === String(assignmentId)) || null,
    [assignments, assignmentId],
  );
  // The topic follows the style in force, however it changed: the teacher's
  // saved style arriving from another device, or the picker below.
  const topicStyleShownRef = useRef(topicStyle);
  useEffect(() => {
    if (topicStyleShownRef.current === topicStyle) return;
    topicStyleShownRef.current = topicStyle;
    if (selectedAssignment) setTopicName(topicForAssignment(selectedAssignment, topicStyle));
  }, [topicStyle]); // eslint-disable-line react-hooks/exhaustive-deps
  const rosterMapping = rosterCourseId ? mappingByCourse.get(String(rosterCourseId)) : null;
  const mappedClass = rosterMapping ? classById.get(String(rosterMapping.classId)) : null;
  const classStudents = useMemo(
    () => studentsForClass(students, mappedClass, classes),
    [students, mappedClass, classes],
  );
  const identityAugmentedStudents = useMemo(
    () => applyRosterIdentityRows(classStudents, identityRows),
    [classStudents, identityRows],
  );
  const matchPlan = useMemo(
    () => buildRosterMatchPlan({ classroomStudents: roster, mathMasterStudents: identityAugmentedStudents }),
    [roster, identityAugmentedStudents],
  );
  const rosterLinkByGoogleUserId = useMemo(
    () => new Map(rosterLinks.map((link) => [String(link.googleUserId || ''), link])),
    [rosterLinks],
  );
  const retryableGradeSyncs = useMemo(() => retryEligibleGradeSyncs(gradeSyncs), [gradeSyncs]);
  const topicPlan = useMemo(() => buildTopicPlan(assignments.filter((a) => !a.archived)), [assignments]);
  const syncByAssignment = useMemo(
    () => assignments
      .map((assignment) => ({ assignment, sync: summarizeAssignmentSync(assignment, links) }))
      .filter((entry) => entry.sync.publishedCount > 0),
    [assignments, links],
  );
  const refreshManagerData = async () => {
    // The Classroom manager is a dashboard, not one giant transaction. One
    // auxiliary read (for example stale course mappings) must not hide the
    // teacher's Google connection status, published links, or grade-sync data.
    const results = await Promise.allSettled([
      getClassroomConnectionStatus(),
      listClassroomCourseMappings(),
      listPublishedAssignments(),
      listClassroomGradeSyncs(),
    ]);
    const [connectionResult, mappingResult, linksResult, gradeResult] = results;

    if (connectionResult.status === 'fulfilled') {
      setConnection(connectionResult.value || { connected: false });
    }
    if (mappingResult.status === 'fulfilled') {
      setMappings(mappingResult.value?.mappings || []);
    }
    if (linksResult.status === 'fulfilled') {
      setLinks(linksResult.value?.links || []);
    }
    if (gradeResult.status === 'fulfilled') {
      applyGradeSyncResult(gradeResult.value);
    }

    const failures = [
      ['Connection status', connectionResult],
      ['Saved course mappings', mappingResult],
      ['Published assignments', linksResult],
      ['Grades sent to Google Classroom', gradeResult],
    ].filter(([, result]) => result.status === 'rejected');

    // One already read stays what it was: a later read that fails takes nothing back.
    const now = (was, result) => (result.status === 'fulfilled' ? 'ready' : was === 'ready' ? was : 'failed');
    setKnown((was) => ({ connection: now(was.connection, connectionResult), grades: now(was.grades, gradeResult) }));
    failures.forEach(([label, result]) => console.warn(`${label} could not be read:`, result.reason));
    setUnread(failures.length ? [...failures.map(([label]) => label), teacherErrorSentence(failures[0][1].reason)] : []);
    return { failures: failures.length };
  };

  useEffect(() => {
    // The sign-in result is shown once and taken out of the address (TT06).
    const signIn = takeClassroomSignInReturn();
    if (signIn.connected) setStatus('Google Classroom reconnected successfully.');
    if (signIn.error) setError(`Google Classroom connection failed: ${signIn.error}`);
    refreshManagerData().catch((err) => setError(teacherErrorSentence(err)));
  }, []);

  useEffect(() => {
    if (!initialAssignmentId) return;
    setAssignmentId(String(initialAssignmentId));
  }, [initialAssignmentId]);

  // Opening Classroom Manager from an assignment card should be ready to act,
  // not require a second "Load Active Courses" click.
  useEffect(() => {
    if (!connection.connected || connection.needsReconnect || courses.length) return;
    let cancelled = false;
    listGoogleCourses()
      .then((response) => {
        if (cancelled) return;
        const loaded = response?.courses || [];
        setCourses(loaded);
        if (!rosterCourseId && loaded[0]) setRosterCourseId(String(loaded[0].id));
      })
      .catch((err) => {
        if (!cancelled) setError(teacherErrorSentence(err));
      });
    return () => { cancelled = true; };
  }, [connection.connected, connection.needsReconnect]);

  // One authoritative assignment-selection effect serves both the dropdown and
  // the assignment-card shortcut. As mappings arrive, the correct destination
  // courses become selected automatically.
  useEffect(() => {
    if (!selectedAssignment) return;
    const classroom = selectedAssignment?.classroomPackage || {};
    const notes = selectedAssignment?.lessonResources?.notesPdf || null;
    setSelectedClassroomSectionKeys(['whole']);
    setTopicName(topicForAssignment(selectedAssignment, topicStyle));
    setInstructions(classroom?.assignmentPost?.instructions
      || `Complete "${selectedAssignment.title}" in MathMaster. Use the Open in MathMaster link below.`);
    const postingMode = classroom?.resourcesPost?.postingMode;
    setResourceMode(postingMode === 'attachToAssignment' ? 'attach' : postingMode === 'none' ? 'none' : 'separate');
    setMaterialTitle(classroom?.resourcesPost?.title || `${selectedAssignment.title} — Notes & Resources`);
    setMaterialDescription(classroom?.resourcesPost?.description || `Reference materials for ${selectedAssignment.title}.`);
    const authoredLinks = Array.isArray(classroom?.additionalLinks) ? classroom.additionalLinks : [];
    setMaterials(authoredLinks.length ? authoredLinks.map((item) => ({ title: item.title || '', url: item.url || '' })) : [{ title: '', url: '' }]);
    setSelectedCourseIds(matchingCoursesForAssignment(selectedAssignment, mappings, classes));
    if (notes?.enabled) {
      setStatus(`AI prepared ${notes.title || 'student notes'} (${Number(notes.targetPages) === 1 ? 1 : 2} page target) and Classroom publishing information.`);
    }
  }, [selectedAssignment?.id, mappings, classes]);

  const run = async (work) => {
    setBusy(true);
    setError('');
    try {
      await work();
    } catch (err) {
      setError(teacherErrorSentence(err));
    } finally {
      setBusy(false);
    }
  };

  const handleConnect = () => run(async () => {
    const { url } = await getGoogleAuthUrl();
    window.location.href = url;
  });

  const handleLoadCourses = () => run(async () => {
    const response = await listGoogleCourses();
    const loaded = response.courses || [];
    setCourses(loaded);
    if (!rosterCourseId && loaded[0]) setRosterCourseId(String(loaded[0].id));
    setStatus(`Loaded ${loaded.length} active Google Classroom course${loaded.length === 1 ? '' : 's'}.`);
  });

  const handleSaveMapping = (course, classId) => run(async () => {
    if (!classId) throw new Error('Choose the MathMaster class first.');
    await saveClassroomCourseMapping({
      courseId: String(course.id),
      courseName: course.name,
      courseSection: course.section || '',
      classId,
    });
    const result = await listClassroomCourseMappings();
    setMappings(result.mappings || []);
    setStatus(`${course.name} is now mapped to ${classNameOf(classById.get(classId))}.`);
  });

  const handleImportRoster = () => run(async () => {
    if (!rosterCourseId) throw new Error('Choose a Google Classroom course.');
    if (!mappingByCourse.get(String(rosterCourseId))) {
      throw new Error('Map this Google Classroom course to a MathMaster class before importing its roster.');
    }
    const [response, linkResponse] = await Promise.all([
      listClassroomStudents({ courseId: rosterCourseId }),
      listClassroomRosterLinks({ courseId: rosterCourseId }),
    ]);
    setRoster(response.students || []);
    setRosterLinks(linkResponse.links || []);
    setManualMatches({});
    setStatus(`Loaded ${(response.students || []).length} Google Classroom students and ${(linkResponse.links || []).length} existing MathMaster link${(linkResponse.links || []).length === 1 ? '' : 's'}.`);
  });

  const handleAutoLink = () => run(async () => {
    if (!rosterMapping) throw new Error('Map this course first.');
    const exact = matchPlan
      .filter((item) => item.status === 'exact-email' && item.suggestedStudent)
      .map((item) => ({
        studentId: String(item.suggestedStudent.id),
        googleUserId: String(item.classroomStudent.googleUserId),
        email: item.classroomStudent.email || null,
        name: item.classroomStudent.name || null,
      }));
    if (!exact.length) throw new Error('There are no unique exact-email matches to auto-link.');
    await linkClassroomRosterBatch({
      courseId: rosterCourseId,
      classId: rosterMapping.classId,
      links: exact,
    });
    const refreshed = await listClassroomRosterLinks({ courseId: rosterCourseId });
    setRosterLinks(refreshed.links || []);
    setStatus(`Linked ${exact.length} student${exact.length === 1 ? '' : 's'} whose school email${exact.length === 1 ? ' matches' : 's match'}. Their grades can now be sent.`);
  });

  const handleLinkOne = (item) => run(async () => {
    if (!rosterMapping) throw new Error('Map this course first.');
    const linked = rosterLinkByGoogleUserId.get(String(item.classroomStudent.googleUserId));
    const selectedId = manualMatches[item.classroomStudent.googleUserId]
      || linked?.studentId
      || item.suggestedStudent?.id;
    if (!selectedId) throw new Error('Type or choose the MathMaster student ID.');
    const validStudent = classStudents.some((student) => String(student.id) === String(selectedId));
    if (!validStudent) throw new Error(`MathMaster ID ${selectedId} is not in the mapped class.`);

    const result = await linkClassroomRosterBatch({
      courseId: rosterCourseId,
      classId: rosterMapping.classId,
      links: [{
        studentId: String(selectedId),
        googleUserId: String(item.classroomStudent.googleUserId),
        email: item.classroomStudent.email || null,
        name: item.classroomStudent.name || null,
      }],
    });
    const refreshed = await listClassroomRosterLinks({ courseId: rosterCourseId });
    setRosterLinks(refreshed.links || []);
    // The Classroom side is named by its Google name (or email); the MathMaster
    // side by its id, labelled as an id.
    const googleLabel = item.classroomStudent.name || item.classroomStudent.email || 'this Classroom student';
    setStatus(
      result.replaced
        ? `Changed the Classroom link for ${googleLabel} to MathMaster ID ${selectedId}. Grades no longer go to the old one.`
        : `Linked ${googleLabel} to MathMaster ID ${selectedId}. Google name/email are now attached to that MathMaster student, and their grades are sent there.`
    );
  });

  const handleApplyIdentityBridge = () => {
    const parsed = parseRosterIdentityText(identityText);
    const classIds = new Set(classStudents.map((student) => String(student.id)));
    const accepted = parsed.rows.filter((row) => classIds.has(String(row.studentId)));
    const outsideClass = parsed.rows
      .filter((row) => !classIds.has(String(row.studentId)))
      .map((row) => ({ ...row, reason: 'ID is not in the mapped MathMaster class' }));
    setIdentityRows(accepted);
    setIdentityRejected([...parsed.rejected, ...outsideClass]);
    setManualMatches({});
    setStatus(
      `Applied ${accepted.length} ID/name/email row${accepted.length === 1 ? '' : 's'} to this roster.`
      + (outsideClass.length || parsed.rejected.length
        ? ` ${outsideClass.length + parsed.rejected.length} row${outsideClass.length + parsed.rejected.length === 1 ? '' : 's'} need review.`
        : '')
    );
  };

  const handleLinkSuggested = () => run(async () => {
    if (!rosterMapping) throw new Error('Map this course first.');
    const proposals = matchPlan
      .filter((item) => ['exact-email', 'exact-name'].includes(item.status) && item.suggestedStudent)
      .map((item) => ({
        studentId: String(item.suggestedStudent.id),
        googleUserId: String(item.classroomStudent.googleUserId),
        email: item.classroomStudent.email || null,
        name: item.classroomStudent.name || null,
      }));

    const countsByStudent = proposals.reduce((map, item) => {
      map.set(item.studentId, (map.get(item.studentId) || 0) + 1);
      return map;
    }, new Map());
    const safe = proposals.filter((item) => countsByStudent.get(item.studentId) === 1);
    if (!safe.length) throw new Error('There are no unique suggested matches to link.');

    const result = await linkClassroomRosterBatch({
      courseId: rosterCourseId,
      classId: rosterMapping.classId,
      links: safe,
    });
    const refreshed = await listClassroomRosterLinks({ courseId: rosterCourseId });
    setRosterLinks(refreshed.links || []);
    setStatus(
      `Linked ${safe.length} teacher-reviewed roster suggestion${safe.length === 1 ? '' : 's'}.`
      + (result.replaced ? ` Replaced ${result.replaced} older incorrect link${result.replaced === 1 ? '' : 's'}.` : '')
    );
  });

  const handleAssignmentChange = (value) => {
    setAssignmentId(value);
  };

  const cleanMaterials = () => materials
    .map((item) => ({ title: item.title.trim(), url: item.url.trim() }))
    .filter((item) => item.title && item.url);

  const handlePublishAssignment = () => run(async () => {
    assertPublishable(selectedAssignment);
    if (!selectedCourseIds.length) throw new Error('Select at least one mapped Google Classroom course.');

    const classroom = selectedAssignment?.classroomPackage || {};
    const notesPdf = selectedAssignment?.lessonResources?.notesPdf || null;
    const resourceLinks = cleanMaterials();

    if (notesPdf?.enabled && !notesPdf?.asset?.url) {
      setStatus(`Generating ${notesPdf.title || 'student notes'}…`);
      const generated = await generateLessonNotesPdfBlob({ assignment: selectedAssignment, notesPdf });
      const base64 = await blobToBase64(generated.blob);
      const stored = await storeLessonNotesPdf({
        assignmentId: selectedAssignment.id,
        fileName: notesPdf.fileName,
        title: notesPdf.title,
        pageCount: generated.pageCount,
        base64,
      });
      resourceLinks.unshift({
        title: notesPdf.title || `${selectedAssignment.title} — Student Notes`,
        url: stored.url,
      });
    } else if (notesPdf?.asset?.url) {
      resourceLinks.unshift({
        title: notesPdf.title || `${selectedAssignment.title} — Student Notes`,
        url: notesPdf.asset.url,
      });
    }

    const dedupedLinks = [...new Map(resourceLinks.map((item) => [item.url, item])).values()];
    const resourcesEnabled = classroom?.resourcesPost?.enabled !== false && resourceMode !== 'none';
    if (resourcesEnabled && resourceMode === 'separate' && dedupedLinks.length) {
      await publishClassroomMaterial({
        courseIds: selectedCourseIds,
        materialKey: `assignment:${selectedAssignment.id}:resources`,
        title: classroom?.resourcesPost?.title || materialTitle || `${selectedAssignment.title} — Notes & Resources`,
        description: classroom?.resourcesPost?.description || materialDescription || `Reference materials for ${selectedAssignment.title}.`,
        topicName,
        materials: dedupedLinks,
      });
    }
    const response = await publishAssignmentToClassrooms({
      courseIds: selectedCourseIds,
      assignmentId: selectedAssignment.id,
      sectionKeys: selectedClassroomSectionKeys,
      classroomTitle: classroom?.assignmentPost?.title || selectedAssignment.title,
      maxPoints: Number(classroom?.assignmentPost?.maxPoints) || 100,
      gradePassbackEnabled: classroom?.gradePassback?.enabled !== false,
      topicName,
      instructions,
      materials: resourcesEnabled && resourceMode === 'attach' ? dedupedLinks : [],
    });
    const summary = response.summary || {};
    setStatus(`Published/connected ${Number(summary.published || 0) + Number(summary.alreadyPublished || 0)} Classroom assignment post(s)${dedupedLinks.length ? ' with the AI-prepared resources package' : ''}.`);
    setLinks((await listPublishedAssignments()).links || []);
    applyGradeSyncResult(await listClassroomGradeSyncs());
  });

  const handleForceRepublish = () => run(async () => {
    assertPublishable(selectedAssignment);
    if (!selectedCourseIds.length) throw new Error('Select at least one mapped Google Classroom course.');

    const selectedNames = courses
      .filter((course) => selectedCourseIds.includes(String(course.id)))
      .map((course) => courseLabel(course));
    const postsPerCourse = selectedClassroomSectionKeys.includes('whole') ? 1 : selectedClassroomSectionKeys.length;
    const totalPosts = postsPerCourse * selectedCourseIds.length;
    const confirmed = window.confirm(
      'FORCE NEW GOOGLE CLASSROOM POST' + (totalPosts === 1 ? '?' : 'S?') + '\n\n'
      + `MathMaster will create ${totalPosts} brand-new graded post${totalPosts === 1 ? '' : 's'} using the preview shown below, even if older posts still exist.\n\n`
      + 'Selected: ' + (selectedNames.join(', ') || selectedCourseIds.join(', ')) + '\n\n'
      + 'Student MathMaster progress will NOT be reset. From now on, each new post is where its section\'s grades go. '
      + 'If Google is already showing an old post, students may see both.'
    );
    if (!confirmed) return;

    const classroom = selectedAssignment?.classroomPackage || {};
    const response = await forceRepublishAssignmentToClassrooms({
      assignmentId: selectedAssignment.id,
      courseIds: selectedCourseIds,
      sectionKeys: selectedClassroomSectionKeys,
      forceRequestId: typeof globalThis.crypto?.randomUUID === 'function'
        ? globalThis.crypto.randomUUID()
        : 'force-' + Date.now() + '-' + Math.random().toString(36).slice(2),
      classroomTitle: classroom?.assignmentPost?.title || selectedAssignment.title,
      maxPoints: Number(classroom?.assignmentPost?.maxPoints) || 100,
      gradePassbackEnabled: classroom?.gradePassback?.enabled !== false,
      topicName,
      instructions,
      materials: cleanMaterials(),
    });
    const summary = response?.summary || {};
    const created = Number(summary.forcedReposted || 0) + Number(summary.alreadyForced || 0);
    const failed = Number(summary.failed || 0);
    const queuedGrades = Number(summary.queuedGrades || 0);

    if (!created && failed) {
      const details = (response?.results || [])
        .filter((item) => item.status === 'failed')
        .map((item) => `${item.sectionLabel ? `${item.sectionLabel} · ` : ''}${item.courseName || item.courseId}: ${item.error || 'failed'}`)
        .join(' | ');
      throw new Error(details || 'Google Classroom did not create the forced repost.');
    }

    setStatus(
      'Forced ' + created + ' new Classroom graded post' + (created === 1 ? '' : 's')
      + '. From now on, each new post is where its section\'s grades go. Checking '
      + queuedGrades + ' student grade record' + (queuedGrades === 1 ? '' : 's')
      + ' to send.'
      + (failed ? ' ' + failed + ' selected post' + (failed === 1 ? '' : 's') + ' failed.' : '')
    );
    setLinks((await listPublishedAssignments()).links || []);
    applyGradeSyncResult(await listClassroomGradeSyncs());
  });

  const handlePublishMaterial = () => run(async () => {
    const resourceLinks = cleanMaterials();
    if (!selectedCourseIds.length) throw new Error('Select at least one Classroom destination.');
    if (!materialTitle.trim()) throw new Error('Give the material post a title.');
    if (!resourceLinks.length) throw new Error('Add at least one link for the notes/material post.');
    const response = await publishClassroomMaterial({
      courseIds: selectedCourseIds,
      materialKey: `manual:${Date.now()}`,
      title: materialTitle.trim(),
      description: materialDescription.trim(),
      topicName: topicName.trim(),
      materials: resourceLinks,
    });
    setStatus(`Published material to ${(response.results || []).filter((r) => r.status !== 'failed').length} course(s).`);
  });

  const handleCreateTopics = () => run(async () => {
    const names = topicNamesText
      .split('\n')
      .map((value) => value.trim())
      .filter(Boolean);
    if (!selectedCourseIds.length) throw new Error('Select at least one Google Classroom course.');
    if (!names.length) throw new Error('Enter at least one topic name.');
    await ensureClassroomTopics({ courseIds: selectedCourseIds, topicNames: names });
    setStatus(`Ensured ${names.length} topic${names.length === 1 ? '' : 's'} across ${selectedCourseIds.length} selected course(s).`);
  });

  const toggleCourse = (courseId) => {
    const id = String(courseId);
    setSelectedCourseIds((current) => current.includes(id)
      ? current.filter((value) => value !== id)
      : [...current, id]);
  };

  const mappedCourseCards = courses.map((course) => ({
    course,
    mapping: mappingByCourse.get(String(course.id)),
  }));

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 }}>
      <div>
        <h2 style={{ margin: 0 }}>Google Classroom Manager</h2>
        <p style={{ color: 'var(--mm-text-muted)', marginBottom: 0 }}>
          Match your classes and students once. Then post assignments, and see which grades reached Google Classroom.
        </p>
      </div>

      {status && <div style={{ padding: '10px 14px', borderRadius: 8, background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)' }}>{status}</div>}
      {error && <div style={{ padding: '10px 14px', borderRadius: 8, background: 'var(--mm-error-bg)', color: 'var(--mm-error-text)' }}>{error}</div>}
      {unread.length > 0 && (
        <div role="alert" style={{ padding: '10px 14px', borderRadius: 8, background: 'var(--mm-error-bg)', color: 'var(--mm-error-text)' }}>
          Could not be read: {unread.slice(0, -1).join(', ')}. {unread.at(-1)}{' '}
          <button type="button" style={secondary} disabled={busy} onClick={() => run(refreshManagerData)}>Try again</button>
        </div>
      )}

      <section style={card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ textAlign: 'left' }}>
            <h3 style={sectionTitle}>1. Classroom connection</h3>
            <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', marginTop: 4 }}>
              {known.connection === 'ready' ? <>{connection.connected ? 'Connected' : 'Not connected'}
              {connection.connected && connection.googleAccountEmail ? ` as ${connection.googleAccountEmail}` : ''}
              {connection.needsReconnect ? ' · reconnect required for current permissions' : ''}</> : known.connection === 'loading' ? 'Checking the connection…' : 'The connection could not be checked'}
            </div>
          </div>
          {known.connection === 'ready' && <span style={connection.connected && !connection.needsReconnect ? okPill : warnPill}>
            {connection.connected && !connection.needsReconnect ? 'READY' : 'ACTION NEEDED'}
          </span>}
        </div>
        {connection.missingScopes?.length > 0 && (
          <p style={{ fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-warning-text)' }}>
            Reconnect once, so MathMaster may also add topics and materials to Google Classroom.
          </p>
        )}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          <button style={secondary} disabled={busy} onClick={() => run(async () => {
            const value = await getGoogleClassroomDiagnostics();
            setDiagnostics(value);
            setStatus(value.ok ? 'Server configuration passed.' : '');
            if (!value.ok) setError((value.problems || []).join(' '));
          })}>Connection Check</button>
          <button style={primary} disabled={busy} onClick={handleConnect}>
            {connection.connected ? 'Reconnect Google Classroom' : 'Connect Google Classroom'}
          </button>
          <button style={secondary} disabled={busy || !connection.connected} onClick={handleLoadCourses}>Load Active Courses</button>
        </div>
        {diagnostics && (
          <div style={{ marginTop: 10, fontSize: 'calc(12 * var(--mm-px))', color: diagnostics.ok ? 'var(--mm-success-text)' : 'var(--mm-error-text)' }}>
            {diagnostics.ok ? 'OAuth configuration, Firestore and launch-link configuration passed.' : (diagnostics.problems || []).join(' ')}
          </div>
        )}
      </section>

      {courses.length > 0 && (
        <section style={card}>
          <h3 style={sectionTitle}>2. Map Google Classroom courses to MathMaster classes</h3>
          <p style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>
            This mapping is the guardrail that keeps Algebra I students, assignments and grades out of an Algebra II Classroom.
          </p>
          <div style={{ display: 'grid', gap: 10 }}>
            {mappedCourseCards.map(({ course, mapping }) => (
              // A row that wraps: the course, its class and its pill side by side where they fit, as the two equal
              // columns they were, and one under another on a phone, where those columns ran 170px and more past the
              // card and the screen's edge (the connected screen's first audit, the November build's section 6).
              <div key={course.id} style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                <div style={{ flex: '1 1 0', minWidth: 'min(100%, 220px)' }}>
                  <strong>{course.name}</strong>
                  <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>{[course.section, course.room].filter(Boolean).join(' · ')}</div>
                </div>
                {/* The chooser in a box of its own, so that the course and it share the row equally (its padding
                    would count against it). Named by the course it maps: the row's words are the course's. */}
                <div style={{ flex: '1 1 0', minWidth: 'min(100%, 240px)' }}>
                  <select
                    style={{ ...input, display: 'block' }}
                    aria-label={`MathMaster class for ${courseLabel(course)}`}
                    value={mapping?.classId || ''}
                    onChange={(event) => handleSaveMapping(course, event.target.value)}
                    disabled={busy}
                  >
                    <option value="">Choose MathMaster class…</option>
                    {classes.map((record) => (
                      <option key={classIdOf(record)} value={classIdOf(record)}>
                        {classNameOf(record)}{classPeriodOf(record) ? ` · ${classPeriodOf(record)}` : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <span style={mapping ? okPill : warnPill}>{mapping ? 'MAPPED' : 'NOT MAPPED'}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {courses.length > 0 && (
        <section style={card}>
          <h3 style={sectionTitle}>3. Link the Google roster, so grades can be sent</h3>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'end', marginTop: 12 }}>
            <div style={{ flex: '1 1 320px' }}>
              <label style={label} htmlFor="classroom-roster-course">Google Classroom course</label>
              <select id="classroom-roster-course" style={input} value={rosterCourseId} onChange={(event) => { setRosterCourseId(event.target.value); setRoster([]); setRosterLinks([]); setManualMatches({}); setIdentityRows([]); setIdentityRejected([]); }} disabled={busy}>
                <option value="">Choose a course…</option>
                {courses.map((course) => <option key={course.id} value={course.id}>{courseLabel(course)}</option>)}
              </select>
            </div>
            <button style={secondary} disabled={busy || !rosterCourseId} onClick={handleImportRoster}>Import Roster</button>
            <button style={primary} disabled={busy || !matchPlan.some((m) => m.status === 'exact-email')} onClick={handleAutoLink}>
              Auto-link exact emails
            </button>
          </div>
          {rosterCourseId && !rosterMapping && <p style={{ color: 'var(--mm-error-text)', fontSize: 'calc(12 * var(--mm-px))' }}>Map this course to a MathMaster class first.</p>}
          {rosterCourseId && rosterMapping && (
            <div style={{ marginTop: 12, padding: 12, border: '1px solid var(--mm-border)', borderRadius: 10, background: 'var(--mm-surface-sunken)' }}>
              {/* The list's title, in the same bold, is its field's label: the field was named only by its example rows.
                  It titles the box's buttons too, so it is a heading of its own as well. */}
              <h4 style={boxTitle}><label htmlFor="classroom-identity-list" style={{ fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700 }}>ID-only students: paste an identity list (optional)</label></h4>
              <p style={{ margin: '6px 0 9px', color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.45 }}>
                Google already supplies the name, school email, and Google user ID shown below. If MathMaster only knows district IDs,
                paste one student per line as <code>ID, Name, Email</code> or <code>ID, Name</code>. You can copy rows from a spreadsheet
                or have an AI convert a roster picture into that text first. MathMaster only links students after teacher confirmation.
              </p>
              <textarea
                id="classroom-identity-list"
                value={identityText}
                onChange={(event) => setIdentityText(event.target.value)}
                placeholder={'123456, Marlowe Exampleton, marlowe.exampleton@school.example\n123457, Briar Samplewood'}
                rows={5}
                style={{ ...input, resize: 'vertical', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
              />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                <button type="button" style={secondary} disabled={busy || !identityText.trim()} onClick={handleApplyIdentityBridge}>Apply ID/name list</button>
                <button type="button" style={primary} disabled={busy || !matchPlan.some((item) => ['exact-email', 'exact-name'].includes(item.status) && item.suggestedStudent)} onClick={handleLinkSuggested}>Link unique suggestions</button>
                {(identityRows.length > 0 || identityRejected.length > 0) && (
                  <button type="button" style={secondary} disabled={busy} onClick={() => { setIdentityText(''); setIdentityRows([]); setIdentityRejected([]); setManualMatches({}); }}>Clear list</button>
                )}
              </div>
              {identityRows.length > 0 && <div style={{ marginTop: 7, color: 'var(--mm-success-text)', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800 }}>{identityRows.length} MathMaster ID{identityRows.length === 1 ? '' : 's'} enriched for matching.</div>}
              {identityRejected.length > 0 && <div style={{ marginTop: 7, color: 'var(--mm-error-text)', fontSize: 'calc(12 * var(--mm-px))' }}>{identityRejected.length} pasted row{identityRejected.length === 1 ? '' : 's'} could not be used for this mapped class.</div>}
            </div>
          )}
          {matchPlan.length > 0 && (
            <>
              <p style={{ margin: '12px 0 0', color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.45 }}>
                Confirming a link copies the Google Classroom name and school email onto that MathMaster ID. MathMaster then shows that name, and sends that student's grades to that Google account.
              </p>
              <datalist id="mathmaster-roster-id-options">
                {identityAugmentedStudents.map((student) => <option key={student.id} value={student.id}>{mathMasterStudentLabel(student)} · ID {student.id}</option>)}
              </datalist>
              <div role="region" aria-label="Google Classroom roster matches" tabIndex={0} style={{ overflowX: 'auto', marginTop: 12 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'calc(13 * var(--mm-px))' }}>
                <thead><tr style={{ textAlign: 'left', color: 'var(--mm-text-muted)' }}>
                  <th style={{ padding: 8 }}>Google Classroom</th><th id="classroom-roster-match-column" style={{ padding: 8 }}>MathMaster match</th><th style={{ padding: 8 }}>Match</th><th style={{ position: 'relative' }}><span className="mm-visually-hidden">Actions</span></th>
                </tr></thead>
                <tbody>
                  {matchPlan.map((item, index) => {
                    const google = item.classroomStudent;
                    // A row's ID box is named by what labels it on screen: its column and its Classroom student (the
                    // name, or the email when Google has no name). Its placeholder was its only name.
                    const rowId = `classroom-roster-${index}`;
                    const linked = rosterLinkByGoogleUserId.get(String(google.googleUserId));
                    const selected = manualMatches[google.googleUserId] || linked?.studentId || item.suggestedStudent?.id || '';
                    const alreadyLinked = Boolean(linked && String(linked.studentId) === String(selected));
                    // The row's button says what it does, and is named by its row as well: the words on it, then the
                    // Classroom student it links, as the row and the status after it name them. Every row's button was
                    // named "Confirm link" alone (WCAG 2.4.6; 2.5.3, the visible words first).
                    const linkWords = linked && !alreadyLinked ? 'Change link' : alreadyLinked ? 'Linked' : 'Confirm link';
                    const linkName = `${linkWords} for ${google.name || google.email || 'this Classroom student'}`;
                    return (
                      <tr key={google.googleUserId} style={{ borderTop: '1px solid var(--mm-border-soft)' }}>
                        <td style={{ padding: 8 }}>
                          <strong id={`${rowId}-name`}>{google.name}</strong>
                          <div id={`${rowId}-email`} style={{ color: 'var(--mm-text-muted)' }}>{google.email}</div>
                          <div style={{ color: 'var(--mm-text-subtle)', fontSize: 'calc(11 * var(--mm-px))' }}>Google ID {google.googleUserId}</div>
                        </td>
                        <td style={{ padding: 8, minWidth: 220 }}>
                          <input
                            list="mathmaster-roster-id-options"
                            aria-labelledby={`classroom-roster-match-column ${rowId}-${google.name ? 'name' : 'email'}`}
                            style={input}
                            value={selected}
                            placeholder="Type MathMaster ID…"
                            onChange={(event) => setManualMatches((current) => ({ ...current, [google.googleUserId]: event.target.value.trim() }))}
                          />
                          <div style={{ marginTop: 4, color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))' }}>
                            {selected
                              ? (identityAugmentedStudents.find((student) => String(student.id) === String(selected))
                                ? mathMasterStudentLabel(identityAugmentedStudents.find((student) => String(student.id) === String(selected)))
                                : 'ID must belong to the mapped class')
                              : 'Type or choose the exact district/MathMaster ID.'}
                          </div>
                        </td>
                        <td style={{ padding: 8 }}>
                          <span style={alreadyLinked ? okPill : item.status === 'exact-email' ? okPill : item.status === 'exact-name' ? warnPill : item.status === 'ambiguous' ? warnPill : badPill}>
                            {alreadyLinked ? 'LINKED' : item.status === 'exact-email' ? 'EXACT EMAIL' : item.status === 'exact-name' ? 'NAME — REVIEW' : item.status === 'ambiguous' ? 'AMBIGUOUS' : 'NO MATCH'}
                          </span>
                          {linked && <div style={{ marginTop: 4, color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))' }}>Current ID {linked.studentId}</div>}
                        </td>
                        <td style={{ padding: 8 }}>
                          <button
                            style={secondary}
                            aria-label={linkName}
                            disabled={busy || !selected || alreadyLinked}
                            onClick={() => handleLinkOne(item)}
                          >
                            {linkWords}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              </div>
            </>
          )}
        </section>
      )}

      {courses.length > 0 && (
        <section style={card}>
          <h3 style={sectionTitle}>4. Classroom destinations and organization</h3>
          <p style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>Choose where the next assignment/material should go. Mapped courses are safer than “select all.”</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {courses.map((course) => {
              const selected = selectedCourseIds.includes(String(course.id));
              const mapping = mappingByCourse.get(String(course.id));
              // At least 220px of course, as always, but never wider than the card: at 320px it ran 11px past it.
              return (
                <label key={course.id} style={{ border: selected ? '2px solid #1a73e8' : '1px solid var(--mm-border)', borderRadius: 8, padding: '9px 11px', minWidth: 'min(220px, 100% - 26px)' }}>
                  <input type="checkbox" checked={selected} onChange={() => toggleCourse(course.id)} />{' '}
                  <strong>{course.name}</strong>
                  <div style={{ fontSize: 'calc(11 * var(--mm-px))', color: mapping ? 'var(--mm-success-text)' : 'var(--mm-error-text)', marginLeft: 18 }}>{mapping ? `→ ${classNameOf(classById.get(String(mapping.classId)))}` : 'Not mapped'}</div>
                </label>
              );
            })}
          </div>
          {/* A row that wraps: the topics' box and its button side by side, the box taking what the button leaves, as
              the two columns did, and the button under the box where the box would be narrower than the 220px the
              screen's other fields keep. At 320px the button's column left the box about 45px. */}
          <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end' }}>
            <div style={{ flex: '1 1 0', minWidth: 'min(100%, 220px)' }}>
              <label style={label} htmlFor="classroom-topic-names">Topic names, one per line</label>
              <textarea id="classroom-topic-names" style={{ ...input, minHeight: 90 }} value={topicNamesText} onChange={(e) => setTopicNamesText(e.target.value)} placeholder="Module 1 • Functions&#10;Module 2 • Linear Functions" />
            </div>
            <button style={secondary} disabled={busy} onClick={handleCreateTopics}>Create / ensure topics</button>
          </div>
          <details style={{ marginTop: 12 }}>
            <summary style={{ cursor: 'pointer', fontWeight: 800 }}>Smart organization plan from the MathMaster library</summary>
            <div style={{ marginTop: 8, display: 'grid', gap: 6 }}>
              {topicPlan.slice(0, 40).map((entry) => (
                <div key={entry.topic} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'calc(12 * var(--mm-px))' }}>
                  <span>{entry.topic}</span><span>{entry.count} assignment{entry.count === 1 ? '' : 's'}</span>
                </div>
              ))}
            </div>
            <button style={{ ...secondary, marginTop: 10 }} onClick={() => setTopicNamesText(topicPlan.map((entry) => entry.topic).join('\n'))}>Use this topic plan</button>
          </details>
        </section>
      )}

      {courses.length > 0 && (
        <section style={card}>
          <h3 style={sectionTitle}>5. Publish a MathMaster assignment</h3>
          <div style={{ marginTop: 12 }}>
            <label style={label} htmlFor="classroom-assignment">MathMaster assignment</label>
            <select id="classroom-assignment" style={input} value={assignmentId} onChange={(e) => handleAssignmentChange(e.target.value)}>
              <option value="">Choose an assignment…</option>
              {assignments.map((assignment) => (
                <option key={assignment.id} value={assignment.id}>
                  {assignment.title}{isLibraryAssignment(assignment) ? ' — library / not assigned' : ''}
                </option>
              ))}
            </select>
          </div>
          {selectedAssignment && (selectedAssignment.classroomPackage || selectedAssignment.lessonResources?.notesPdf) && (() => {
            const notes = notesPdfSummary(selectedAssignment.lessonResources?.notesPdf || {});
            return (
              <div style={{ marginTop: 10, padding: '10px 12px', borderRadius: 9, background: 'var(--mm-primary-subtle)', border: '1px solid var(--mm-tint-border)', fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.5 }}>
                <strong style={{ color: 'var(--mm-primary-text)' }}>AI-prepared publishing package</strong>
                <div>Topic: {topicName || selectedAssignment.classroomPackage?.topic?.name || 'MathMaster will infer it'}</div>
                <div>Classroom instructions: {selectedAssignment.classroomPackage?.assignmentPost?.instructions ? 'prepared' : 'MathMaster default'}</div>
                <div>Student notes PDF: {notes.enabled ? `${notes.title || 'prepared'} · ${notes.targetPages} page target · ${notes.sectionCount} section${notes.sectionCount === 1 ? '' : 's'}` : 'not requested'}</div>
                <div>Destination courses are selected automatically from the assignment's MathMaster class periods and your saved class mappings.</div>
              </div>
            );
          })()}
          {/* Two equal columns where two fit, else one: two fixed ones ran past the card on a phone. */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 10, marginTop: 10 }}>
            <div>
              <label style={label} htmlFor="classroom-topic-style">Name Classroom topics</label>
              <select
                id="classroom-topic-style"
                style={input}
                value={topicStyle}
                onChange={(e) => {
                  const next = e.target.value;
                  setTopicStyle(next);
                  chooseTeacherTopicStyle({ db, uid: teacherUid, style: next });
                  if (selectedAssignment) setTopicName(topicForAssignment(selectedAssignment, next));
                }}
              >
                {CLASSROOM_TOPIC_STYLE_OPTIONS.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
              </select>
              <label style={{ ...label, marginTop: 8 }} htmlFor="classroom-topic-name">Classroom topic</label>
              <input id="classroom-topic-name" style={input} value={topicName} onChange={(e) => setTopicName(e.target.value)} />
              {topicStyle !== 'module' && (
                <div style={{ fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-muted)', marginTop: 4 }}>
                  The week students first see the post: its scheduled release, otherwise today. Classroom lists the newest topic first.
                </div>
              )}
            </div>
            <div>
              <label style={label} htmlFor="classroom-resource-mode">Notes/material delivery</label>
              <select id="classroom-resource-mode" style={input} value={resourceMode} onChange={(e) => setResourceMode(e.target.value)}>
                <option value="separate">Separate Notes & Resources post (recommended)</option>
                <option value="attach">Attach links inside the graded assignment post</option>
                <option value="none">Do not publish a resources post</option>
              </select>
            </div>
          </div>
          <div style={{ marginTop: 10 }}>
            <label style={label} htmlFor="classroom-instructions">Student instructions</label>
            <textarea id="classroom-instructions" style={{ ...input, minHeight: 80 }} value={instructions} onChange={(e) => setInstructions(e.target.value)} />
          </div>
          {/* A group named by its heading: the label above the links named nothing, since it is no one field's. */}
          <div role="group" aria-labelledby="classroom-resource-links" style={{ marginTop: 10 }}>
            <div id="classroom-resource-links" style={label}>Links / notes / resources</div>
            {materials.map((material, index) => (
              // Each of a link's two fields under a label of its own. They were named only by their placeholders, which
              // go once a field holds text: "Title" is the label now, and "https://…" stays as the link's example.
              <div key={index} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8, marginBottom: 7 }}>
                <div>
                  <label style={label} htmlFor={`classroom-resource-link-${index}-title`}>Title</label>
                  <input id={`classroom-resource-link-${index}-title`} style={input} value={material.title} onChange={(e) => setMaterials((current) => current.map((item, i) => i === index ? { ...item, title: e.target.value } : item))} />
                </div>
                <div>
                  <label style={label} htmlFor={`classroom-resource-link-${index}-url`}>Link</label>
                  <input id={`classroom-resource-link-${index}-url`} style={input} placeholder="https://…" value={material.url} onChange={(e) => setMaterials((current) => current.map((item, i) => i === index ? { ...item, url: e.target.value } : item))} />
                </div>
              </div>
            ))}
            <button style={secondary} onClick={() => setMaterials((current) => [...current, { title: '', url: '' }])}>+ Add resource link</button>
          </div>
          {selectedAssignment && (
            // The grade's checkboxes are a group named by the title above them, which named nothing (WCAG 1.3.1), as the
            // links' fields are by theirs.
            <div role="group" aria-labelledby="classroom-grade-represents" style={{ marginTop: 12, padding: '12px 14px', border: '1px solid var(--mm-border)', borderRadius: 10, background: 'var(--mm-surface-sunken)' }}>
              <div id="classroom-grade-represents" style={{ ...label, marginBottom: 8 }}>Google Classroom grade represents</div>
              <ClassroomSectionGradeSelector
                assignment={selectedAssignment}
                selectedKeys={selectedClassroomSectionKeys}
                onChange={setSelectedClassroomSectionKeys}
              />
            </div>
          )}
          <button style={{ ...primary, marginTop: 12 }} disabled={busy || !selectedAssignment} onClick={handlePublishAssignment}>Publish assignment package</button>
          <div style={{ marginTop: 12, padding: '12px 14px', borderRadius: 10, background: 'var(--mm-warning-soft)', border: '2px solid #f9ab00', color: 'var(--mm-warning-text)' }}>
            <h4 style={boxTitle}>Post missing but MathMaster says it exists?</h4>
            <div style={{ marginTop: 5, fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.5 }}>
              Select the exact Google Classroom course(s) and grade target(s) above. The preview below is what Force NEW post will create. This intentionally bypasses duplicate protection. Your MathMaster assignment and student progress stay intact; from now on, each new post is where its section's grades go.
            </div>
            {selectedAssignment && (
              <ClassroomForceRepublishPreview
                assignment={selectedAssignment}
                selectedKeys={selectedClassroomSectionKeys}
                classroomTitle={selectedAssignment.classroomPackage?.assignmentPost?.title || selectedAssignment.title}
                instructions={instructions}
                selectedCourseNames={courses
                  .filter((course) => selectedCourseIds.includes(String(course.id)))
                  .map((course) => courseLabel(course))}
              />
            )}
            <button
              style={{ ...danger, marginTop: 10, background: 'var(--mm-surface)', borderColor: '#b06000', color: 'var(--mm-warning-text)' }}
              disabled={busy || !selectedAssignment || !selectedCourseIds.length}
              onClick={handleForceRepublish}
            >
              Force NEW post to selected Classroom{selectedCourseIds.length === 1 ? '' : 's'}
            </button>
          </div>
        </section>
      )}

      {courses.length > 0 && (
        <section style={card}>
          <h3 style={sectionTitle}>6. Publish a standalone notes/material post</h3>
          {/* Each field under a label of its own: their placeholders were their only names, and the title's never shows,
              since it always holds one. The description's label is its placeholder's words; the title keeps its example. */}
          <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
            <div>
              <label style={label} htmlFor="classroom-material-title">Title</label>
              <input id="classroom-material-title" style={input} value={materialTitle} onChange={(e) => setMaterialTitle(e.target.value)} placeholder="Lesson 3 — Notes & Resources" />
            </div>
            <div>
              <label style={label} htmlFor="classroom-material-description">What students should know about these resources</label>
              <textarea id="classroom-material-description" style={{ ...input, minHeight: 70 }} value={materialDescription} onChange={(e) => setMaterialDescription(e.target.value)} />
            </div>
          </div>
          <button style={{ ...primary, marginTop: 10 }} disabled={busy} onClick={handlePublishMaterial}>Publish material post</button>
        </section>
      )}

      {syncByAssignment.length > 0 && (
        <section style={card}>
          <h3 style={sectionTitle}>7. Published assignment health</h3>
          <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
            {syncByAssignment.map(({ assignment, sync }) => (
              // Each assignment's buttons are a group named by its title, the bold line that titles them: the buttons
              // read the same on every assignment.
              <div key={assignment.id} role="group" aria-labelledby={`classroom-health-${assignment.id}`} style={{ border: '1px solid var(--mm-border-soft)', borderRadius: 8, padding: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <span><strong id={`classroom-health-${assignment.id}`}>{assignment.title}</strong><div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>{sync.message}</div></span>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button style={secondary} disabled={busy} onClick={() => run(async () => {
                      const response = await repairClassroomAssignmentPublications({
                        assignmentId: assignment.id,
                      });
                      const summary = response?.summary || {};
                      const reposted = Number(summary.reposted || 0);
                      const healthy = Number(summary.healthy || 0);
                      const failed = Number(summary.failed || 0);
                      const queuedGrades = Number(summary.queuedGrades || 0);
                      setLinks((await listPublishedAssignments()).links || []);
                      applyGradeSyncResult(await listClassroomGradeSyncs());

                      if (reposted > 0) {
                        setStatus(
                          `Reposted ${reposted} missing Google Classroom assignment post${reposted === 1 ? '' : 's'} without changing the MathMaster assignment or student work. Checking ${queuedGrades} linked student grade record${queuedGrades === 1 ? '' : 's'} to send.`
                        );
                      } else if (healthy > 0 && failed === 0) {
                        setStatus(
                          `Google Classroom confirmed ${healthy} assignment post${healthy === 1 ? '' : 's'} still exist. Nothing needed reposting.`
                        );
                      }

                      if (failed > 0) {
                        const failures = (response?.results || [])
                          .filter((item) => ['failed', 'changed'].includes(item.status))
                          .map((item) => `${item.courseName || item.courseId}: ${item.error || 'repair failed'}`)
                          .join(' | ');
                        setError(
                          `Classroom repost check had ${failed} destination failure${failed === 1 ? '' : 's'}.`
                          + (failures ? ` ${failures}` : '')
                        );
                      }
                    })}>Check / repost missing assignment</button>

                    <button style={secondary} disabled={busy} onClick={() => run(async () => {
                      const inspection = await inspectClassroomPublication({
                        assignmentId: assignment.id,
                        repairAudience: true,
                      });
                      const summary = inspection?.summary || {};
                      const failed = Number(summary.failed || 0);
                      const rosterStudents = Number(summary.rosterStudents || 0);
                      if (failed) {
                        const details = (inspection?.results || [])
                          .filter((item) => item.status !== 'ok')
                          .map((item) => `${item.courseName || item.courseId}: ${item.error || item.status || 'check failed'}`)
                          .join(' | ');
                        throw new Error(
                          `Classroom publication check had ${failed} failure${failed === 1 ? '' : 's'}.`
                          + (details ? ` ${details}` : '')
                        );
                      }
                      setStatus(
                        rosterStudents > 0
                          ? `Google Classroom reports ${rosterStudents} enrolled student${rosterStudents === 1 ? '' : 's'}. The MathMaster post is assigned to ALL_STUDENTS.`
                          : 'Google Classroom reports 0 enrolled students for this destination. The post is set to ALL_STUDENTS, but students must first be enrolled in that Google Classroom course.'
                      );
                    })}>Check / repair students</button>

                    {sync.needsUpdate && <button style={secondary} disabled={busy} onClick={() => run(async () => {
                      await updateAssignmentClassroomPublications({ assignmentId: assignment.id });
                      setLinks((await listPublishedAssignments()).links || []);
                      setStatus('Google Classroom due date updated.');
                    })}>Update Classroom due date</button>}

                    <button style={danger} disabled={busy} onClick={() => {
                      const confirmed = window.confirm(
                        `Remove "${assignment.title}" and its linked Notes & Resources post from Google Classroom?\n\nThe MathMaster assignment, student work, and MathMaster grades will remain.`
                      );
                      if (!confirmed) return;
                      run(async () => {
                        const response = await removeAssignmentClassroomPackage({
                          assignmentId: assignment.id,
                        });
                        const failed = Number(response?.summary?.failed || 0);
                        if (failed) {
                          throw new Error(`Classroom removal finished with ${failed} failure${failed === 1 ? '' : 's'}.`);
                        }
                        setLinks((await listPublishedAssignments()).links || []);
                        applyGradeSyncResult(await listClassroomGradeSyncs());
                        setStatus('Removed the MathMaster-created assignment and Notes & Resources post from Google Classroom. The MathMaster assignment remains.');
                      });
                    }}>Remove from Classroom</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section style={card}>
        {/* Always here, connected or not, and not a step: no number. */}
        <h3 style={sectionTitle}>Grades sent to Google Classroom</h3>
        <p style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>
          MathMaster sends grades while students work, again at the due date, and a last time when the work is finished or closes for good. A grade that did not arrive is listed here.
        </p>
        {pushQueueWaiting > 0 && (
          <div role="status" style={{ margin: '0 0 12px', padding: '10px 12px', borderRadius: 9, background: 'var(--mm-primary-subtle)', border: '1px solid var(--mm-tint-border)', color: 'var(--mm-primary-text)', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800, lineHeight: 1.45 }}>
            {pushQueueWaiting} grade push{pushQueueWaiting === 1 ? '' : 'es'} waiting to send to Google Classroom. MathMaster sends them a minute's worth at a time to stay within Google's limit; refresh to see each result.
          </div>
        )}
        {retryableGradeSyncs.length > 0 && (
          <div style={{ margin: '0 0 12px', padding: '10px 12px', borderRadius: 9, background: 'var(--mm-error-bg)', border: '1px solid var(--mm-error-border-soft)' }}>
            <h4 style={{ ...boxTitle, color: 'var(--mm-error-text)', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900 }}>
              {retryableGradeSyncs.length} grade{retryableGradeSyncs.length === 1 ? '' : 's'} did not reach Google Classroom and can be retried now.
            </h4>
            <div style={{ marginTop: 4, color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.45 }}>
              Rows marked Needs roster link are intentionally excluded until the student is linked to Google Classroom.
            </div>
            <button
              type="button"
              style={{ ...secondary, marginTop: 8, borderColor: '#a50e0e', color: 'var(--mm-error-text)', background: 'var(--mm-surface)' }}
              disabled={busy}
              onClick={() => run(async () => {
                // One call: the server queues every failed push this teacher
                // owns, and sends them a minute's worth at a time.
                const result = await retryAllClassroomGradeSyncs();
                applyGradeSyncResult(await listClassroomGradeSyncs());
                setStatus(`Queued ${result.queued} student grade${result.queued === 1 ? '' : 's'} (${result.failedRows} had not arrived) to send to Google Classroom again. MathMaster sends them a minute's worth at a time to stay within Google's limit, so a large batch takes several minutes.`);
              })}
            >
              Retry all eligible failures
            </button>
          </div>
        )}
        {selectedAssignment && (
          <div style={{ margin: '0 0 12px', padding: '10px 12px', borderRadius: 9, background: 'var(--mm-primary-subtle)', border: '1px solid var(--mm-tint-border)' }}>
            <h4 style={{ ...boxTitle, color: 'var(--mm-primary-text)', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900 }}>
              Regrade an assignment that is already closed
            </h4>
            <div style={{ marginTop: 4, color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.45 }}>
              This independently recalculates your published section grades from canonical saved MathMaster work and repairs stale or false-zero Classroom columns. A column Classroom already holds is left as it is; use a row's Recalculate &amp; resend to send one again. Students do not need to reopen or redo the assignment.
            </div>
            {reconcileRunSummaryText(reconcileRunForAssignment(reconcileRuns, selectedAssignment.id)) && (
              <div role="status" style={{ marginTop: 6, color: 'var(--mm-primary-text)', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800, lineHeight: 1.45 }}>
                {reconcileRunSummaryText(reconcileRunForAssignment(reconcileRuns, selectedAssignment.id))}
                <span style={{ fontWeight: 400, color: 'var(--mm-text-muted)' }}> Counted in grade columns; refresh to update.</span>
              </div>
            )}
            <button
              type="button"
              style={{ ...secondary, marginTop: 8, borderColor: '#1a73e8', color: 'var(--mm-primary-text)', background: 'var(--mm-surface)' }}
              disabled={busy}
              onClick={() => {
                const confirmed = window.confirm(
                  `Reconcile section grades for "${selectedAssignment?.title || 'this assignment'}"?\n\nThis will update your existing Google Classroom section columns that differ from each student's saved MathMaster work. It will not create posts, change student work, or touch another teacher's columns.`
                );
                if (!confirmed) return;
                run(async () => {
                  const result = await reconcileClassroomSectionGrades({
                    assignmentId: selectedAssignment.id,
                  });
                  applyGradeSyncResult(await listClassroomGradeSyncs());
                  setStatus(`Queued section-grade reconciliation for ${result.queuedStudents} student${result.queuedStudents === 1 ? '' : 's'} across ${result.publications} preserved Classroom publication${result.publications === 1 ? '' : 's'}. MathMaster sends them a minute's worth at a time to stay within Google's limit; refresh to see what the run repaired. Their saved MathMaster work remains unchanged.`);
                });
              }}
            >
              Reconcile section grades
            </button>
          </div>
        )}
        {gradeSyncs.length === 0 ? (
          <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>{known.grades === 'loading' ? 'Checking the grades sent…' : known.grades === 'failed' ? 'The grades sent could not be read.' : 'No grades have been sent yet.'}</div>
        ) : (
          <div role="region" aria-label="Recent grade syncs to Google Classroom" tabIndex={0} style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'calc(12 * var(--mm-px))' }}>
              <thead><tr style={{ textAlign: 'left', color: 'var(--mm-text-muted)' }}>
                <th style={{ padding: 7 }}>Student</th><th style={{ padding: 7 }}>Assignment</th><th style={{ padding: 7 }}>Course</th><th style={{ padding: 7 }}>Grade / progress</th><th style={{ padding: 7 }}>Stage</th><th style={{ padding: 7 }}>Status</th><th style={{ position: 'relative' }}><span className="mm-visually-hidden">Actions</span></th>
              </tr></thead>
              <tbody>
                {gradeSyncs.slice(0, 100).map((sync) => {
                  const studentDisplay = gradeSyncStudentDisplay(sync, students);
                  const statusLabel = sync.status === 'skipped-unlinked'
                    ? 'Needs roster link'
                    : gradeSyncStatusLabel(sync);
                  return (
                    <tr key={sync.syncId || `${sync.publicationId}-${sync.studentId}`} style={{ borderTop: '1px solid var(--mm-border-soft)' }}>
                      <td style={{ padding: 7 }}>
                        <strong>{studentDisplay.name}</strong>
                        {studentDisplay.studentId && <div style={{ marginTop: 3, color: 'var(--mm-text-subtle)', fontSize: 'calc(10.5 * var(--mm-px))' }}>ID {studentDisplay.studentId}</div>}
                      </td>
                      <td style={{ padding: 7 }}>{sync.assignmentId}</td>
                      <td style={{ padding: 7 }}>{sync.courseId}</td>
                      <td style={{ padding: 7 }}>
                        <strong>{sync.grade ?? '—'}{sync.grade != null ? '%' : ''}</strong>
                        {Number.isFinite(Number(sync.attempted)) && Number.isFinite(Number(sync.total)) && (
                          <div style={{ marginTop: 3, color: 'var(--mm-text-muted)' }}>{sync.attempted}/{sync.total} attempted{sync.creditOnAttempted != null ? ` · ${sync.creditOnAttempted}% on attempted` : ''}</div>
                        )}
                      </td>
                      <td style={{ padding: 7 }}>
                        <span style={sync.isFinal ? okPill : warnPill}>
                          {sync.isFinal ? 'FINAL' : String(sync.stage || 'progress').replaceAll('-', ' ').toUpperCase()}
                        </span>
                        <div style={{ marginTop: 4, color: sync.studentVisible ? 'var(--mm-success-text)' : 'var(--mm-text-muted)', fontSize: 'calc(10.5 * var(--mm-px))', fontWeight: 900 }}>
                          {sync.studentVisible ? 'RELEASED TO STUDENT' : 'TEACHER DRAFT'}
                        </div>
                      </td>
                      <td style={{ padding: 7 }}>
                        <span style={sync.status === 'synced' && !sync.queued ? okPill : sync.queued || sync.status?.startsWith('skipped') || ['recovery-held', 'rate-limited', 'graded-not-returned'].includes(sync.status) ? warnPill : badPill}>{statusLabel}</span>
                        {gradeSyncErrorText(sync) && (
                          <div style={{ marginTop: 4, maxWidth: 260, color: 'var(--mm-text-muted)', fontSize: 'calc(10.5 * var(--mm-px))', lineHeight: 1.35, overflowWrap: 'anywhere' }}>{gradeSyncErrorText(sync)}</div>
                        )}
                      </td>
                      <td style={{ padding: 7 }}>
                        {sync.status === 'skipped-unlinked' ? (
                          <span style={{ color: 'var(--mm-warning-text)', fontSize: 'calc(11 * var(--mm-px))', fontWeight: 800 }}>Link roster first</span>
                        ) : sync.queued || sync.status === 'rate-limited' ? (
                          <span style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))', fontWeight: 800 }}>Sends automatically</span>
                        ) : sync.publicationId && sync.assignmentId && sync.studentId ? (
                          <button style={secondary} disabled={busy} onClick={() => run(async () => {
                            await retryClassroomGradeSync({
                              publicationId: sync.publicationId,
                              studentId: sync.studentId,
                              assignmentId: sync.assignmentId,
                            });
                            setStatus(sync.status === 'synced'
                              ? 'Grade recalculation and resend queued from the student\'s saved MathMaster work.'
                              : 'Grade retry queued. It goes to Google Classroom within a minute or two.');
                          })}>{sync.status === 'synced' ? 'Recalculate & resend' : 'Retry'}</button>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p style={{ color: 'var(--mm-text-subtle)', fontSize: 'calc(11 * var(--mm-px))', margin: 0 }}>
        Signed in as {teacherEmail || 'teacher'}. Each teacher connects their own Google account.
      </p>
    </div>
  );
}
