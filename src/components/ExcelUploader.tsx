import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { calculateStudentMetrics } from '../utils/gradeUtils';
import { Student } from '../types';
import { localDbService } from '../services/localDbService';
import { Upload, CheckCircle2, AlertTriangle, RefreshCw, Layers } from 'lucide-react';

interface ExcelUploaderProps {
  onUploadSuccess: () => void;
  allowedSubjectOnly?: string | null; // For teacher login
}

export const ExcelUploader: React.FC<ExcelUploaderProps> = ({ onUploadSuccess, allowedSubjectOnly }) => {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'idle' | 'success' | 'error'; message: string }>({ type: 'idle', message: '' });
  const [progress, setProgress] = useState(0);
  const [logMessages, setLogMessages] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatLog = (msg: string) => {
    setLogMessages((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    formatLog(`Parsing file: ${file.name}`);
    setLoading(true);
    setProgress(10);
    setLogMessages([]);
    setStatus({ type: 'idle', message: '' });

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        if (!e.target?.result) {
          throw new Error("Unable to read file array data.");
        }
        
        const data = new Uint8Array(e.target.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        
        if (workbook.SheetNames.length === 0) {
          throw new Error("Excel sheet contains no worksheets.");
        }

        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rawRows = XLSX.utils.sheet_to_json(worksheet) as any[];

        formatLog(`Found ${rawRows.length} rows inside sheet: "${sheetName}"`);
        setProgress(30);

        if (rawRows.length === 0) {
          throw new Error("The uploaded sheet is completely empty.");
        }

        // Load existing database students from local IndexedDB
        formatLog("Querying offline database to check for existing records...");
        const existingStudentsList = await localDbService.getStudents();
        const existingStudentsMap: Record<string, Student> = {};
        existingStudentsList.forEach((st) => {
          const key = `${st.studentId}_${st.semester}`;
          existingStudentsMap[key] = st;
        });

        setProgress(50);
        let successCount = 0;
        let failCount = 0;
        let index = 0;

        for (const row of rawRows) {
          index++;
          const studentId = String(row.studentId || row.StudentId || row.ROLL_NO || row['Student ID'] || '').trim();
          
          if (!studentId) {
            formatLog(`⚠️ ROW ${index}: Skipped! Missing key 'studentId'.`);
            failCount++;
            continue;
          }

          const rawSemester = Number(row.semester || row.Semester || 1);
          const semester = !isNaN(rawSemester) ? Math.min(Math.max(rawSemester, 1), 8) : 1;
          const section = String(row.section || row.Section || 'A').trim().toUpperCase();
          const docId = `${studentId}_${semester}`;
          
          let targetStudent: Partial<Student> = {};

          if (allowedSubjectOnly) {
            // Teacher mode: Merges marks into EXISTING student record
            const dbKey = `${studentId}_${semester}`;
            const existingSt = existingStudentsMap[dbKey];

            if (!existingSt) {
              formatLog(`⚠️ Student ID ${studentId} is NOT registered in Semester ${semester}. Skip!`);
              failCount++;
              continue;
            }

            // Copy metadata
            targetStudent = { ...existingSt };
            
            // Set exclusive teacher subject marks
            const markVal = Number(row[allowedSubjectOnly] || row[allowedSubjectOnly.toUpperCase()] || 0);
            if (isNaN(markVal) || markVal < 0 || markVal > 100) {
              formatLog(`❌ Student ${studentId}: Invalid marks (${markVal}) ignored.`);
              failCount++;
              continue;
            }

            (targetStudent as any)[allowedSubjectOnly] = markVal;
            
            // Recalculate metrics
            targetStudent = calculateStudentMetrics(targetStudent);
          } else {
            // Admin mode: Fully populates student records
            const name = String(row.name || row.Name || row['Full Name'] || `Student ${studentId}`).trim();
            const branch = String(row.branch || row.Branch || row.Class || 'Computer Science').trim();
            const gender = (row.gender || row.Gender || 'Male') as 'Male' | 'Female' | 'Other';
            const hallTicketNumber = String(row.hallTicketNumber || row.HallTicket || row.HallTicketNumber || studentId).trim();
            const phoneNumber = String(row.phoneNumber || row.Phone || '').trim();
            const email = String(row.email || row.Email || `${studentId}@college.edu`).trim();
            const academicYear = String(row.academicYear || row.AcademicYear || '2025-2026').trim();
            const attendance = Number(row.attendance || row.Attendance || 75);
            const remarks = String(row.remarks || '').trim();

            const parsedScores: Partial<Student> = {
              os: row.os !== undefined ? Number(row.os) : undefined,
              dbms: row.dbms !== undefined ? Number(row.dbms) : undefined,
              dm: row.dm !== undefined ? Number(row.dm) : undefined,
              befa: row.befa !== undefined ? Number(row.befa) : undefined,
              coi: row.coi !== undefined ? Number(row.coi) : undefined,
              se: row.se !== undefined ? Number(row.se) : undefined,
              nodejs: row.nodejs !== undefined ? Number(row.nodejs) : undefined,
            };

            const fullStudentData: Partial<Student> = {
              studentId,
              hallTicketNumber,
              name,
              profileImage: row.profileImage || '',
              gender,
              branch,
              semester,
              section,
              phoneNumber,
              email,
              ...parsedScores,
              attendance: isNaN(attendance) ? 75 : attendance,
              academicYear,
              remarks,
              updatedAt: new Date().toISOString()
            };

            targetStudent = calculateStudentMetrics(fullStudentData);
            if (!targetStudent.createdAt) {
              targetStudent.createdAt = new Date().toISOString();
            }
          }

          // Write local database document
          try {
            await localDbService.saveStudent(docId, targetStudent as Student);
            successCount++;
          } catch (err) {
            console.error(`Offline write ROW ${index} failed:`, err);
            failCount++;
          }

          // fractional update progress
          const currentProgress = Math.min(50 + Math.floor((index / rawRows.length) * 50), 100);
          setProgress(currentProgress);
        }

        formatLog(`Offline synchronization complete. Success: ${successCount}. Fail/Skip: ${failCount}`);
        setStatus({
          type: 'success',
          message: `Successfully synced ${successCount} entries! Registered ${successCount} & skipped ${failCount}.`
        });
        setProgress(100);
        onUploadSuccess();
      } catch (err: any) {
        console.error("Bulk local sync halted: ", err);
        setStatus({
          type: 'error',
          message: err.message || "An error occurred compiling rows."
        });
        setProgress(0);
      } finally {
        setLoading(false);
      }
    };

    reader.readAsArrayBuffer(file);
    // Reset file input value
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <Layers size={18} className="text-slate-500" />
            Bulk Excel / CSV Sync Panel
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {allowedSubjectOnly 
              ? `Update students' ${allowedSubjectOnly.toUpperCase()} marks offline. Must contain 'studentId' and '${allowedSubjectOnly}' columns.`
              : "Generate fully computed student semester structures in offline IndexedDB."}
          </p>
        </div>

        <div>
          <label className="flex items-center gap-2 bg-slate-100 dark:bg-gray-800 dark:hover:bg-gray-700 hover:bg-slate-200 text-slate-800 dark:text-gray-100 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer border border-slate-200 dark:border-gray-700 transition duration-200 shadow-sm">
            <Upload size={14} />
            Choose Excel/CSV File
            <input 
              type="file" 
              accept=".xlsx, .xls, .csv" 
              className="hidden" 
              onChange={handleFileUpload}
              ref={fileInputRef}
              disabled={loading}
            />
          </label>
        </div>
      </div>

      {loading && (
        <div className="mt-4">
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
            <span>Executing Database batch uploads...</span>
            <span className="font-mono">{progress}%</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-gray-800 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-slate-900 dark:bg-sky-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      )}

      {status.type !== 'idle' && (
        <div className={`mt-4 p-4 rounded-xl flex items-start gap-3 text-xs ${
          status.type === 'success' 
            ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40' 
            : 'bg-rose-50 dark:bg-rose-950/20 text-rose-800 dark:text-rose-400 border border-rose-100 dark:border-rose-900/40'
        }`}>
          {status.type === 'success' ? <CheckCircle2 size={16} className="mt-0.5" /> : <AlertTriangle size={16} className="mt-0.5" />}
          <div>
            <strong className="font-bold flex block mb-0.5">{status.type === 'success' ? 'Ready!' : 'Process Interrupted'}</strong>
            <span>{status.message}</span>
          </div>
        </div>
      )}

      {logMessages.length > 0 && (
        <div className="mt-4 border border-slate-100 dark:border-gray-800 rounded-xl bg-slate-50 dark:bg-gray-950/40 p-3 max-h-36 overflow-y-auto font-mono text-[10px] text-gray-500 dark:text-gray-400 space-y-1 divide-y divide-slate-100 dark:divide-gray-900/60">
          <div className="flex items-center justify-between font-semibold pb-1.5 border-b border-slate-200 dark:border-gray-800 sticky top-0 bg-slate-50 dark:bg-black/40 text-slate-700 dark:text-gray-300">
            <span>ACTIVITY PROCESS LOG</span>
            <RefreshCw size={10} className={loading ? "animate-spin" : ""} />
          </div>
          {logMessages.map((log, i) => (
            <div key={i} className="pt-1">{log}</div>
          ))}
        </div>
      )}
    </div>
  );
};
