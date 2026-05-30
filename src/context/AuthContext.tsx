/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Student, AuthRole, AuthContextType } from '../types';
import { localDbService } from '../services/localDbService';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(() => {
    try {
      const localUser = localStorage.getItem('currentUser');
      return localUser ? JSON.parse(localUser) : null;
    } catch {
      return null;
    }
  });
  const [role, setRole] = useState<AuthRole | null>(() => {
    return localStorage.getItem('role') as AuthRole | null;
  });
  const [teacherSubject, setTeacherSubject] = useState<string | null>(() => {
    return localStorage.getItem('teacherSubject');
  });
  const [studentData, setStudentData] = useState<Student[] | null>(() => {
    try {
      const localStData = localStorage.getItem('studentData');
      return localStData ? JSON.parse(localStData) : null;
    } catch {
      return null;
    }
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('isAuthenticated') === 'true';
  });
  const [currentUser, setCurrentUser] = useState<any | null>(() => {
    try {
      const localUser = localStorage.getItem('currentUser');
      return localUser ? JSON.parse(localUser) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);
  const [theme, setThemeState] = useState<'light' | 'dark'>('light');

  // Load and apply theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    const currentTheme = savedTheme || 'light';
    setThemeState(currentTheme);
    if (currentTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const setTheme = (t: 'light' | 'dark') => {
    setThemeState(t);
    localStorage.setItem('theme', t);
    if (t === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  /**
   * Refreshes student session data from IndexedDB database dynamically if student is currently authorized.
   */
  const refreshStudentSession = async (studentId: string) => {
    try {
      const allStudents = await localDbService.getStudents();
      const matchedRecords = allStudents.filter(
        s => s.studentId.toLowerCase() === studentId.toLowerCase()
      );
      setStudentData(matchedRecords);
      localStorage.setItem('studentData', JSON.stringify(matchedRecords));
    } catch {
      // Fail-silent fallback
    }
  };

  useEffect(() => {
    // If logged in as student, refresh student stats dynamically on mount/reload
    if (isAuthenticated && role === 'student' && currentUser?.displayName) {
      // Find matching session roll numeric parameters and sync
      const matchedNamePart = currentUser.displayName;
      // Extract studentId from uid or state
      const uidParts = currentUser.uid?.split('_') || [];
      if (uidParts.length > 1 && uidParts[0] === 'student') {
        refreshStudentSession(uidParts[1]);
      }
    }
  }, [role, isAuthenticated]);

  const login = async (username: string, password: string) => {
    setLoading(true);
    const cleanUser = username.trim();
    const cleanPass = password.trim();

    try {
      // 1. Admin login verification
      if (cleanUser.toUpperCase() === 'HOD' && cleanPass === 'hhoodd123') {
        const email = 'hod@resultsystem.com';
        const roleSel = 'admin';
        const localUser = { uid: 'hod_local', email: email, displayName: 'HOD' };

        setIsAuthenticated(true);
        setCurrentUser(localUser);
        setUser(localUser);
        setRole(roleSel);
        setTeacherSubject(null);
        setStudentData(null);

        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('currentUser', JSON.stringify(localUser));
        localStorage.setItem('role', roleSel);
        localStorage.removeItem('teacherSubject');
        localStorage.removeItem('studentData');

        setLoading(false);
        return;
      }

      // 2. Teacher login verification
      const subjectsList = ['os', 'dbms', 'dm', 'befa', 'coi', 'se', 'nodejs'];
      const userLower = cleanUser.toLowerCase();
      if (subjectsList.includes(userLower) && cleanPass === `${userLower}123`) {
        const email = `teacher_${userLower}@resultsystem.com`;
        const roleSel = 'teacher';
        const localUser = { uid: `teacher_${userLower}_local`, email: email, displayName: userLower.toUpperCase() };

        setIsAuthenticated(true);
        setCurrentUser(localUser);
        setUser(localUser);
        setRole(roleSel);
        setTeacherSubject(userLower);
        setStudentData(null);

        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('currentUser', JSON.stringify(localUser));
        localStorage.setItem('role', roleSel);
        localStorage.setItem('teacherSubject', userLower);
        localStorage.removeItem('studentData');

        setLoading(false);
        return;
      }

      // 3. Student lookup in local IndexedDB database
      const allStudents = await localDbService.getStudents();
      
      let matchedStudent: Student | null = null;
      for (const st of allStudents) {
        if (
          st.studentId.trim().toLowerCase() === cleanUser.toLowerCase() &&
          st.hallTicketNumber.trim().toLowerCase() === cleanPass.toLowerCase()
        ) {
          matchedStudent = st;
          break;
        }
      }

      if (!matchedStudent) {
        throw new Error("Invalid Username or Password");
      }

      const email = `student_${(matchedStudent as Student).studentId}@resultsystem.com`;
      const roleSel = 'student';
      const localUser = { 
        uid: `student_${(matchedStudent as Student).studentId}_local`, 
        email: email, 
        displayName: (matchedStudent as Student).name 
      };

      const matchedRecords = allStudents.filter(
        s => s.studentId.trim().toLowerCase() === matchedStudent!.studentId.trim().toLowerCase()
      );

      setIsAuthenticated(true);
      setCurrentUser(localUser);
      setUser(localUser);
      setRole(roleSel);
      setTeacherSubject(null);
      setStudentData(matchedRecords);

      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('currentUser', JSON.stringify(localUser));
      localStorage.setItem('role', roleSel);
      localStorage.removeItem('teacherSubject');
      localStorage.setItem('studentData', JSON.stringify(matchedRecords));

      setLoading(false);

    } catch (error: any) {
      console.error("Offline Login failed: ", error);
      setLoading(false);
      throw new Error("Invalid Username or Password");
    }
  };

  const logout = async () => {
    setLoading(true);
    setUser(null);
    setIsAuthenticated(false);
    setCurrentUser(null);
    setRole(null);
    setTeacherSubject(null);
    setStudentData(null);
    
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('role');
    localStorage.removeItem('teacherSubject');
    localStorage.removeItem('studentData');
    
    setLoading(false);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      role, 
      teacherSubject, 
      studentData, 
      loading, 
      theme, 
      setTheme, 
      login, 
      logout,
      isAuthenticated,
      currentUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
