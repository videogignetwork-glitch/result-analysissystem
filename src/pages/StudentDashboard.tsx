import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Student } from '../types';
import { AppHeader } from '../components/AppHeader';
import { StudentCardPrintable } from '../components/StudentCardPrintable';
import { SUBJECTS_METADATA } from '../utils/gradeUtils';
import { 
  Award, 
  Calendar, 
  BookOpen, 
  Percent, 
  Phone, 
  Mail, 
  Bookmark, 
  Smile, 
  AlertCircle,
  FileText
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

interface StudentDashboardProps {
  activeTab: string;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ activeTab }) => {
  const { studentData } = useAuth();
  const [selectedSemester, setSelectedSemester] = useState<number | null>(null);

  // If student has multiple semester records, let's sort them
  const semestersRecords = studentData ? [...studentData].sort((a,b) => a.semester - b.semester) : [];
  
  // Choose default selected semester
  const currentRecord = selectedSemester 
    ? semestersRecords.find(r => r.semester === selectedSemester)
    : semestersRecords[semestersRecords.length - 1]; // defaults to latest

  // Compute GPA trends over semesters
  const getGpaTrendData = () => {
    return semestersRecords.map(r => ({
      semester: `Sem ${r.semester}`,
      SGPA: r.sgpa || 0,
      CGPA: r.cgpa || 0
    }));
  };

  // Convert subject scores for Radar visualizer
  const getSubjectRadarData = () => {
    if (!currentRecord) return [];
    
    return SUBJECTS_METADATA.map(sub => {
      const marksVal = currentRecord[sub.code as keyof Student] as number | undefined;
      return {
        subject: sub.code.toUpperCase(),
        score: marksVal !== undefined && marksVal !== null ? marksVal : 0,
        passing: 40,
        outstanding: 90
      };
    });
  };

  if (!studentData || studentData.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-10 text-center flex flex-col justify-center items-center">
        <AlertCircle size={40} className="text-amber-500 mb-3" />
        <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1">Academic Portfolio Not Found</h3>
        <p className="text-xs text-gray-500 max-w-sm">
          Please contact your Department Administrator (HOD) to establish your student record profile.
        </p>
      </div>
    );
  }

  const latestRecord = semestersRecords[semestersRecords.length - 1];

  return (
    <div className="space-y-8 select-none">
      <AppHeader />
      
      {/* 1. Student Personal Information Banner */}
      <section className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl shadow-sm p-6 md:p-8 relative overflow-hidden">
        
        {/* Decorative backdrop elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-slate-100 dark:bg-slate-800 rounded-full blur-2xl opacity-40"></div>
        
        <div className="relative flex flex-col md:flex-row items-center md:items-start gap-6">
          {latestRecord.profileImage ? (
            <img 
              src={latestRecord.profileImage} 
              alt={latestRecord.name} 
              referrerPolicy="no-referrer"
              className="w-24 h-24 rounded-2xl object-cover border border-slate-200 dark:border-gray-750 shadow-sm"
              id="student-dashboard-cover"
            />
          ) : (
            <div className="w-24 h-24 rounded-2xl bg-slate-50 dark:bg-gray-850 border border-dashed border-gray-200 dark:border-gray-804 flex items-center justify-center font-black text-xl text-gray-400">
              {latestRecord.name.slice(0, 2)}
            </div>
          )}

          <div className="flex-1 text-center md:text-left space-y-3.5">
            <div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-slate-100 dark:bg-gray-800 rounded-lg text-[9px] font-bold font-mono text-slate-500 tracking-wider mb-2">
                STUDENT GRADE PROFILE
              </span>
              <h2 className="text-xl font-bold tracking-tight text-gray-950 dark:text-white capitalize">{latestRecord.name}</h2>
              <span className="block font-mono text-xs text-gray-400 mt-1">Roll ID Number: {latestRecord.studentId} • Hall Ticket: {latestRecord.hallTicketNumber}</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-y-2.5 gap-x-4 text-xs text-gray-500 dark:text-gray-300">
              <span className="flex items-center justify-center md:justify-start gap-1.5 leading-none">
                <Bookmark size={11} className="text-sky-500" />
                Branch: {latestRecord.branch}
              </span>
              <span className="flex items-center justify-center md:justify-start gap-1.5 leading-none font-mono">
                <Calendar size={11} className="text-sky-500" />
                Academic Year: {latestRecord.academicYear}
              </span>
              <span className="flex items-center justify-center md:justify-start gap-1.5 leading-none">
                <Bookmark size={11} className="text-sky-500" />
                Semester: {latestRecord.semester} • Section: {latestRecord.section}
              </span>
              <span className="flex items-center justify-center md:justify-start gap-1.5 leading-none truncate">
                <Mail size={11} className="text-sky-500" />
                Email: {latestRecord.email || "N/A"}
              </span>
              <span className="flex items-center justify-center md:justify-start gap-1.5 leading-none">
                <Phone size={11} className="text-sky-500" />
                Phone: {latestRecord.phoneNumber || "N/A"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Historic Semester Navigation & Selection Panel */}
      <section className="bg-slate-100/50 dark:bg-gray-900/45 p-4.5 rounded-2xl border border-gray-150/40 dark:border-gray-850 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div>
          <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">Semestral Academic History</h4>
          <p className="text-[10px] text-gray-400 font-medium">Select a semester to explore detailed examination grades and printed results.</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {semestersRecords.map(r => (
            <button
              key={r.semester}
              onClick={() => setSelectedSemester(r.semester)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl border transition cursor-pointer ${
                (selectedSemester === r.semester || (!selectedSemester && r.semester === latestRecord.semester))
                  ? 'bg-[#0F172A] dark:bg-sky-600 dark:border-sky-600 text-white border-[#0F172A] shadow-sm'
                  : 'bg-white dark:bg-gray-900 text-slate-600 dark:text-gray-300 border-gray-200 dark:border-gray-800 hover:bg-slate-50'
              }`}
            >
              Semester {r.semester}
            </button>
          ))}
        </div>
      </section>

      {/* 3. GPA Trends & Analytics plots */}
      {semestersRecords.length > 0 && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Line Chart showing GPA trajectory */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <h4 className="text-xs uppercase font-extrabold text-gray-400 font-mono tracking-widest mb-6">GPA Progress Curve Trajectory</h4>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={getGpaTrendData()} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#CBD5E1" opacity={0.3} vertical={false} />
                  <XAxis dataKey="semester" tick={{ fontSize: 9, fontFamily: 'monospace' }} stroke="#94A3B8" />
                  <YAxis domain={[0, 10]} ticks={[0,2,4,6,8,10]} tick={{ fontSize: 9, fontFamily: 'monospace' }} stroke="#94A3B8" />
                  <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                  <Line type="monotone" dataKey="SGPA" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="CGPA" stroke="#10B981" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="flex gap-4 justify-center items-center text-[10px] font-semibold mt-4 text-gray-500">
              <span className="flex items-center gap-1"><span className="w-2.5 h-0.5 bg-blue-500"></span> Semester SGPA</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-0.5 bg-emerald-500 border-dashed"></span> Cumulative CGPA</span>
            </div>
          </div>

          {/* Radar chart showing subject score balance */}
          {currentRecord && (
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h4 className="text-xs uppercase font-extrabold text-gray-400 font-mono tracking-widest mb-4">Subject Balance Index (Sem {currentRecord.semester})</h4>
                <div className="h-56 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={getSubjectRadarData()}>
                      <PolarGrid stroke="#CBD5E1" opacity={0.4} />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9, fill: '#64748B', fontWeight: 605 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 8 }} />
                      <Radar name="My Score" dataKey="score" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.25} />
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* 4. Display Printable Certificate Transcripts */}
      {currentRecord && (
        <section className="mt-8">
          <StudentCardPrintable student={currentRecord} />
        </section>
      )}

    </div>
  );
};
