// The app's own contact form, its own save and its own live list (as TeacherWorkspace and useTeacherActionCenterData join them).
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import ParentContactCenter from '@app/src/components/teacher/ParentContactCenter.jsx';
import { recordParentContact, subscribeParentContacts } from '@app/src/platform/teacher/parentContactStore.js';
import '@app/src/index.css';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from './firebase.js';
const teacherEmail = 'teacher@example.test';
const known = [{ id: 's-1', displayName: 'Parker Adler', classId: 'c-1', classPeriod: 'Period 6' }, { id: 's-2', displayName: 'Greer Ashdown', classId: 'c-1', classPeriod: 'Period 6' }];
const classes = [{ classId: 'c-1', period: 'Period 6' }, { classId: 'c-9', period: 'Period 2' }];
function Page() {
  const [contacts, setContacts] = useState([]);
  // The list of students is live on this screen (screenScopes.js, useTeacherRosterData.js); with nothing from the server yet, the made-up two.
  const [students, setStudents] = useState(known);
  useEffect(() => onSnapshot(query(collection(db, 'grades'), where('assignedTeacherEmail', '==', teacherEmail)), (list) => { if (!list.metadata.fromCache) setStudents(known.flatMap((one) => { const now = list.docs.find((entry) => entry.id === one.id); return now ? [{ ...one, classId: now.data().classId }] : []; })); }), []);
  useEffect(() => subscribeParentContacts({ db, teacherEmail, onChange: setContacts, onError: (error) => console.error('list failed', error) }), []);
  return <ParentContactCenter students={students} classes={classes} contacts={contacts}
    onRecordContact={(contact) => recordParentContact({ db, teacherEmail, contact }).then((saved) => { window.answered = true; return saved; }, (error) => { window.refused = error.message; throw error; })} />;
}
createRoot(document.getElementById('root')).render(<Page />);
