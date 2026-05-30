/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, ArrowLeft, RefreshCw, User, Shield, GraduationCap, BookOpen } from 'lucide-react';

export const AppHeader: React.FC = () => {
  const { role, currentUser, studentData, teacherSubject, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const handleBack = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Back navigation failed:", err);
    }
  };

  const handleSwitchUser = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Switch user request failed:", err);
    }
  };

  // Resolve Name & Display details for each privilege role
  const getUserDetails = () => {
    switch (role) {
      case 'admin':
        return {
          name: 'HOD',
          roleLabel: 'Admin',
          badgeColor: 'bg-rose-50 text-rose-700 dark:bg-rose-950/35 dark:text-rose-400 border border-rose-100 dark:border-rose-900/50',
          Icon: Shield
        };
      case 'teacher':
        return {
          name: `${teacherSubject?.toUpperCase() || ''}\u00a0Faculty`,
          roleLabel: 'Teacher',
          badgeColor: 'bg-sky-50 text-sky-700 dark:bg-sky-950/35 dark:text-sky-450 border border-sky-100 dark:border-sky-900/50',
          Icon: BookOpen
        };
      case 'student':
        const studentName = studentData && studentData[0] ? studentData[0].name : (currentUser?.displayName || 'Student');
        return {
          name: studentName,
          roleLabel: 'Student',
          badgeColor: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/35 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50',
          Icon: GraduationCap
        };
      default:
        return {
          name: currentUser?.displayName || 'Anonymous Candidate',
          roleLabel: 'User',
          badgeColor: 'bg-slate-100 text-slate-700 dark:bg-gray-800 dark:text-slate-400',
          Icon: User
        };
    }
  };

  const details = getUserDetails();
  const HeroIcon = details.Icon;

  return (
    <div className="w-full bg-white dark:bg-gray-900 border border-slate-100 dark:border-gray-800 rounded-3xl p-5 mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between shadow-xs select-none">
      
      {/* Left side: Avatar, User Name, Badge Role */}
      <div className="flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-gray-950 border border-slate-100 dark:border-gray-850/60 flex items-center justify-center text-slate-700 dark:text-sky-400 font-bold shrink-0 shadow-inner">
          <HeroIcon size={22} className="opacity-90" />
        </div>
        <div className="text-left">
          <h2 className="text-sm font-black tracking-tight text-slate-900 dark:text-white capitalize leading-tight">
            {details.name}
          </h2>
          <div className="flex items-center gap-2 mt-1">
            <span className={`inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-extrabold font-mono px-2 py-0.5 rounded-lg ${details.badgeColor}`}>
              Role: {details.roleLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Right side: Interactive navigation actions group */}
      <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
        
        {/* Switch User option (Only visible to admin) */}
        {role === 'admin' && (
          <button
            onClick={handleSwitchUser}
            className="flex items-center gap-1.5 px-3.5 py-2 text-[11px] font-bold tracking-wide uppercase font-mono rounded-xl border border-slate-200 hover:border-slate-350 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-800 dark:border-gray-800 dark:bg-gray-950/40 dark:hover:bg-gray-950 dark:text-slate-400 dark:hover:text-slate-200 transition-all duration-155 cursor-pointer shadow-xs active:scale-97"
            title="Switch User Account"
            id="btn-switch-user"
          >
            <RefreshCw size={12} className="opacity-90 animate-infinite" />
            <span className="hidden xs:inline">Switch User</span>
            <span className="xs:hidden">Switch</span>
          </button>
        )}

        {/* Back Button */}
        <button
          onClick={handleBack}
          className="flex items-center gap-1.5 px-3.5 py-2 text-[11px] font-bold tracking-wide uppercase font-mono rounded-xl border border-slate-200 hover:border-slate-350 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-800 dark:border-gray-800 dark:bg-gray-950/40 dark:hover:bg-gray-950 dark:text-slate-400 dark:hover:text-slate-200 transition-all duration-155 cursor-pointer shadow-xs active:scale-97"
          title="Back to Login Page"
          id="btn-back-to-login"
        >
          <ArrowLeft size={12} className="opacity-90" />
          <span>Back</span>
        </button>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 px-3.5 py-2 text-[11px] font-bold tracking-wide uppercase font-mono rounded-xl border border-rose-100 bg-rose-50 hover:bg-rose-100/80 text-rose-600 dark:border-rose-955 dark:bg-rose-950/20 dark:hover:bg-rose-950/45 dark:text-rose-400 transition-all duration-155 cursor-pointer shadow-xs active:scale-97"
          title="Sign Out Session"
          id="btn-logout"
        >
          <LogOut size={12} className="opacity-90" />
          <span>Logout</span>
        </button>

      </div>

    </div>
  );
};
