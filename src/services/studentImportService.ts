/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as XLSX from 'xlsx';
import { Student } from '../types';
import { calculateStudentMetrics } from '../utils/gradeUtils';
import { localDbService } from './localDbService';

export interface ImportRowError {
  row: number;
  message: string;
}

export interface ImportResult {
  total: number;
  imported: number;
  duplicates: number;
  failed: number;
  errors: ImportRowError[];
}

/**
 * Clean and find key headers from row object, ignoring spaces, case, and hyphens.
 */
function findValue(row: any, possibleKeys: string[]): any {
  for (const k of Object.keys(row)) {
    const cleanedKey = k.toLowerCase().replace(/[\s\-_]+/g, '');
    if (possibleKeys.some(expected => expected.toLowerCase().replace(/[\s\-_]+/g, '') === cleanedKey)) {
      return row[k];
    }
  }
  return undefined;
}

export const studentImportService = {
  /**
   * Parse a file (CSV or XLSX) into a list of row objects.
   */
  async parseFile(file: File): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const sheet = workbook.Sheets[firstSheetName];
          const jsonData = XLSX.utils.sheet_to_json(sheet);
          resolve(jsonData);
        } catch (error) {
          reject(new Error("Failed to parse sheet: " + (error instanceof Error ? error.message : String(error))));
        }
      };

      reader.onerror = () => {
        reject(new Error("File reading failed."));
      };

      reader.readAsArrayBuffer(file);
    });
  },

  /**
   * Validate, check duplicates, calculate metrics, and upload students sequentially.
   */
  async importStudents(
    parsedRows: any[],
    onProgress: (percentage: number, processed: number, total: number) => void
  ): Promise<ImportResult> {
    const total = parsedRows.length;
    let imported = 0;
    let duplicates = 0;
    let failed = 0;
    const errors: ImportRowError[] = [];

    // 1. Fetch all existing student IDs from our local IndexedDB database
    const existingIds = new Set<string>();
    try {
      const existingStudents = await localDbService.getStudents();
      existingStudents.forEach((st) => {
        if (st.studentId) {
          existingIds.add(st.studentId.toUpperCase().trim());
        }
      });
    } catch (err) {
      console.warn("Failed to retrieve existing students list, duplicate verification will be file-local: ", err);
    }

    // 2. Iterate and process each student locally
    for (let i = 0; i < total; i++) {
      const rawRow = parsedRows[i];
      const rowNum = i + 1; // 1-indexed for row visualization

      try {
        // Extract fields using relaxed keys resolver
        const studentIdRaw = findValue(rawRow, ['studentId', 'id', 'rollNo', 'rollNumber']);
        const nameRaw = findValue(rawRow, ['name', 'studentName', 'candidateName']);
        const semesterRaw = findValue(rawRow, ['semester', 'sem']);
        const sectionRaw = findValue(rawRow, ['section', 'sec']);
        const hallTicketRaw = findValue(rawRow, ['hallTicketNumber', 'hallTicket', 'htNo']);
        const branchRaw = findValue(rawRow, ['branch', 'department', 'dept']);
        const genderRaw = findValue(rawRow, ['gender', 'sex']);
        const phoneRaw = findValue(rawRow, ['phone', 'phoneNumber', 'telephone', 'mobile']);
        const emailRaw = findValue(rawRow, ['email', 'emailAddress', 'mail']);
        const attendanceRaw = findValue(rawRow, ['attendance', 'percentage', 'attn']);
        const academicYearRaw = findValue(rawRow, ['academicYear', 'year']);
        const remarksRaw = findValue(rawRow, ['remarks', 'comment', 'description']);

        // Check required fields
        if (!studentIdRaw) {
          errors.push({ row: rowNum, message: "Missing studentId" });
          failed++;
          continue;
        }
        if (!nameRaw) {
          errors.push({ row: rowNum, message: "Missing name" });
          failed++;
          continue;
        }
        if (!semesterRaw) {
          errors.push({ row: rowNum, message: "Missing semester" });
          failed++;
          continue;
        }
        if (!sectionRaw) {
          errors.push({ row: rowNum, message: "Missing section" });
          failed++;
          continue;
        }

        const studentId = String(studentIdRaw).trim();
        const semester = Number(semesterRaw);

        // Check duplicate
        if (existingIds.has(studentId.toUpperCase())) {
          errors.push({ row: rowNum, message: `Student ${studentId} already exists` });
          duplicates++;
          continue;
        }

        // Subject marks
        const os = findValue(rawRow, ['os', 'operatingSystem', 'operatingSystems']);
        const dbms = findValue(rawRow, ['dbms', 'databaseManagementSystems', 'database']);
        const dm = findValue(rawRow, ['dm', 'discreteMathematics', 'mathematics']);
        const befa = findValue(rawRow, ['befa', 'businessEconomics', 'financialAnalysis']);
        const coi = findValue(rawRow, ['coi', 'constitutionOfIndia', 'constitution']);
        const se = findValue(rawRow, ['se', 'softwareEngineering']);
        const nodejs = findValue(rawRow, ['nodejs', 'node', 'nodeJSDevelopment']);

        // Prepare raw sheet payload (flat + optional marks mapping nested structure)
        const studentPayload: Partial<Student> = {
          studentId,
          hallTicketNumber: hallTicketRaw ? String(hallTicketRaw).trim() : `HT-${studentId}`,
          name: String(nameRaw).trim(),
          semester,
          section: String(sectionRaw).trim().toUpperCase(),
          branch: branchRaw ? String(branchRaw).trim() : 'CSE',
          gender: genderRaw ? (String(genderRaw).trim() as any) : 'Male',
          phoneNumber: phoneRaw ? String(phoneRaw).trim() : '',
          email: emailRaw ? String(emailRaw).trim() : '',
          attendance: attendanceRaw !== undefined ? Number(attendanceRaw) : 80,
          academicYear: academicYearRaw ? String(academicYearRaw).trim() : '2025-26',
          remarks: remarksRaw ? String(remarksRaw).trim() : '',
          profileImage: findValue(rawRow, ['profileImage', 'photo', 'avatar', 'imageUrl']) || '',
          
          // Flat marks
          os: os !== undefined ? Number(os) : undefined,
          dbms: dbms !== undefined ? Number(dbms) : undefined,
          dm: dm !== undefined ? Number(dm) : undefined,
          befa: befa !== undefined ? Number(befa) : undefined,
          coi: coi !== undefined ? Number(coi) : undefined,
          se: se !== undefined ? Number(se) : undefined,
          nodejs: nodejs !== undefined ? Number(nodejs) : undefined,
        };

        // Complete calculations using core metrics engine
        const computed = calculateStudentMetrics(studentPayload) as Student;

        // Add additional required metadata structures
        const finalStudentDoc: Student = {
          ...computed,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        // 3. Write record under key: `${studentId}_${semester}`
        const docId = `${studentId}_${semester}`;
        await localDbService.saveStudent(docId, finalStudentDoc);

        // Add to local Set to prevent local duplicates within parsing batch
        existingIds.add(studentId.toUpperCase());
        imported++;

      } catch (err) {
        errors.push({ 
          row: rowNum, 
          message: `Technical Error: ${err instanceof Error ? err.message : String(err)}` 
        });
        failed++;
      }

      // Notify caller of progressive upload percentage
      const percentage = Math.round(((i + 1) / total) * 100);
      onProgress(percentage, i + 1, total);
    }

    return {
      total,
      imported,
      duplicates,
      failed,
      errors
    };
  }
};
