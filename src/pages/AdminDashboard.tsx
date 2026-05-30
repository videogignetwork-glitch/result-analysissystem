import React, { useState, useEffect } from 'react';
import { localDbService } from '../services/localDbService';
import { Student } from '../types';
import { AppHeader } from '../components/AppHeader';
import { calculateStudentMetrics, SUBJECTS_METADATA } from '../utils/gradeUtils';
import { StudentCSVImporter } from '../components/StudentCSVImporter';
import { StudentPhotoUpload } from '../components/StudentPhotoUpload';
import { 
  Users, 
  Search, 
  Trash2, 
  Edit, 
  UserPlus, 
  Percent, 
  TrendingUp, 
  Award, 
  BookOpen, 
  Smile, 
  AlertCircle,
  FileText,
  Filter,
  X,
  Upload
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

interface AdminDashboardProps {
  activeTab: string;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ activeTab }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSemester, setFilterSemester] = useState<string>('all');
  const [filterSection, setFilterSection] = useState<string>('all');
  const [filterBranch, setFilterBranch] = useState<string>('all');
  
  // Student modal form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  
  const [formFields, setFormFields] = useState({
    studentId: '',
    hallTicketNumber: '',
    name: '',
    profileImage: '',
    gender: 'Male' as 'Male' | 'Female' | 'Other',
    branch: 'Computer Science',
    semester: 1,
    section: 'A',
    phoneNumber: '',
    email: '',
    os: '',
    dbms: '',
    dm: '',
    befa: '',
    coi: '',
    se: '',
    nodejs: '',
    attendance: '82',
    academicYear: '2025-2026',
    remarks: ''
  });

  const [formImagePreview, setFormImagePreview] = useState<string>('');

  // 1. Realtime offline sync with IndexedDB
  useEffect(() => {
    setLoading(true);
    const unsubscribe = localDbService.subscribe((records) => {
      setStudents(records);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Compute stats
  const totalStudents = students.length;
  
  const passedStudentsCount = students.filter(s => s.passStatus === 'Pass').length;
  const passPercentage = totalStudents > 0 ? Math.round((passedStudentsCount / totalStudents) * 100) : 0;
  
  const avgAttendance = totalStudents > 0 
    ? Math.round(students.reduce((acc, curve) => acc + (curve.attendance || 0), 0) / totalStudents) 
    : 0;

  const averageCgpa = totalStudents > 0
    ? Number((students.reduce((acc, st) => acc + (st.cgpa || 0), 0) / totalStudents).toFixed(2))
    : 0;

  // Filter students
  const filteredStudents = students.filter(st => {
    const matchesSearch = st.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          st.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          st.hallTicketNumber.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSemester = filterSemester === 'all' || String(st.semester) === filterSemester;
    const matchesSection = filterSection === 'all' || st.section === filterSection;
    const matchesBranch = filterBranch === 'all' || st.branch === filterBranch;
    
    return matchesSearch && matchesSemester && matchesSection && matchesBranch;
  });

  // Top performers
  const topPerformers = [...students]
    .sort((a,b) => (b.cgpa || 0) - (a.cgpa || 0))
    .slice(0, 5);

  // Subject Performance analysis
  const getSubjectAverages = () => {
    const counts: Record<string, { total: number; count: number }> = {};
    SUBJECTS_METADATA.forEach(sub => {
      counts[sub.code] = { total: 0, count: 0 };
    });

    students.forEach(st => {
      SUBJECTS_METADATA.forEach(sub => {
        const val = st[sub.code as keyof Student];
        if (val !== undefined && val !== null) {
          counts[sub.code].total += Number(val);
          counts[sub.code].count += 1;
        }
      });
    });

    return SUBJECTS_METADATA.map(sub => {
      const avg = counts[sub.code].count > 0 
        ? Math.round(counts[sub.code].total / counts[sub.code].count)
        : 0;
      return {
        subject: sub.name.split(' ')[0], // short label
        fullName: sub.name,
        average: avg
      };
    });
  };

  // Semester results pie summary
  const getPassFailDistribution = () => {
    const passes = passedStudentsCount;
    const fails = totalStudents - passedStudentsCount;
    return [
      { name: 'Passing Candidates', value: passes, color: '#10B981' },
      { name: 'Failing Candidates', value: fails, color: '#EF4444' }
    ];
  };

  // Handle student create / update
  const handleOpenCreateModal = () => {
    setFormMode('create');
    setEditingDocId(null);
    setFormImagePreview('');
    setFormFields({
      studentId: '',
      hallTicketNumber: '',
      name: '',
      profileImage: '',
      gender: 'Male',
      branch: 'Computer Science',
      semester: 1,
      section: 'A',
      phoneNumber: '',
      email: '',
      os: '',
      dbms: '',
      dm: '',
      befa: '',
      coi: '',
      se: '',
      nodejs: '',
      attendance: '80',
      academicYear: '2025-2026',
      remarks: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (st: Student) => {
    setFormMode('edit');
    setEditingDocId(st.id || null);
    setFormImagePreview(st.profileImage || '');
    setFormFields({
      studentId: st.studentId,
      hallTicketNumber: st.hallTicketNumber,
      name: st.name,
      profileImage: st.profileImage || '',
      gender: st.gender,
      branch: st.branch,
      semester: st.semester,
      section: st.section,
      phoneNumber: st.phoneNumber || '',
      email: st.email || '',
      os: st.os !== undefined ? String(st.os) : '',
      dbms: st.dbms !== undefined ? String(st.dbms) : '',
      dm: st.dm !== undefined ? String(st.dm) : '',
      befa: st.befa !== undefined ? String(st.befa) : '',
      coi: st.coi !== undefined ? String(st.coi) : '',
      se: st.se !== undefined ? String(st.se) : '',
      nodejs: st.nodejs !== undefined ? String(st.nodejs) : '',
      attendance: st.attendance !== undefined ? String(st.attendance) : '80',
      academicYear: st.academicYear,
      remarks: st.remarks || ''
    });
    setIsModalOpen(true);
  };

  // Convert uploaded image to base64
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Str = event.target?.result as string;
      setFormImagePreview(base64Str);
      setFormFields(prev => ({ ...prev, profileImage: base64Str }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formFields.studentId.trim() || !formFields.name.trim() || !formFields.hallTicketNumber.trim()) {
      alert("Please enter Student ID, Name, and Hall Ticket Number.");
      return;
    }

    const docId = editingDocId || `${formFields.studentId.trim()}_${formFields.semester}`;
    const studentPayload: Partial<Student> = {
      studentId: formFields.studentId.trim(),
      hallTicketNumber: formFields.hallTicketNumber.trim(),
      name: formFields.name.trim(),
      profileImage: formFields.profileImage || formImagePreview,
      gender: formFields.gender,
      branch: formFields.branch,
      semester: Number(formFields.semester),
      section: formFields.section,
      phoneNumber: formFields.phoneNumber.trim(),
      email: formFields.email.trim(),
      os: formFields.os !== '' ? Number(formFields.os) : undefined,
      dbms: formFields.dbms !== '' ? Number(formFields.dbms) : undefined,
      dm: formFields.dm !== '' ? Number(formFields.dm) : undefined,
      befa: formFields.befa !== '' ? Number(formFields.befa) : undefined,
      coi: formFields.coi !== '' ? Number(formFields.coi) : undefined,
      se: formFields.se !== '' ? Number(formFields.se) : undefined,
      nodejs: formFields.nodejs !== '' ? Number(formFields.nodejs) : undefined,
      attendance: Number(formFields.attendance) || 0,
      academicYear: formFields.academicYear,
      remarks: formFields.remarks.trim(),
      updatedAt: new Date().toISOString()
    };

    const computedPayload = calculateStudentMetrics(studentPayload);
    if (formMode === 'create') {
      computedPayload.createdAt = new Date().toISOString();
    }

    try {
      await localDbService.saveStudent(docId, computedPayload as Student);
      setIsModalOpen(false);
    } catch (err) {
      console.error("Local database save student failure:", err);
      alert("Failed to save student record.");
    }
  };

  const handleDeleteStudent = async (st: Student) => {
    if (!window.confirm(`Are you absolutely sure you want to delete ${st.name} (Semester ${st.semester})?`)) {
      return;
    }
    const docId = st.id || `${st.studentId}_${st.semester}`;
    try {
      await localDbService.deleteStudent(docId);
    } catch (err) {
      console.error("Local database delete student failure:", err);
      alert("Failed to delete record.");
    }
  };

  const handleExportCsvReport = () => {
    if (filteredStudents.length === 0) return;
    
    // Header setup
    const headers = ["Student ID", "Hall Ticket", "Name", "Branch", "Semester", "Section", "OS", "DBMS", "DM", "BEFA", "COI", "SE", "NodeJS", "Total Marks", "SGPA", "CGPA", "Attendance", "Status"];
    const rows = filteredStudents.map(st => [
      st.studentId,
      st.hallTicketNumber,
      st.name,
      st.branch,
      st.semester,
      st.section,
      st.os ?? '-',
      st.dbms ?? '-',
      st.dm ?? '-',
      st.befa ?? '-',
      st.coi ?? '-',
      st.se ?? '-',
      st.nodejs ?? '-',
      st.totalMarks ?? '-',
      st.sgpa ?? '-',
      st.cgpa ?? '-',
      st.attendance ?? 0,
      st.passStatus ?? 'Fail'
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n" 
      + rows.map(e => e.join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `CSE_Sem_Results_Report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 space-y-4">
        <div className="w-10 h-10 border-4 border-slate-900 border-t-transparent dark:border-sky-500 rounded-full animate-spin"></div>
        <p className="text-xs text-gray-500 font-mono tracking-widest uppercase">Decoupling Live Feeds...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 select-none">
      <AppHeader />
      
      {/* 1. Statistics grids */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition">
          <span className="p-3.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-sky-400 rounded-xl">
            <Users size={18} />
          </span>
          <div>
            <span className="block text-[10px] uppercase font-bold tracking-widest text-gray-400 font-mono">Enrolled Candidates</span>
            <strong className="text-xl font-black font-mono tracking-tight text-gray-900 dark:text-white">{totalStudents}</strong>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition">
          <span className="p-3.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <Percent size={18} />
          </span>
          <div>
            <span className="block text-[10px] uppercase font-bold tracking-widest text-gray-400 font-mono">Department Pass %</span>
            <strong className="text-xl font-black font-mono tracking-tight text-emerald-600 dark:text-emerald-400">{passPercentage}%</strong>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition">
          <span className="p-3.5 bg-sky-50 dark:bg-sky-950/20 text-sky-600 dark:text-sky-400 rounded-xl">
            <TrendingUp size={18} />
          </span>
          <div>
            <span className="block text-[10px] uppercase font-bold tracking-widest text-gray-400 font-mono">Average CGPA Score</span>
            <strong className="text-xl font-black font-mono tracking-tight text-gray-900 dark:text-white">{averageCgpa}</strong>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-5 flex items-center gap-4 shadow-sm hover:shadow-md transition">
          <span className={`p-3.5 rounded-xl ${
            avgAttendance < 75 ? 'bg-amber-55 bg-amber-50 dark:bg-amber-950/20 text-amber-500' : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-gray-200'
          }`}>
            <Smile size={18} />
          </span>
          <div>
            <span className="block text-[10px] uppercase font-bold tracking-widest text-gray-400 font-mono font-mono">Mean Attendance</span>
            <strong className="text-xl font-black font-mono tracking-tight text-gray-900 dark:text-white">{avgAttendance}%</strong>
          </div>
        </div>
      </section>

      {/* 2. Charts Visualizers */}
      {totalStudents > 0 && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-6 lg:col-span-2 shadow-sm">
            <h4 className="text-xs uppercase font-extrabold text-gray-400 font-mono tracking-widest mb-6">Subject Average Marks Breakdown</h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={getSubjectAverages()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.3} />
                  <XAxis dataKey="subject" tick={{ fontSize: 10, fontFamily: 'monospace' }} stroke="#94A3B8" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fontFamily: 'monospace' }} stroke="#94A3B8" />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', fontSize: '11px', border: '1px solid #E2E8F0' }}
                    wrapperClassName="font-sans font-semibold"
                  />
                  <Bar dataKey="average" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={25}>
                    {getSubjectAverages().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#1E293B' : '#0EA5E9'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h4 className="text-xs uppercase font-extrabold text-gray-400 font-mono tracking-widest mb-4">Passing Rate Shares</h4>
              <div className="h-44 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={getPassFailDistribution()}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {getPassFailDistribution().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-2 mt-4">
              {getPassFailDistribution().map((item, i) => (
                <div key={i} className="flex justify-between items-center text-xs">
                  <span className="flex items-center gap-1.5 text-gray-500">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                    {item.name}
                  </span>
                  <strong className="font-mono">{item.value} ({totalStudents > 0 ? Math.round((item.value / totalStudents) * 100) : 0}%)</strong>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Search and Directories Grid */}
      <section className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">
        {/* Filtering actions bar */}
        <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search Candidate / Roll No / Hall ticket..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 dark:bg-gray-950 border border-gray-150 dark:border-gray-800 rounded-xl text-xs py-2.5 pl-9 pr-4 font-semibold outline-none focus:border-slate-800 dark:focus:border-sky-500 text-gray-900 dark:text-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {/* Semester filter */}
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

            {/* Section filter */}
            <select
              value={filterSection}
              onChange={(e) => setFilterSection(e.target.value)}
              className="bg-slate-50 dark:bg-gray-950 text-xs px-3 py-2 rounded-xl border border-gray-150 dark:border-gray-805 text-gray-700 dark:text-white font-semibold cursor-pointer outline-none focus:border-slate-400"
            >
              <option value="all">Section All</option>
              {['A', 'B', 'C', 'D'].map(sec => (
                <option key={sec} value={sec}>Section {sec}</option>
              ))}
            </select>

            {/* Action buttons */}
            <button
              onClick={handleExportCsvReport}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-gray-800 dark:hover:bg-gray-700 px-3 py-2 text-xs rounded-xl font-semibold border border-transparent dark:border-gray-700 text-slate-800 dark:text-white cursor-pointer transition"
            >
              <FileText size={13} />
              Export CSV
            </button>

            <button
              onClick={() => setIsImportModalOpen(true)}
              className="flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:hover:bg-emerald-900 border border-emerald-150 dark:border-emerald-800 text-emerald-800 dark:text-emerald-400 px-4 py-2.5 text-xs rounded-xl font-extrabold cursor-pointer transition shadow-xs"
            >
              <Upload size={13} />
              Import Students
            </button>

            <button
              onClick={handleOpenCreateModal}
              className="flex items-center gap-1.5 bg-[#0F172A] dark:bg-sky-600 dark:hover:bg-sky-700 text-white px-4.5 py-2.5 text-xs rounded-xl font-bold cursor-pointer transition shadow-sm ml-auto md:ml-0"
            >
              <UserPlus size={13} />
              Add Student Record
            </button>
          </div>
        </div>

        {/* Directory table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-gray-800/40 text-[10px] font-mono text-gray-400 dark:text-gray-500 uppercase tracking-widest border-b border-gray-100 dark:border-gray-800 font-extrabold">
                <th className="py-3 px-6">Name & ID</th>
                <th className="py-3 px-4 text-center">Photo</th>
                <th className="py-3 px-4 text-center">Semester / Sec</th>
                <th className="py-3 px-4 text-center">SGPA</th>
                <th className="py-3 px-4 text-center">CGPA</th>
                <th className="py-3 px-4 text-center">Attendance</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-850/60 text-xs">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50/30 dark:hover:bg-gray-900/10">
                    <td className="py-3.5 px-6">
                      <div className="flex items-center gap-3">
                        {st.profileImage ? (
                          <img 
                            src={st.profileImage}
                            alt={st.name} 
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded-xl object-cover border border-gray-150 dark:border-gray-800"
                            id={`admin-st-image-${st.studentId}`}
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-gray-800 flex items-center justify-center font-bold text-[10px] uppercase text-slate-500">
                            {st.name.substring(0, 2)}
                          </div>
                        )}
                        <div>
                          <strong className="block font-semibold text-gray-900 dark:text-white capitalize">{st.name}</strong>
                          <span className="block font-mono text-[10px] text-gray-400">ID: {st.studentId} • Hall Ticket: {st.hallTicketNumber}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex justify-center">
                        <StudentPhotoUpload 
                          studentId={st.studentId} 
                          currentPhotoUrl={st.profileImage || ''} 
                          studentName={st.name} 
                        />
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="font-medium text-slate-700 dark:text-slate-350">Semester {st.semester} - {st.section}</span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold font-mono">
                      {st.sgpa !== undefined ? st.sgpa.toFixed(2) : '-'}
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold font-mono">
                      {st.cgpa !== undefined ? st.cgpa.toFixed(2) : '-'}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`font-mono font-semibold ${
                        (st.attendance || 0) < 75 ? 'text-amber-500' : 'text-gray-500 dark:text-gray-400'
                      }`}>
                        {st.attendance || 0}%
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {st.passStatus === 'Pass' ? (
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 font-bold text-[10px] font-mono uppercase">PASSED</span>
                      ) : (
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 font-bold text-[10px] font-mono uppercase">FAILING</span>
                      )}
                    </td>
                    <td className="py-3.5 px-6">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleOpenEditModal(st)}
                          className="p-1 px-1.5 hover:bg-slate-100 dark:hover:bg-gray-800 rounded-lg text-slate-600 dark:text-gray-300 transition cursor-pointer"
                          title="Edit Student Portfolio"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteStudent(st)}
                          className="p-1 px-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg text-rose-500 transition cursor-pointer"
                          title="Delete Student Record"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 p-6 text-center text-gray-400 flex flex-col items-center justify-center col-span-full">
                    <AlertCircle size={24} className="mb-2 text-gray-300" />
                    <span className="text-xs font-mono">No student records match existing filter parameters.</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Student portfolio composition Modal (Drawer style) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          
          <div className="relative bg-white dark:bg-gray-900 border border-slate-100 dark:border-gray-800 rounded-3xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col text-slate-800 dark:text-slate-100">
            <header className="px-6 py-5 border-b border-slate-100 dark:border-gray-800/80 flex justify-between items-center bg-slate-50/50 dark:bg-gray-950/20">
              <div>
                <h3 className="text-base font-extrabold tracking-tight text-gray-950 dark:text-white uppercase font-mono">
                  {formMode === 'create' ? 'Create New Student Portfolio' : 'Edit Semestral Grade Record'}
                </h3>
                <span className="text-[10px] text-gray-400 font-medium">Saves instantly on all student and faculty platforms</span>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-lg text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
            </header>

            <form onSubmit={handleSaveStudent} className="flex-1 overflow-y-auto p-6 space-y-6 text-xs font-semibold">
              
              {/* Profile Image & Personal Info row */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                
                {/* Photo uploader */}
                <div className="md:col-span-1 flex flex-col items-center gap-3">
                  <div className="relative w-28 h-28 aspect-square rounded-2xl bg-slate-50 dark:bg-gray-950 outline-dashed outline-1 outline-gray-200 dark:outline-gray-800 overflow-hidden flex items-center justify-center">
                    {formFields.profileImage ? (
                      <img 
                        src={formFields.profileImage} 
                        alt="Profile Preview" 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover" 
                        id="form-preview-photo"
                      />
                    ) : (
                      <span className="text-[10px] text-gray-400 uppercase font-mono text-center p-2">Click to Upload Avatar Photo</span>
                    )}
                  </div>
                  <label className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-gray-800 text-[10px] font-bold text-slate-600 dark:text-gray-300 border border-transparent dark:border-gray-750 hover:bg-slate-200 cursor-pointer shadow-sm">
                    <Upload size={11} />
                    Attach JPEG
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={handleImageFileChange} 
                    />
                  </label>
                </div>

                {/* Main fields */}
                <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] text-gray-400 uppercase tracking-widest font-mono">Roll / Student ID (Required)</label>
                    <input 
                      type="text" 
                      placeholder="e.g. S1025"
                      value={formFields.studentId}
                      onChange={(e) => setFormFields(prev => ({ ...prev, studentId: e.target.value }))}
                      disabled={formMode === 'edit'}
                      className="w-full p-2.5 bg-slate-50 border border-gray-150 rounded-lg focus:bg-white outline-none text-gray-900 dark:bg-gray-950 dark:border-gray-800 dark:text-white focus:border-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] text-gray-400 uppercase tracking-widest font-mono">Hall Ticket Number (Required)</label>
                    <input 
                      type="text" 
                      placeholder="e.g. HT-12502"
                      value={formFields.hallTicketNumber}
                      onChange={(e) => setFormFields(prev => ({ ...prev, hallTicketNumber: e.target.value }))}
                      className="w-full p-2.5 bg-slate-50 border border-gray-150 rounded-lg focus:bg-white outline-none text-gray-900 dark:bg-gray-950 dark:border-gray-800 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label className="block text-[10px] text-gray-400 uppercase tracking-widest font-mono">Candidate Name (Required)</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Sandra Bullock"
                      value={formFields.name}
                      onChange={(e) => setFormFields(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full p-2.5 bg-slate-50 border border-gray-150 rounded-lg focus:bg-white outline-none text-gray-900 dark:bg-gray-950 dark:border-gray-800 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Course Meta Data Row */}
              <div className="bg-slate-50 dark:bg-gray-950/40 p-4 rounded-2xl grid grid-cols-2 sm:grid-cols-4 gap-4 border border-slate-100 dark:border-gray-800">
                <div className="space-y-1">
                  <label className="block text-[10px] text-gray-400 uppercase tracking-widest font-mono">Semester</label>
                  <select 
                    value={formFields.semester}
                    onChange={(e) => setFormFields(prev => ({ ...prev, semester: Number(e.target.value) }))}
                    className="w-full p-2 bg-white border border-gray-150 rounded-lg text-gray-900 dark:bg-gray-900 dark:border-gray-800 dark:text-white"
                  >
                    {[1,2,3,4,5,6,7,8].map(n => (
                      <option key={n} value={n}>Semester {n}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] text-gray-400 uppercase tracking-widest font-mono">Section</label>
                  <select 
                    value={formFields.section}
                    onChange={(e) => setFormFields(prev => ({ ...prev, section: e.target.value }))}
                    className="w-full p-2 bg-white border border-gray-150 rounded-lg text-gray-900 dark:bg-gray-900 dark:border-gray-800 dark:text-white"
                  >
                    {['A', 'B', 'C', 'D'].map(sec => (
                      <option key={sec} value={sec}>Section {sec}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] text-gray-400 uppercase tracking-widest font-mono">Branch</label>
                  <input 
                    type="text" 
                    value={formFields.branch}
                    onChange={(e) => setFormFields(prev => ({ ...prev, branch: e.target.value }))}
                    className="w-full p-2 bg-white border border-gray-150 rounded-lg text-gray-900 dark:bg-slate-900 dark:border-gray-800 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] text-gray-400 uppercase tracking-widest font-mono">Academic Year</label>
                  <input 
                    type="text" 
                    value={formFields.academicYear}
                    onChange={(e) => setFormFields(prev => ({ ...prev, academicYear: e.target.value }))}
                    className="w-full p-2 bg-white border border-gray-150 rounded-lg text-gray-900 dark:bg-slate-900 dark:border-gray-800 dark:text-white font-mono"
                  />
                </div>
              </div>

              {/* Subject scores grids */}
              <div className="outline-dashed outline-1 outline-gray-200 dark:outline-gray-800 p-4 rounded-2xl">
                <h4 className="text-[10px] uppercase font-extrabold text-slate-400 font-mono tracking-widest mb-3 flex items-center gap-1">
                  <BookOpen size={11} />
                  Subject Scores (Max 100)
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {SUBJECTS_METADATA.map((sub) => (
                    <div key={sub.code} className="space-y-1">
                      <label className="block text-[10px] uppercase font-mono truncate text-gray-500" title={sub.name}>
                        {sub.code.toUpperCase()} ({sub.name.split(' ')[0]})
                      </label>
                      <input 
                        type="number" 
                        min="0"
                        max="100"
                        placeholder="N/A"
                        value={formFields[sub.code as keyof typeof formFields] || ''}
                        onChange={(e) => setFormFields(prev => ({ ...prev, [sub.code]: e.target.value }))}
                        className="w-full p-2 bg-slate-50 border border-gray-150 rounded-lg text-gray-900 font-mono text-center dark:bg-gray-950 dark:border-gray-800 dark:text-white focus:bg-white"
                      />
                    </div>
                  ))}
                  <div className="space-y-1">
                    <label className="block text-[10px] uppercase font-mono text-gray-500">Attendance %</label>
                    <input 
                      type="number" 
                      min="0"
                      max="100"
                      value={formFields.attendance}
                      onChange={(e) => setFormFields(prev => ({ ...prev, attendance: e.target.value }))}
                      className="w-full p-2 bg-slate-50 border border-gray-150 rounded-lg text-gray-900 font-mono text-center dark:bg-gray-950 dark:border-gray-800 dark:text-white focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* Contact and remarks rows */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] text-gray-400 uppercase tracking-widest font-mono">Candidate Phone</label>
                  <input 
                    type="tel" 
                    placeholder="e.g. +1 (415) 305-1250"
                    value={formFields.phoneNumber}
                    onChange={(e) => setFormFields(prev => ({ ...prev, phoneNumber: e.target.value }))}
                    className="w-full p-2.5 bg-slate-50 border border-gray-150 rounded-lg focus:bg-white outline-none text-gray-900 dark:bg-gray-950 dark:border-gray-800 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] text-gray-400 uppercase tracking-widest font-mono">Candidate Email</label>
                  <input 
                    type="email" 
                    placeholder="e.g. candidate@domain.edu"
                    value={formFields.email}
                    onChange={(e) => setFormFields(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full p-2.5 bg-slate-50 border border-gray-150 rounded-lg focus:bg-white outline-none text-gray-900 dark:bg-gray-950 dark:border-gray-800 dark:text-white"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="block text-[10px] text-gray-400 uppercase tracking-widest font-mono font-bold">Academic Remarks</label>
                  <textarea 
                    rows={2}
                    placeholder="Provide performance feedback or guidance remarks..."
                    value={formFields.remarks}
                    onChange={(e) => setFormFields(prev => ({ ...prev, remarks: e.target.value }))}
                    className="w-full p-2 bg-slate-50 border border-gray-150 rounded-lg focus:bg-white outline-none text-gray-900 dark:bg-gray-950 dark:border-gray-800 dark:text-white"
                  />
                </div>
              </div>

              <footer className="pt-6 border-t border-slate-100 dark:border-gray-800 flex justify-end gap-3 sticky bottom-0 bg-white dark:bg-gray-900">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-gray-150 dark:border-gray-800 hover:bg-slate-50 text-slate-800 dark:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2.5 bg-[#0F172A] dark:bg-sky-600 dark:hover:bg-sky-700 hover:bg-slate-800 text-white rounded-xl cursor-pointer shadow-sm"
                >
                  Save Portfolio
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
      {isImportModalOpen && (
        <StudentCSVImporter 
          onClose={() => setIsImportModalOpen(false)} 
        />
      )}
    </div>
  );
};
