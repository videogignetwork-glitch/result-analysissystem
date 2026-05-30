import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LogOut, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  LayoutDashboard, 
  Award, 
  Users, 
  BookOpen, 
  Layers,
  GraduationCap
} from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ 
  children, 
  activeTab, 
  setActiveTab 
}) => {
  const { role, login, logout, user, teacherSubject, theme, setTheme } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getMenuLinks = () => {
    if (role === 'admin') {
      return [
        { id: 'dashboard', label: 'HOD Dashboard', icon: LayoutDashboard },
        { id: 'students', label: 'Students Directory', icon: Users },
        { id: 'analytics', label: 'Subject Analytics', icon: Award },
        { id: 'excel', label: 'Bulk Database Sync', icon: Layers }
      ];
    } else if (role === 'teacher') {
      return [
        { id: 'dashboard', label: 'Staff Dashboard', icon: LayoutDashboard },
        { id: 'marks', label: 'Marks Management', icon: BookOpen },
        { id: 'analytics', label: 'Subject Performance', icon: Award }
      ];
    } else if (role === 'student') {
      return [
        { id: 'dashboard', label: 'Student Profile', icon: LayoutDashboard },
        { id: 'reportCard', label: 'Official Transcript', icon: GraduationCap }
      ];
    }
    return [];
  };

  const getDisplayName = () => {
    if (role === 'admin') return 'HOD / Department Chair';
    if (role === 'teacher') return `${teacherSubject?.toUpperCase() || ''} Faculty`;
    if (role === 'student') return user?.email?.replace('student_', '').split('@')[0] || 'Candidate';
    return 'User';
  };

  const menuLinks = getMenuLinks();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-950 font-sans text-slate-800 dark:text-slate-100 flex transition-colors duration-200">
      
      {/* Off-canvas mobile menu */}
      <div className={`fixed inset-0 z-50 flex md:hidden transition-transform duration-300 ${
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}></div>
        
        <div className="relative flex flex-col w-64 max-w-xs bg-white dark:bg-gray-950 h-full p-5 border-r border-slate-100 dark:border-gray-800 shadow-xl">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <Award className="text-slate-900 dark:text-sky-500 w-6 h-6" />
              <strong className="text-base tracking-tight font-extrabold text-slate-900 dark:text-white uppercase">GradeProfile</strong>
            </div>
            <button onClick={() => setMobileMenuOpen(false)} className="p-1 rounded-lg text-gray-500">
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 space-y-1.5 overflow-y-auto">
            {menuLinks.map((link) => {
              const Icon = link.icon;
              return (
                <button
                  key={link.id}
                  onClick={() => {
                    setActiveTab(link.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition duration-150 ${
                    activeTab === link.id
                      ? 'bg-slate-900 text-white dark:bg-sky-600 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-gray-900/60'
                  }`}
                >
                  <Icon size={16} />
                  {link.label}
                </button>
              );
            })}
          </div>

          {/* Footer controls inside mobile sidebar */}
          <div className="border-t border-slate-100 dark:border-gray-800 pt-4 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-gray-800 flex items-center justify-center font-bold text-xs uppercase text-slate-800 dark:text-gray-200 border border-slate-200 dark:border-gray-700">
                {getDisplayName().substring(0, 2)}
              </div>
              <div className="truncate text-xs font-medium">
                <span className="block truncate font-bold text-gray-900 dark:text-white">{getDisplayName()}</span>
                <span className="block truncate text-[10px] text-gray-400 font-mono italic">{user?.email}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="flex-1 flex justify-center items-center p-2 rounded-lg bg-slate-50 dark:bg-gray-900 text-gray-500 border border-slate-100 dark:border-gray-800"
              >
                {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              </button>
              <button
                onClick={logout}
                className="flex-1 flex justify-center items-center p-2 rounded-lg bg-rose-50 dark:bg-rose-950/20 text-rose-500 border border-rose-100 dark:border-rose-950/40"
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main sidebar - Desktop */}
      <aside className="hidden md:flex md:flex-col md:w-64 bg-white dark:bg-gray-900 border-r border-slate-100 dark:border-gray-800 flex-shrink-0 transition-all duration-200">
        <div className="p-6 border-b border-slate-100 dark:border-gray-800 flex items-center gap-3">
          <span className="p-2 bg-slate-100 dark:bg-gray-800 text-slate-900 dark:text-sky-400 rounded-xl">
            <Award className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-sm font-extrabold text-slate-950 dark:text-white tracking-widest uppercase mb-0.5">GradeProfile</h1>
            <span className="text-[10px] font-medium text-gray-400 font-mono tracking-widest block">ANALYSIS SUITE</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuLinks.map((link) => {
            const Icon = link.icon;
            const isSelected = activeTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => setActiveTab(link.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[11px] font-bold tracking-wide transition-all duration-150 relative cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 dark:bg-sky-600 text-white shadow-md shadow-slate-100 dark:shadow-none translate-x-1'
                    : 'text-slate-600 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-gray-800/40 hover:text-slate-900 dark:hover:text-gray-200'
                }`}
              >
                <Icon size={15} className={`transition-all ${isSelected ? 'scale-110' : 'opacity-80'}`} />
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Desktop Sidebar Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-gray-800 space-y-3">
          <div className="flex items-center gap-2.5 p-1 bg-slate-50 dark:bg-gray-950/40 rounded-xl border border-slate-100 dark:border-gray-800/50">
            <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-gray-800 flex items-center justify-center font-bold text-xs uppercase text-slate-800 dark:text-sky-400 border border-slate-200 dark:border-gray-700 flex-shrink-0">
              {getDisplayName().slice(0, 2)}
            </div>
            <div className="truncate text-[11px] font-semibold leading-normal">
              <span className="block truncate font-bold text-slate-900 dark:text-white">{getDisplayName()}</span>
              <span className="block truncate text-[10px] text-gray-400 font-mono italic">{user?.email}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="flex-1 flex justify-center items-center py-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-gray-950/40 dark:hover:bg-gray-950 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 border border-slate-150 dark:border-gray-850 transition duration-150 cursor-pointer"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            </button>
            <button
              onClick={logout}
              className="flex-1 flex justify-center items-center py-2 rounded-xl bg-rose-50/50 hover:bg-rose-50 dark:bg-rose-950/10 dark:hover:bg-rose-950/30 text-rose-500 border border-rose-100/50 dark:border-rose-950/30 transition duration-150 cursor-pointer"
              title="Sign Out"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* Content wrapper */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-slate-100 dark:border-gray-800 px-6 py-4 flex items-center justify-between md:justify-end gap-4">
          <button 
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden p-2 rounded-xl bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-300"
          >
            <Menu size={18} />
          </button>
          
          <div className="flex items-center gap-4 text-xs font-medium">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-300 font-mono">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
              Live Sync Active
            </span>
            <span className="text-gray-400 font-mono">UT: {new Date().toLocaleDateString()}</span>
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden">
          <div className="max-w-7xl mx-auto p-6 md:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
