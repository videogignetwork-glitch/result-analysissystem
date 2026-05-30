/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  X, 
  UploadCloud, 
  FileText, 
  CheckCircle, 
  AlertTriangle, 
  Plus, 
  Loader2, 
  ChevronRight, 
  RefreshCw,
  Eye
} from 'lucide-react';
import { studentImportService, ImportResult } from '../services/studentImportService';

interface StudentCSVImporterProps {
  onClose: () => void;
  onImportComplete?: () => void;
}

export const StudentCSVImporter: React.FC<StudentCSVImporterProps> = ({
  onClose,
  onImportComplete
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [processedCount, setProcessedCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [errorHeader, setErrorHeader] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      await processSelectedFile(e.target.files[0]);
    }
  };

  const processSelectedFile = async (selectedFile: File) => {
    const extension = selectedFile.name.split('.').pop()?.toLowerCase();
    if (extension !== 'csv' && extension !== 'xlsx') {
      setErrorHeader("Invalid file format. Please upload a .csv or .xlsx file.");
      return;
    }

    setFile(selectedFile);
    setErrorHeader(null);
    setLoading(true);
    setImportResult(null);

    try {
      const rows = await studentImportService.parseFile(selectedFile);
      setParsedRows(rows);
    } catch (err) {
      console.error(err);
      setErrorHeader(err instanceof Error ? err.message : "Failed to parse file.");
      setFile(null);
    } finally {
      setLoading(false);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleStartImport = async () => {
    if (parsedRows.length === 0) return;

    setIsUploading(true);
    setProgressPercent(0);
    setProcessedCount(0);
    setTotalCount(parsedRows.length);
    setErrorHeader(null);

    try {
      const result = await studentImportService.importStudents(
        parsedRows,
        (percent, processed, total) => {
          setProgressPercent(percent);
          setProcessedCount(processed);
        }
      );
      setImportResult(result);
      if (onImportComplete) {
        onImportComplete();
      }
    } catch (err) {
      console.error(err);
      setErrorHeader("Excel import failed completely: " + (err instanceof Error ? err.message : String(err)));
    } finally {
      setIsUploading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setParsedRows([]);
    setImportResult(null);
    setProgressPercent(0);
    setProcessedCount(0);
    setTotalCount(0);
    setErrorHeader(null);
    setShowPreview(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id="csv-importer-modal">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={!isUploading ? onClose : undefined}></div>

      {/* Modal Card */}
      <div className="relative bg-white dark:bg-gray-900 border border-slate-100 dark:border-gray-800 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col text-slate-800 dark:text-slate-100">
        
        {/* Header */}
        <header className="px-6 py-5 border-b border-slate-100 dark:border-gray-800/80 flex justify-between items-center bg-slate-50/50 dark:bg-gray-950/20">
          <div>
            <h3 className="text-base font-extrabold tracking-tight text-gray-950 dark:text-white uppercase font-mono">
              Bulk Import Students
            </h3>
            <span className="text-[10px] text-gray-400 font-medium">Support Excel (.xlsx) and Delimited text (.csv) structured candidate documents</span>
          </div>
          <button 
            onClick={onClose} 
            disabled={isUploading}
            className="p-1.5 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-slate-50 dark:hover:bg-gray-800 transition disabled:opacity-50 cursor-pointer"
          >
            <X size={18} />
          </button>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-left">
          
          {errorHeader && (
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900 text-rose-700 dark:text-rose-400 flex items-start gap-2.5 font-semibold">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <div>{errorHeader}</div>
            </div>
          )}

          {/* Phase 1: Upload / Drag Drop */}
          {!file && !loading && !importResult && (
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={triggerFileSelect}
              className={`border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition ${
                dragActive 
                  ? "border-slate-800 bg-slate-50/50 dark:border-sky-500 dark:bg-sky-950/10" 
                  : "border-slate-200 dark:border-gray-800 hover:border-slate-400 dark:hover:border-gray-700"
              }`}
            >
              <input 
                ref={fileInputRef}
                type="file"
                accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                className="hidden"
                onChange={handleFileChange}
              />
              <div className="p-4 bg-slate-100 dark:bg-gray-800 rounded-2xl mb-4 text-slate-800 dark:text-sky-400">
                <UploadCloud size={32} />
              </div>
              <p className="font-extrabold text-sm mb-1 text-slate-800 dark:text-white">
                Drag & Drop Student Document
              </p>
              <p className="text-gray-400 mb-4 max-w-sm">
                Strictly accepts structured student sheet directories formatted in `.csv` or `.xlsx` files
              </p>
              <button 
                type="button"
                className="bg-[#0F172A] dark:bg-sky-600 dark:hover:bg-sky-700 text-white rounded-xl px-4 py-2 font-bold hover:bg-slate-800 transition"
              >
                Browse Local File
              </button>
            </div>
          )}

          {/* Loading File state */}
          {loading && (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <Loader2 size={32} className="text-slate-800 dark:text-sky-500 animate-spin mb-3" />
              <div className="font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider font-mono">
                Decompressing Sheet Coordinates...
              </div>
            </div>
          )}

          {/* Phase 2: Preview parsed table before saving */}
          {file && !loading && !importResult && !isUploading && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-gray-800/50 border border-slate-150 dark:border-gray-800 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-800 dark:text-white truncate max-w-md">{file.name}</h4>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono">
                      {parsedRows.length} Candidate(s) Located
                    </span>
                  </div>
                </div>
                <button 
                  onClick={handleReset}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-gray-850 text-slate-500 dark:text-gray-400 hover:bg-slate-100 dark:hover:bg-gray-800 transition font-bold"
                >
                  Change File
                </button>
              </div>

              {/* Show Header Specs Alert */}
              <div className="p-3 bg-indigo-50/50 dark:bg-blue-950/10 border border-indigo-100 dark:border-blue-900 rounded-2xl text-[11px] text-indigo-700 dark:text-blue-400 flex gap-2.5 leading-relaxed font-semibold">
                <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                <div>
                  Required Columns verified: <code className="font-mono bg-indigo-100/50 dark:bg-blue-950/60 px-1 py-0.5 rounded">studentId</code>, <code className="font-mono bg-indigo-100/50 dark:bg-blue-950/60 px-1 py-0.5 rounded">name</code>, <code className="font-mono bg-indigo-100/50 dark:bg-blue-950/60 px-1 py-0.5 rounded">semester</code>, <code className="font-mono bg-indigo-100/50 dark:bg-blue-950/60 px-1 py-0.5 rounded">section</code>. Duplicate records with existing database roll numbers will be correctly filtered.
                </div>
              </div>

              {/* Action columns preview toggler */}
              <div className="flex justify-between items-center">
                <button 
                  type="button"
                  onClick={() => setShowPreview(!showPreview)}
                  className="flex items-center gap-1.5 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-350 cursor-pointer font-extrabold"
                >
                  <Eye size={13} />
                  {showPreview ? "Hide Preview Grid" : "Show Preview Grid"}
                </button>
              </div>

              {/* Scrollable Preview Grid */}
              {showPreview && (
                <div className="overflow-x-auto border border-slate-150 dark:border-gray-800 rounded-2xl max-h-56">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 dark:bg-gray-800/40 text-[9px] font-mono text-gray-400 uppercase border-b border-slate-150 dark:border-gray-800 font-extrabold">
                      <tr>
                        <th className="py-2.5 px-4">Student ID</th>
                        <th className="py-2.5 px-4">Hall Ticket</th>
                        <th className="py-2.5 px-4">Full Name</th>
                        <th className="py-2.5 px-4 text-center">Sem</th>
                        <th className="py-2.5 px-4 text-center">Sec</th>
                        <th className="py-2.5 px-4 text-center">Branch</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-gray-850 text-[10px] text-slate-600 dark:text-slate-300 font-medium">
                      {parsedRows.slice(0, 15).map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-gray-900/10">
                          <td className="py-2 px-4 uppercase font-bold font-mono">{row.studentId || row.studentid || row.id || row.rollNo || '-'}</td>
                          <td className="py-2 px-4 uppercase font-mono">{row.hallTicketNumber || row.hallticket || row.htNo || '-'}</td>
                          <td className="py-2 px-4 truncate max-w-[120px]">{row.name || row.studentName || '-'}</td>
                          <td className="py-2 px-4 text-center">{row.semester || row.sem || '-'}</td>
                          <td className="py-2 px-4 text-center font-bold uppercase">{row.section || row.sec || '-'}</td>
                          <td className="py-2 px-4 text-center uppercase font-bold text-slate-400">{row.branch || row.dept || '-'}</td>
                        </tr>
                      ))}
                      {parsedRows.length > 15 && (
                        <tr>
                          <td colSpan={6} className="py-2 px-4 text-center bg-slate-50/30 dark:bg-gray-900/10 text-gray-400 uppercase font-mono text-[9px] tracking-wider">
                            ... and {parsedRows.length - 15} more records below ...
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Start Trigger Button */}
              <button
                onClick={handleStartImport}
                className="w-full bg-[#0F172A] dark:bg-sky-600 hover:bg-slate-850 dark:hover:bg-sky-700 text-white font-extrabold rounded-2xl py-3 cursor-pointer select-none transition text-center text-xs flex items-center justify-center gap-2 shadow-sm"
              >
                <CheckCircle size={15} />
                Write & Synchronize {parsedRows.length} Portfolios
              </button>
            </div>
          )}

          {/* Phase 3: Upload Progress */}
          {isUploading && (
            <div className="py-6 space-y-4">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-widest font-mono">
                <span className="flex items-center gap-1.5">
                  <Loader2 size={13} className="text-slate-800 dark:text-sky-500 animate-spin" />
                  Synchronizing Students database
                </span>
                <span>{progressPercent}% COMPLETE</span>
              </div>

              {/* Loading progress bar */}
              <div className="w-full h-3 bg-slate-100 dark:bg-gray-950 rounded-full border border-slate-150 dark:border-gray-805 overflow-hidden">
                <div 
                  className="h-full bg-[#0F172A] dark:bg-sky-500 rounded-full transition-all duration-300 relative shadow-inner"
                  style={{ width: `${progressPercent}%` }}
                >
                  <div className="absolute inset-0 bg-white/10 animate-pulse"></div>
                </div>
              </div>

              <div className="text-center font-bold text-gray-400 text-[10px] uppercase font-mono tracking-widest">
                Uploading {processedCount} of {totalCount} Records Row-by-Row
              </div>
            </div>
          )}

          {/* Phase 4: Import Complete & Metrics Scorecard */}
          {importResult && (
            <div className="space-y-6">
              
              {/* Outcome Header card */}
              <div className="bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-100 dark:border-emerald-900 rounded-3xl p-5 text-center flex flex-col items-center justify-center space-y-2">
                <CheckCircle size={36} className="text-emerald-500" />
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-white uppercase tracking-wider font-mono">
                  Database Synchronization Completed
                </h4>
                <p className="text-gray-400 text-[11px] max-w-md">
                  Bulk transaction committed locally in IndexedDB database. Academic analytical graphs, directories, and attendance tallies updated immediately.
                </p>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-gray-950/50 border border-slate-150 dark:border-gray-850/60 text-center">
                  <span className="block text-gray-400 uppercase tracking-wider text-[9px] font-mono font-bold mb-1">TOTAL</span>
                  <strong className="text-lg font-extrabold text-slate-800 dark:text-white font-mono">{importResult.total}</strong>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-50/30 dark:bg-emerald-950/5 border border-emerald-100/40 dark:border-emerald-950 text-center">
                  <span className="block text-emerald-600 dark:text-emerald-400 uppercase tracking-wider text-[9px] font-mono font-bold mb-1">IMPORTED</span>
                  <strong className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">{importResult.imported}</strong>
                </div>
                <div className="p-4 rounded-2xl bg-orange-50/30 dark:bg-orange-950/5 border border-orange-100/40 dark:border-orange-950 text-center">
                  <span className="block text-orange-500 dark:text-orange-400 uppercase tracking-wider text-[9px] font-mono font-bold mb-1">DUPLICATES</span>
                  <strong className="text-lg font-extrabold text-orange-500 dark:text-orange-400 font-mono">{importResult.duplicates}</strong>
                </div>
                <div className="p-4 rounded-2xl bg-rose-50/30 dark:bg-rose-950/5 border border-rose-100/40 dark:border-rose-950 text-center">
                  <span className="block text-rose-500 dark:text-rose-400 uppercase tracking-wider text-[9px] font-mono font-bold mb-1">SKIPPED</span>
                  <strong className="text-lg font-extrabold text-rose-500 dark:text-rose-400 font-mono">{importResult.failed}</strong>
                </div>
              </div>

              {/* Error and warnings log */}
              {importResult.errors.length > 0 && (
                <div className="space-y-3">
                  <h5 className="font-extrabold text-slate-700 dark:text-gray-300 font-mono uppercase tracking-wider text-[10px]">
                    Detailed Import Activity Logs
                  </h5>
                  <div className="border border-slate-150 dark:border-gray-850 rounded-2xl overflow-hidden max-h-52 overflow-y-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50 dark:bg-gray-950/40 text-[9px] font-mono text-gray-400 dark:text-gray-500 uppercase border-b border-slate-150 dark:border-gray-850 font-extrabold">
                        <tr>
                          <th className="py-2 px-4 text-center">Sheet Line</th>
                          <th className="py-2 px-4">Action Status / Message</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-gray-850 text-[10px] font-mono">
                        {importResult.errors.map((err, index) => (
                          <tr key={index} className="hover:bg-slate-50/50 dark:hover:bg-gray-900/10">
                            <td className="py-1.5 px-4 text-center font-bold text-gray-400">Row {err.row}</td>
                            <td className="py-1.5 px-4 font-semibold text-orange-600 dark:text-orange-400">
                              {err.message}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Close / Repeat operations */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex-1 border border-slate-200 dark:border-gray-800 rounded-2xl py-3 font-extrabold hover:bg-slate-50 dark:hover:bg-gray-800 cursor-pointer text-center text-slate-600 dark:text-slate-300 transition"
                >
                  <RefreshCw size={13} className="inline mr-2" />
                  Import Another File
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 bg-[#0F172A] dark:bg-sky-650 rounded-2xl py-3 font-extrabold hover:bg-slate-800 text-white cursor-pointer text-center transition"
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
