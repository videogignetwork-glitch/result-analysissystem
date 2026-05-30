import React, { useRef } from 'react';
import { Student } from '../types';
import { SUBJECTS_METADATA, calculateGradePoints } from '../utils/gradeUtils';
import { Printer, Download, Award, Calendar, BookOpen, Clock } from 'lucide-react';

interface StudentCardPrintableProps {
  student: Student;
}

export const StudentCardPrintable: React.FC<StudentCardPrintableProps> = ({ student }) => {
  const printRef = useRef<HTMLDivElement>(null);

  const getLiteralGrade = (marks: number) => {
    if (marks >= 90) return 'O (Outstanding)';
    if (marks >= 80) return 'A+ (Excellent)';
    if (marks >= 70) return 'A (Very Good)';
    if (marks >= 60) return 'B+ (Good)';
    if (marks >= 50) return 'B (Above Average)';
    if (marks >= 40) return 'C (Pass)';
    return 'F (Fail)';
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-xl overflow-hidden p-6 md:p-8 max-w-4xl mx-auto">
      {/* Control Actions - hidden on printing */}
      <div className="flex justify-between items-center mb-6 pb-6 border-b border-gray-100 dark:border-gray-800 print:hidden">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Academic Transcript</h3>
          <p className="text-xs text-gray-500">Official statement of marks and credit evaluations</p>
        </div>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 bg-[#0F172A] dark:bg-sky-600 dark:hover:bg-sky-700 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-sm font-medium transition duration-200 cursor-pointer shadow-sm"
        >
          <Printer size={16} />
          Print / Save PDF
        </button>
      </div>

      {/* Official Certificate Layout */}
      <div ref={printRef} className="print:p-4 print:text-black">
        {/* Header (College Style) */}
        <div className="text-center mb-8 border-b-2 border-slate-900 dark:border-gray-700 pb-6">
          <div className="flex justify-center mb-2">
            <Award className="text-slate-900 dark:text-sky-500 w-12 h-12 print:text-black print:w-16 print:h-16" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white uppercase print:text-xl print:text-black">
            STATE UNIVERSITY OF TECHNOLOGY
          </h1>
          <p className="text-xs tracking-widest text-slate-500 dark:text-gray-400 font-mono uppercase print:text-[10px] print:text-gray-600 mt-1">
            Department of Computer Science & Engineering
          </p>
          <div className="mt-3 inline-block bg-slate-100 dark:bg-gray-800 text-slate-900 dark:text-gray-100 font-mono px-3 py-1 rounded text-xs px-2 py-0.5 border border-slate-200 dark:border-gray-700 font-bold uppercase print:bg-none print:border print:border-black print:text-black print:text-[10px]">
            SEMESTER {student.semester} EXAMINATION GRADE PROFILE
          </div>
        </div>

        {/* Student Profile Info */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start mb-8 pb-6 border-b border-slate-200 dark:border-gray-800 print:grid-cols-4 print:gap-4 print:pb-4 print:border-b">
          <div className="flex justify-center md:col-span-1 print:col-span-1">
            {student.profileImage ? (
              <img
                src={student.profileImage}
                alt={student.name}
                referrerPolicy="no-referrer"
                className="w-28 h-28 object-cover rounded-xl border-2 border-slate-200 dark:border-gray-700 print:w-24 print:h-24 print:border-black"
                id={`print-image-${student.studentId}`}
              />
            ) : (
              <div className="w-28 h-28 flex items-center justify-center bg-slate-100 dark:bg-gray-800 text-slate-400 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 print:w-24 print:h-24 print:border-black print:bg-slate-100">
                <span className="text-[10px] font-mono uppercase text-center p-2">No Photo Provided</span>
              </div>
            )}
          </div>

          <div className="md:col-span-3 grid grid-cols-2 gap-y-3 gap-x-6 text-sm text-gray-700 dark:text-gray-300 print:col-span-3 print:grid-cols-2 print:gap-y-2 print:text-xs print:text-black">
            <div>
              <span className="block text-xs text-gray-400 dark:text-gray-500 uppercase font-mono tracking-wider">Candidate Name</span>
              <strong className="text-gray-900 dark:text-white font-medium print:text-black">{student.name}</strong>
            </div>
            <div>
              <span className="block text-xs text-gray-400 dark:text-gray-500 uppercase font-mono tracking-wider">Hall Ticket Number</span>
              <strong className="text-gray-900 dark:text-white font-mono print:text-black">{student.hallTicketNumber}</strong>
            </div>
            <div>
              <span className="block text-xs text-gray-400 dark:text-gray-500 uppercase font-mono tracking-wider">Student ID (Roll No)</span>
              <strong className="text-gray-900 dark:text-white font-mono print:text-black">{student.studentId}</strong>
            </div>
            <div>
              <span className="block text-xs text-gray-400 dark:text-gray-500 uppercase font-mono tracking-wider">Academic Stream / Branch</span>
              <strong className="text-gray-900 dark:text-white print:text-black">{student.branch}</strong>
            </div>
            <div>
              <span className="block text-xs text-gray-400 dark:text-gray-500 uppercase font-mono tracking-wider">Semester & Section</span>
              <strong className="text-gray-900 dark:text-white print:text-black">Sem {student.semester} - Section {student.section}</strong>
            </div>
            <div>
              <span className="block text-xs text-gray-400 dark:text-gray-500 uppercase font-mono tracking-wider">Academic Year</span>
              <strong className="text-gray-900 dark:text-white print:text-black">{student.academicYear}</strong>
            </div>
          </div>
        </div>

        {/* Subjects Marks Table */}
        <div className="overflow-hidden border border-slate-200 dark:border-gray-800 rounded-xl mb-6 shadow-sm print:border-black print:rounded-none">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-gray-800 text-xs font-mono text-slate-500 dark:text-gray-400 uppercase tracking-widest border-b border-slate-200 dark:border-gray-800 print:bg-none print:border-b-2 print:border-black print:text-black font-bold">
                <th className="py-3 px-4">Subject Name</th>
                <th className="py-3 px-4 text-center">Subject Code</th>
                <th className="py-3 px-4 text-center">Marks Scored</th>
                <th className="py-3 px-4 text-center">Grade Points</th>
                <th className="py-3 px-4 text-center">Grade Letter</th>
                <th className="py-3 px-4 text-center">Pass Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-gray-800 text-sm md:text-xs print:divide-black print:text-black">
              {SUBJECTS_METADATA.map((sub) => {
                const marksValue = student[sub.code as keyof Student] as number | undefined;
                const isDefined = marksValue !== undefined && marksValue !== null;
                const gradePoints = isDefined ? calculateGradePoints(marksValue!) : 0;
                const gradeLetter = isDefined ? getLiteralGrade(marksValue!).split(' ')[0] : '-';
                
                return (
                  <tr key={sub.code} className="hover:bg-slate-50/50 dark:hover:bg-gray-800/20">
                    <td className="py-3 px-4 font-medium text-gray-900 dark:text-gray-100 print:text-black">{sub.name}</td>
                    <td className="py-3 px-4 font-mono text-center text-gray-500 dark:text-gray-400 print:text-black">{sub.code.toUpperCase()}</td>
                    <td className="py-3 px-4 font-semibold font-mono text-center text-gray-900 dark:text-gray-100 print:text-black">
                      {isDefined ? marksValue : 'N/A'}
                    </td>
                    <td className="py-3 px-4 font-mono text-center text-gray-700 dark:text-gray-300 print:text-black">
                      {isDefined ? gradePoints : '-'}
                    </td>
                    <td className="py-3 px-4 font-semibold font-mono text-center text-gray-700 dark:text-gray-300 print:text-black">
                      {gradeLetter}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {isDefined ? (
                        marksValue! >= 40 ? (
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium print:text-black">Pass</span>
                        ) : (
                          <span className="text-rose-600 dark:text-rose-400 font-medium print:text-black">Fail</span>
                        )
                      ) : (
                        <span className="text-gray-400 dark:text-gray-600">-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Dynamic Aggregates Indicators */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 bg-slate-50 dark:bg-gray-800/40 p-4 rounded-xl border border-slate-100 dark:border-gray-800 print:grid-cols-4 print:bg-none print:border-black print:rounded-none">
          <div className="p-2 text-center border-r border-slate-200 dark:border-gray-800 print:border-r print:border-black">
            <span className="block text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-widest font-mono">Weighted SGPA</span>
            <strong className="text-xl font-bold font-mono text-slate-800 dark:text-white print:text-black">
              {student.sgpa !== undefined ? student.sgpa.toFixed(2) : 'N/A'}
            </strong>
          </div>
          <div className="p-2 text-center md:border-r border-slate-200 dark:border-gray-800 print:border-r print:border-black">
            <span className="block text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-widest font-mono">Cumulative CGPA</span>
            <strong className="text-xl font-bold font-mono text-slate-800 dark:text-white print:text-black">
              {student.cgpa !== undefined ? student.cgpa.toFixed(2) : 'N/A'}
            </strong>
          </div>
          <div className="p-2 text-center border-r border-slate-200 dark:border-gray-800 print:border-r print:border-black">
            <span className="block text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-widest font-mono">Attendance</span>
            <strong className="text-xl font-bold font-mono text-slate-800 dark:text-white print:text-black">
              {student.attendance !== undefined ? `${student.attendance}%` : 'N/A'}
            </strong>
          </div>
          <div className="p-2 text-center">
            <span className="block text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-widest font-mono">Pass Status</span>
            <strong className="text-xl font-bold text-slate-800 dark:text-white print:text-black">
              {student.passStatus || 'Fail'}
            </strong>
          </div>
        </div>

        {/* Remarks & Signatures */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-dashed border-slate-300 dark:border-gray-800 print:grid-cols-2 print:border-black">
          <div>
            <h4 className="text-xs uppercase font-mono text-gray-400 dark:text-gray-500 tracking-widest mb-1">Academic Remarks</h4>
            <p className="text-sm italic text-gray-600 dark:text-gray-300 print:text-black print:text-xs">
              {student.remarks || "Satisfactory academic progress observed. Recommended to continue building skill capacity."}
            </p>
          </div>
          <div className="flex flex-col items-center justify-end md:items-end text-center md:text-right print:items-end print:text-right">
            <div className="w-48 border-b border-slate-900 dark:border-gray-500 mt-8 mb-1 print:border-black"></div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-gray-400 dark:text-gray-500">HEAD OF DEPARTMENT</span>
          </div>
        </div>
      </div>
    </div>
  );
};
