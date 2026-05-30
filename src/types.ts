export interface Student {
  id?: string; // Document ID: e.g. [studentId]_[semester]
  studentId: string; // Roll number / Hall ticket number (unique per student)
  hallTicketNumber: string; // Hall ticket number (required)
  name: string;
  profileImage: string;
  gender: 'Male' | 'Female' | 'Other';
  branch: string;
  semester: number; // 1 to 8
  section: string; // A, B, C etc.
  phoneNumber: string;
  email: string;

  // Marks
  os?: number;
  dbms?: number;
  dm?: number;
  befa?: number;
  coi?: number;
  se?: number;
  nodejs?: number;

  totalMarks?: number;
  average?: number;
  sgpa?: number;
  cgpa?: number;
  passStatus?: 'Pass' | 'Fail';
  attendance?: number; // 0 to 100
  academicYear: string; // e.g., '2025-2026'
  remarks?: string;
  
  createdAt?: string;
  updatedAt?: string;
}

export interface Teacher {
  id?: string;
  uid: string;
  username: string; // os, dbms, dm, befa, coi, se, nodejs
  subject: string; // os, dbms, dm, befa, coi, se, nodejs
}

export interface Admin {
  id?: string;
  uid: string;
  username: string; // HOD
}

export interface Subject {
  code: string; // os, dbms, dm, befa, coi, se, nodejs
  name: string; // Operating Systems, Database Management Systems, etc.
}

export type AuthRole = 'admin' | 'teacher' | 'student';

export interface AuthContextType {
  user: any;
  role: AuthRole | null;
  teacherSubject: string | null; // Selected subject for teachers
  studentData: Student[] | null; // Matched student profiles
  loading: boolean;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  currentUser: any;
}
