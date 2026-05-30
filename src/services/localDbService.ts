/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Student } from '../types';

const DB_NAME = 'ResultAnalysisDB';
const DB_VERSION = 1;
const STORE_NAME = 'students';

let dbInstance: IDBDatabase | null = null;
const listeners = new Set<(students: Student[]) => void>();

export const localDbService = {
  /**
   * Initialize local IndexedDB database and handle creation of stores.
   */
  async init(): Promise<IDBDatabase> {
    if (dbInstance) return dbInstance;
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      
      request.onerror = (event) => {
        console.error("IndexedDB open error", event);
        reject(new Error("Failed to open local database"));
      };

      request.onsuccess = async (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        dbInstance = db;
        try {
          await localDbService.seedIfEmpty(db);
        } catch (err) {
          console.error("Database seed error:", err);
        }
        resolve(dbInstance);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
    });
  },

  /**
   * Seed default mock students when database is initially initialized and empty.
   */
  async seedIfEmpty(db: IDBDatabase): Promise<void> {
    return new Promise((resolve) => {
      try {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const countRequest = store.count();

        countRequest.onsuccess = () => {
          if (countRequest.result === 0) {
            console.log("Seeding default student records into IndexedDB ResultAnalysisDB...");
            const defaultSeedStudents = [
              {
                id: 'ST01_4',
                studentId: 'ST01',
                hallTicketNumber: 'HT01',
                name: 'Rahul Sharma',
                profileImage: '',
                gender: 'Male' as const,
                branch: 'CSE',
                semester: 4,
                section: 'A',
                phoneNumber: '9876543210',
                email: 'rahul.sharma@college.edu',
                os: 85,
                dbms: 78,
                dm: 92,
                befa: 88,
                coi: 74,
                se: 82,
                nodejs: 90,
                totalMarks: 589,
                average: 84.14,
                sgpa: 8.41,
                cgpa: 8.41,
                passStatus: 'Pass' as const,
                attendance: 84,
                academicYear: '2025-2026',
                remarks: 'Role model student',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              },
              {
                id: '1001_1',
                studentId: '1001',
                hallTicketNumber: '1001',
                name: 'Amit Patel',
                profileImage: '',
                gender: 'Male' as const,
                branch: 'CSE',
                semester: 1,
                section: 'B',
                phoneNumber: '9812345678',
                email: 'amit.patel@college.edu',
                os: 45,
                dbms: 55,
                dm: 42,
                befa: 60,
                coi: 50,
                se: 48,
                nodejs: 46,
                totalMarks: 346,
                average: 49.43,
                sgpa: 5.3,
                cgpa: 5.3,
                passStatus: 'Pass' as const,
                attendance: 78,
                academicYear: '2025-2026',
                remarks: 'Shows steady classroom dedication',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              },
              {
                id: 'student_1',
                studentId: 'student',
                hallTicketNumber: 'student',
                name: 'Demo Student User',
                profileImage: '',
                gender: 'Female' as const,
                branch: 'CSE',
                semester: 1,
                section: 'A',
                phoneNumber: '9888877777',
                email: 'demo_user@college.edu',
                os: 95,
                dbms: 90,
                dm: 88,
                befa: 91,
                coi: 80,
                se: 85,
                nodejs: 89,
                totalMarks: 618,
                average: 88.29,
                sgpa: 8.95,
                cgpa: 8.95,
                passStatus: 'Pass' as const,
                attendance: 92,
                academicYear: '2025-2026',
                remarks: 'Outstanding performance',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              },
              {
                id: 'student123_1',
                studentId: 'student123',
                hallTicketNumber: 'student123',
                name: 'Test Student User',
                profileImage: '',
                gender: 'Male' as const,
                branch: 'CSE',
                semester: 1,
                section: 'C',
                phoneNumber: '9999999999',
                email: 'test_user@college.edu',
                os: 75,
                dbms: 70,
                dm: 68,
                befa: 72,
                coi: 65,
                se: 71,
                nodejs: 74,
                totalMarks: 495,
                average: 70.71,
                sgpa: 7.1,
                cgpa: 7.1,
                passStatus: 'Pass' as const,
                attendance: 80,
                academicYear: '2025-2026',
                remarks: 'Cooperative and hard working',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              }
            ];

            for (const st of defaultSeedStudents) {
              store.put(st);
            }
          }
          resolve();
        };

        countRequest.onerror = () => {
          resolve();
        };
      } catch (err) {
        console.error("Seed transaction error:", err);
        resolve();
      }
    });
  },

  /**
   * Retrieve all student records.
   */
  async getStudents(): Promise<Student[]> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result as Student[]);
      };

      request.onerror = () => {
        reject(new Error("Failed to load students list"));
      };
    });
  },

  /**
   * Save or update a specific student record.
   */
  async saveStudent(id: string, student: Student): Promise<void> {
    const db = await this.init();
    const payload = { ...student, id };
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(payload);

      request.onsuccess = () => {
        resolve();
        this.notifyListeners();
      };

      request.onerror = () => {
        reject(new Error("Failed to save student record"));
      };
    });
  },

  /**
   * Delete a student record by ID.
   */
  async deleteStudent(id: string): Promise<void> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => {
        resolve();
        this.notifyListeners();
      };

      request.onerror = () => {
        reject(new Error("Failed to delete student record"));
      };
    });
  },

  /**
   * Subscribe to real-time changes in the local students database.
   */
  subscribe(callback: (students: Student[]) => void): () => void {
    listeners.add(callback);
    // Send current cached or loaded records immediately
    this.getStudents().then((data) => {
      callback(data);
    }).catch(err => {
      console.error("Error sending initial subscribed data:", err);
    });

    return () => {
      listeners.delete(callback);
    };
  },

  /**
   * Broadcast updates to all registered listeners.
   */
  async notifyListeners(): Promise<void> {
    const data = await this.getStudents();
    listeners.forEach((callback) => {
      try {
        callback(data);
      } catch (err) {
        console.error("Error notifying listener:", err);
      }
    });
  }
};
