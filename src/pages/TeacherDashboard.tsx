import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { localDbService } from '../services/localDbService';
import { Student } from '../types';
import { AppHeader } from '../components/AppHeader';
import { calculateStudentMetrics } from '../utils/gradeUtils';
import { ExcelUploader } from '../components/ExcelUploader';
import { 
  Users, 
  Search, 
  Check, 
  Save, 
  Award, 
  Plus, 
  Filter, 
  AlertTriangle, 
  CheckCircle2, 
  GraduationCap, 
  Edit,
  ClipboardList 
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface TeacherDashboardProps {
  activeTab: string;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ activeTab }) => {
  const { teacherSubject } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSemester, setFilterSemester] = useState<string>('all');
  const [filterSection, setFilterSection] = useState<string>('all');
  
  // Inline editing state
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [editingMarks, setEditingMarks] = useState<string>('');
  const [editingRemarks, setEditingRemarks] = useState<string>('');
  
  const [saveStatus, setSaveStatus] = useState<{ id: string; type: 'success' | 'error'; msg: string } | null>(null);

  // Load live students registry offline
  useEffect(() => {
    setLoading(true);
    const unsubscribe = localDbService.subscribe((records) => {
      setStudents(records);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const subjectCode = teacherSubject || '';

  // Filter students based on teacher filters
  const filteredStudents = students.filter(st => {
    const matchesSearch = st.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          st.studentId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSemester = filterSemester === 'all' || String(st.semester) === filterSemester;
    const matchesSection = filterSection === 'all' || st.section === filterSection;
    return matchesSearch && matchesSemester && matchesSection;
  });

  // Calculate stats specifically for the teacher's subject
  const subjectScores = students
    .map(st => st[subjectCode as keyof Student] as number | undefined)
    .filter((val): val is number => val !== undefined && val !== null);

  const studentsCount = subjectScores.length;
  const classAverage = studentsCount > 0 
    ? Math.round(subjectScores.reduce((acc, marks) => acc + marks, 0) / studentsCount) 
    : 0;

  const passedCount = subjectScores.filter(score => score >= 40).length;
  const passPercentOfSubject = studentsCount > 0 
    ? Math.round((passedCount / studentsCount) * 100) 
    : 0;

  // Recharts grade frequency array
  const getGradeDist = () => {
    const frequency = { 'O (90+)': 0, 'A+ (80-89)': 0, 'A (70-79)': 0, 'B+ (60-69)': 0, 'B (50-59)': 0, 'C (40-49)': 0, 'F (<40)': 0 };
    subjectScores.forEach(m => {
      if (m >= 90) frequency['O (90+)'] += 1;
      else if (m >= 80) frequency['A+ (80-89)'] += 1;
      else if (m >= 70) frequency['A (70-79)'] += 1;
      else if (m >= 60) frequency['B+ (60-69)'] += 1;
      else if (m >= 50) frequency['B (50-59)'] += 1;
      else if (m >= 40) frequency['C (40-49)'] += 1;
      else frequency['F (<40)'] += 1;
    });

    return Object.entries(frequency).map(([key, count]) => ({
      grade: key,
      candidates: count
    }));
  };

  const startEditingMark = (st: Student) => {
    setEditingRowId(st.id || null);
    const curMarks = st[subjectCode as keyof Student];
    setEditingMarks(curMarks !== undefined && curMarks !== null ? String(curMarks) : '');
    setEditingRemarks(st.remarks || '');
    setSaveStatus(null);
  };

  const handleSaveMarks = async (st: Student) => {
    const marksNum = Number(editingMarks);
    if (editingMarks !== '' && (isNaN(marksNum) || marksNum < 0 || marksNum > 100)) {
      alert("Please enter a valid marks score between 0 and 100.");
      return;
    }

    const docId = `${st.studentId}_${st.semester}`;
    const scoreVal = editingMarks === '' ? undefined : marksNum;

    // Build complete updated student data profile
    const updatedStudent: Student = {
      ...st,
      [subjectCode]: scoreVal,
      remarks: editingRemarks.trim(),
      updatedAt: new Date().toISOString()
    };

    // Calculate dynamic pass status, average, and GPA aggregates
    const finalPayload = calculateStudentMetrics(updatedStudent) as Student;

    try {
      await localDbService.saveStudent(docId, finalPayload);
      setSaveStatus({ id: st.id || st.studentId || '', type: 'success', msg: "Saved!" });
      setEditingRowId(null);
    } catch (err) {
      console.error(err);
      setSaveStatus({ id: st.id || st.studentId || '', type: 'error', msg: "Write Error" });
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 space-y-4">
        <div className="w-10 h-10 border-4 border-slate-900 border-t-transparent dark:border-sky-500 rounded-full animate-spin"></div>
        <p className="text-xs text-slate-500 font-mono tracking-widest uppercase">Aligning Syllabus Streams...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 select-none">
      <AppHeader />
      
      {/* 1. Header Metrics block */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
          <span className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-sky-400 rounded-xl">
            <ClipboardList size={16} />
          </span>
          <div>
            <span className="block text-[10px] uppercase font-bold tracking-widest text-gray-400 font-mono">My Assigned Syllabus</span>
            <strong className="text-lg font-bold text-gray-950 dark:text-white uppercase font-mono">{subjectCode.toUpperCase()} Marks Ledger</strong>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
          <span className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <Award size={16} />
          </span>
          <div>
            <span className="block text-[10px] uppercase font-bold tracking-widest text-gray-400 font-mono">Class Mean Score</span>
            <strong className="text-lg font-black font-mono text-emerald-600 dark:text-emerald-400">{classAverage} / 100</strong>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
          <span className="p-3 bg-sky-55 bg-sky-50 dark:bg-sky-950/20 text-sky-600 dark:text-sky-450 rounded-xl">
            <Users size={16} />
          </span>
          <div>
            <span className="block text-[10px] uppercase font-bold tracking-widest text-gray-400 font-mono">Subject Passing Rate</span>
            <strong className="text-lg font-black font-mono text-gray-900 dark:text-white">{passPercentOfSubject}% passed</strong>
          </div>
        </div>
      </section>

      {/* 2. Visual Grading Plots */}
      {subjectScores.length > 0 && (
        <section className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
          <h4 className="text-xs uppercase font-extrabold text-gray-400 font-mono tracking-widest mb-4">Grade Letter Frequency Distribution</h4>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={getGradeDist()} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#CBD5E1" opacity={0.3} />
                <XAxis dataKey="grade" tick={{ fontSize: 9, fontFamily: 'monospace' }} stroke="#94A3B8" />
                <YAxis allowDecimals={false} tick={{ fontSize: 9, fontFamily: 'monospace' }} stroke="#94A3B8" />
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                <Bar dataKey="candidates" fill="#020617" radius={[4, 4, 0, 0]} barSize={35} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* 3. SheetJS Excel upload card custom matching designated subject only */}
      <section>
        <ExcelUploader 
          allowedSubjectOnly={subjectCode} 
          onUploadSuccess={() => {}}
        />
      </section>

      {/* 4. Student Ledger Index Sheet */}
      <section className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">
        
        {/* Header Filtering and queries */}
        <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row items-center gap-4 justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search Candidate Name / Student ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 dark:bg-gray-950 border border-gray-150 dark:border-gray-800 rounded-xl text-xs py-2.5 pl-9 pr-4 font-semibold outline-none focus:border-slate-800 dark:focus:border-sky-500 text-gray-900 dark:text-white"
            />
          </div>

          <div className="flex gap-2 w-full sm:w-auto">
            <select
              value={filterSemester}
              onChange={(e) => setFilterSemester(e.target.value)}
              className="bg-slate-50 dark:bg-gray-950 text-xs px-3 py-2 rounded-xl border border-gray-150 dark:border-gray-805 text-gray-700 dark:text-white font-semibold cursor-pointer outline-none focus:border-slate-400"
            >
              <option value="all">Sems All</option>
              {[1,2,3,4,5,6,7,8].map(n => (
                <option key={n} value={String(n)}>Semester {n}</option>
              ))}
            </select>

            <select
              value={filterSection}
              onChange={(e) => setFilterSection(e.target.value)}
              className="bg-slate-50 dark:bg-gray-950 text-xs px-3 py-2 rounded-xl border border-gray-150 dark:border-gray-805 text-gray-700 dark:text-white font-semibold cursor-pointer outline-none focus:border-slate-400"
            >
              <option value="all">Section All</option>
              {['A', 'B', 'C'].map(sec => (
                <option key={sec} value={sec}>Section {sec}</option>
              ))}
            </select>
          </div>
        </div>

        {/* List table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-gray-800/40 text-[10px] font-mono text-gray-400 dark:text-gray-500 uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 font-extrabold">
                <th className="py-3 px-6">Student Details</th>
                <th className="py-3 px-4 text-center">Semester & Section</th>
                <th className="py-3 px-4 text-center">Marks Scored ({subjectCode.toUpperCase()})</th>
                <th className="py-3 px-4 text-center">Class Status</th>
                <th className="py-3 px-6">My Remarks</th>
                <th className="py-3 px-6 text-center">Action Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-850/60 text-xs leading-normal">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((st) => {
                  const marksVal = st[subjectCode as keyof Student] as number | undefined;
                  const isRowEditing = editingRowId === st.id;
                  
                  return (
                    <tr key={st.id} className="hover:bg-slate-50/20 dark:hover:bg-gray-900/10">
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3">
                          {st.profileImage ? (
                            <img 
                              src={st.profileImage} 
                              alt={st.name} 
                              referrerPolicy="no-referrer"
                              className="w-8.5 h-8.5 rounded-lg object-cover border border-gray-200 dark:border-gray-850"
                              id={`teacher-st-img-${st.studentId}`}
                            />
                          ) : (
                            <div className="w-8.5 h-8.5 rounded-lg bg-slate-50 dark:bg-gray-800 flex items-center justify-center font-bold text-[10px] text-gray-400">
                              {st.name.slice(0, 2)}
                            </div>
                          )}
                          <div>
                            <strong className="block font-bold text-gray-900 dark:text-white capitalize">{st.name}</strong>
                            <span className="block font-mono text-[9px] text-gray-400">Roll No: {st.studentId}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center font-medium">
                        Sem {st.semester} - Section {st.section}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {isRowEditing ? (
                          <input 
                            type="number" 
                            min="0"
                            max="100"
                            value={editingMarks}
                            onChange={(e) => setEditingMarks(e.target.value)}
                            className="bg-white border border-gray-200 rounded px-2 py-1 w-16 text-center font-mono font-semibold dark:bg-slate-950 dark:border-gray-850 dark:text-white"
                          />
                        ) : (
                          <span className="font-mono font-bold text-slate-800 dark:text-slate-205">
                            {marksVal !== undefined && marksVal !== null ? marksVal : 'N/A'}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {marksVal !== undefined && marksVal !== null ? (
                          marksVal >= 40 ? (
                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/25 text-emerald-600 dark:text-emerald-400 font-bold text-[9px] font-mono leading-none">PASS</span>
                          ) : (
                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/25 text-rose-600 dark:text-rose-450 font-bold text-[9px] font-mono leading-none">FAIL</span>
                          )
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3.5 px-6 italic text-gray-500 dark:text-gray-400 max-w-xs truncate">
                        {isRowEditing ? (
                          <input 
                            type="text" 
                            value={editingRemarks}
                            onChange={(e) => setEditingRemarks(e.target.value)}
                            placeholder="Add remarks..."
                            className="bg-white border border-gray-200 rounded px-2 py-1.5 w-full dark:bg-slate-950 dark:border-gray-850 dark:text-white"
                          />
                        ) : (
                          st.remarks || <span className="font-mono text-gray-400 not-italic">-</span>
                        )}
                      </td>
                      <td className="py-3.5 px-6">
                        <div className="flex items-center justify-center gap-1.5">
                          {isRowEditing ? (
                            <button
                              onClick={() => handleSaveMarks(st)}
                              className="px-2.5 py-1.5 bg-slate-900 border border-slate-900 text-white rounded-lg hover:bg-slate-800 transition duration-150 flex items-center gap-1 cursor-pointer dark:bg-sky-600"
                            >
                              <Save size={11} />
                              Save
                            </button>
                          ) : (
                            <>
                              <button
                                onClick={() => startEditingMark(st)}
                                className="p-1.5 px-2 hover:bg-slate-100 dark:hover:bg-gray-800 rounded-lg text-slate-500 hover:text-slate-800 flex items-center gap-1.5 cursor-pointer"
                              >
                                <Edit size={12} />
                                Edit Entry
                              </button>
                              
                              {saveStatus?.id === st.id && (
                                <span className={`text-[10px] font-bold ${
                                  saveStatus.type === 'success' ? 'text-emerald-500' : 'text-rose-500'
                                }`}>
                                  {saveStatus.msg}
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400 flex flex-col items-center justify-center col-span-full">
                    <AlertTriangle size={24} className="mb-2 text-gray-300" />
                    <span>No students registered to edit under semester selection.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
};
