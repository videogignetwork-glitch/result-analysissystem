import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Award, Lock, User, Eye, EyeOff, AlertTriangle, GraduationCap, Users, Settings } from 'lucide-react';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Please fill out both username and password fields.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      await login(username, password);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Login failed. Please verify credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-950 flex flex-col justify-center items-center p-4 md:p-8 transition-colors duration-200">
      
      {/* Container Card */}
      <div className="w-full max-w-4xl bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[550px]">
        
        {/* Left Side: Brand Visuals */}
        <div className="md:col-span-5 bg-slate-900 dark:bg-slate-950 p-8 flex flex-col justify-between text-white relative overflow-hidden">
          {/* Subtle Vector Backdrops */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-slate-800 dark:bg-gray-900 rounded-full blur-3xl opacity-30 mt-[-50px] mr-[-50px]"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-sky-500 rounded-full blur-3xl opacity-20 mb-[-50px] ml-[-50px]"></div>

          <div className="relative flex items-center gap-2 mb-8">
            <Award className="text-sky-400 w-8 h-8" />
            <span className="text-lg font-black tracking-widest uppercase">GRADEPROFILE</span>
          </div>

          <div className="relative my-auto space-y-4">
            <h2 className="text-xl md:text-2xl font-extrabold tracking-tight leading-snug">
              Semestral Result Analysis System
            </h2>
            <p className="text-xs text-gray-400 leading-relaxed max-w-sm">
              Real-time synchronization platform for grading analytics, individual student portfolios, and direct SheetJS bulk uploads.
            </p>
          </div>

          <div className="relative border-t border-slate-800 pt-6">
            <span className="block text-[10px] font-mono uppercase tracking-widest text-slate-500">POWERED BY</span>
            <span className="text-xs font-semibold text-gray-300">Google AI Studio Engine</span>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="md:col-span-7 p-8 md:p-12 flex flex-col justify-center bg-white dark:bg-gray-900">
          <div className="mb-6">
            <h3 className="text-xl font-bold tracking-tight text-gray-900 dark:text-white mb-1">Welcome back</h3>
            <p className="text-xs text-gray-500">Sign in with your educational role credentials.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 text-rose-800 dark:text-rose-400 rounded-xl flex items-start gap-2.5 text-xs">
                <AlertTriangle size={15} className="mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Username / Student ID</label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="e.g. HOD, os, or Student Roll No"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={loading}
                  className="w-full bg-slate-50 hover:bg-slate-100/55 focus:bg-white dark:bg-gray-950 dark:hover:bg-gray-950 dark:focus:bg-black border border-gray-200 dark:border-gray-800 rounded-xl py-2.5 pl-10 pr-4 text-xs font-semibold transition duration-200 outline-none focus:border-slate-800 dark:focus:border-sky-500 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Authentication Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="w-full bg-slate-50 hover:bg-slate-100/55 focus:bg-white dark:bg-gray-950 dark:hover:bg-gray-950 dark:focus:bg-black border border-gray-200 dark:border-gray-800 rounded-xl py-2.5 pl-10 pr-10 text-xs font-semibold transition duration-200 outline-none focus:border-slate-800 dark:focus:border-sky-500 text-gray-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0F172A] dark:bg-sky-600 dark:hover:bg-sky-700 hover:bg-slate-800 text-white rounded-xl py-3 text-xs font-bold tracking-widest transition duration-200 uppercase cursor-pointer disabled:opacity-55 shadow-sm"
            >
              {loading ? "Decrypting Session..." : "Verify Identity"}
            </button>
          </form>

          {/* Credential Help Drawer (Highly Informative) */}
          <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 grid grid-cols-3 gap-3">
            <div className="p-3 bg-slate-50 dark:bg-gray-950 border border-slate-100 dark:border-gray-850 rounded-xl text-center">
              <GraduationCap className="mx-auto mb-1 text-slate-500 w-4 h-4" />
              <span className="block text-[9px] font-bold uppercase tracking-wider text-gray-400">STUDENTS</span>
              <p className="text-[9px] text-gray-500 mt-0.5 leading-snug">User: <strong>studentId</strong><br /><span className="font-mono text-[8.5px]">Password: HT No</span></p>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-gray-950 border border-slate-100 dark:border-gray-850 rounded-xl text-center">
              <Users className="mx-auto mb-1 text-slate-500 w-4 h-4" />
              <span className="block text-[9px] font-bold uppercase tracking-wider text-gray-400">FACULTY</span>
              <p className="text-[9px] text-gray-500 mt-0.5 leading-snug">os, dbms, dm etc.<br /><span className="font-mono text-[8px]">[subj]123</span></p>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-gray-950 border border-slate-100 dark:border-gray-850 rounded-xl text-center">
              <Settings className="mx-auto mb-1 text-slate-500 w-4 h-4" />
              <span className="block text-[9px] font-bold uppercase tracking-wider text-gray-400">ADMIN HOD</span>
              <p className="text-[9px] text-gray-500 mt-0.5 leading-snug">User: <strong>HOD</strong><br /><span className="font-mono text-[8px]">hhoodd123</span></p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
