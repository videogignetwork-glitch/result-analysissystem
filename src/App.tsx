/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { DashboardLayout } from './layouts/DashboardLayout';
import { AdminDashboard } from './pages/AdminDashboard';
import { TeacherDashboard } from './pages/TeacherDashboard';
import { StudentDashboard } from './pages/StudentDashboard';
import { Award } from 'lucide-react';

const MainAppContent: React.FC = () => {
  const {
    user,
    role,
    loading,
    isAuthenticated,
    currentUser
  } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  // Add debug logs
  console.log("APP STATE", {
    user,
    currentUser,
    role,
    isAuthenticated,
    loading
  });

  // Reset tab selection whenever role privileges change
  useEffect(() => {
    setActiveTab('dashboard');
  }, [role]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-gray-950 flex flex-col justify-center items-center p-4">
        <div className="relative mb-4">
          <div className="w-12 h-12 border-4 border-slate-900 border-t-transparent dark:border-sky-500 rounded-full animate-spin"></div>
          <Award className="absolute inset-0 m-auto text-slate-800 dark:text-sky-400 w-5 h-5 animate-pulse" />
        </div>
        <span className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400 font-mono">
          Decrypting Security Hash...
        </span>
      </div>
    );
  }

  // Authentication gate
  if (!isAuthenticated || !role) {
    return <Login />;
  }

  const renderActiveTabContent = () => {
    if (role === 'admin') {
      if (activeTab === 'dashboard' || activeTab === 'students' || activeTab === 'analytics') {
        return <AdminDashboard activeTab={activeTab} />;
      }
      if (activeTab === 'excel') {
        return <AdminDashboard activeTab="excel" />; // Excel is supported right on HOD panel
      }
    } else if (role === 'teacher') {
      return <TeacherDashboard activeTab={activeTab} />;
    } else if (role === 'student') {
      return <StudentDashboard activeTab={activeTab} />;
    }
    return (
      <div className="bg-white dark:bg-gray-900 border border-gray-100 p-8 rounded-3xl text-center text-gray-400">
        Feature sandbox in progress. Check back shortly.
      </div>
    );
  };

  return (
    <DashboardLayout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderActiveTabContent()}
    </DashboardLayout>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}
