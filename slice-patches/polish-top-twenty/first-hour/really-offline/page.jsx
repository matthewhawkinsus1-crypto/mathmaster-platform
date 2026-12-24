// The app's own contact form, its own save and its own live list (as TeacherWorkspace and useTeacherActionCenterData join them).
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import ParentContactCenter from '@app/src/components/teacher/ParentContactCenter.jsx';
import { recordParentContact, subscribeParentContacts } from '@app/src/platform/teacher/parentContactStore.js';
import '@app/src/index.css';
import { db } from './firebase.js';
const teacherEmail = 'teacher@example.test';
const students = [{ id: 's-1', displayName: 'Parker Adler', classId: 'c-1', classPeriod: 'Period 6' }, { id: 's-2', displayName: 'Greer Ashdown', classId: 'c-1', classPeriod: 'Period 6' }];
const classes = [{ classId: 'c-1', period: 'Period 6' }];
function Page() {
  const [contacts, setContacts] = useState([]);
  useEffect(() => subscribeParentContacts({ db, teacherEmail, onChange: setContacts, onError: (error) => console.error('list failed', error) }), []);
  return <ParentContactCenter students={students} classes={classes} contacts={contacts}
    onRecordContact={(contact) => recordParentContact({ db, teacherEmail, contact }).then((saved) => { window.answered = true; return saved; }, (error) => { window.refused = error.message; throw error; })} />;
}
createRoot(document.getElementById('root')).render(<Page />);
