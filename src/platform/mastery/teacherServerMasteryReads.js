/*
 * THE TEACHER'S READ OF THE SERVER'S MASTERY RECORD (F4): the profiles of the
 * students this teacher is authorized for, in one query the rules already
 * allow (firestore.rules studentMasteryProfiles: authorizedTeacher(), hasAny on
 * authorizedTeacherEmails, written for this array-contains query). Loaded only
 * by the TEKS dashboard, a lazy screen: nothing is added to the first load.
 */
import { collection, getDocs, query, where } from 'firebase/firestore';
import { auth, db } from '../../firebase.js';

export const fetchTeacherServerMastery = async ({ email = auth?.currentUser?.email || '' } = {}) => {
  const teacherEmail = String(email || '').trim();
  if (!teacherEmail) return [];
  const snapshot = await getDocs(query(collection(db, 'studentMasteryProfiles'), where('authorizedTeacherEmails', 'array-contains', teacherEmail)));
  return snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
};
