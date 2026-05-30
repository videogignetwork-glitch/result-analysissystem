/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { localDbService } from './localDbService';

/**
 * Service to handle student profile photo uploads, replacements, and deletions
 * completely offline using IndexedDB and Base64 encoding.
 */
export const studentPhotoService = {
  /**
   * Reads a file and converts it into a Base64 string.
   */
  async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve(reader.result as string);
      };
      reader.onerror = (error) => {
        reject(error);
      };
      reader.readAsDataURL(file);
    });
  },

  /**
   * Uploads a student profile photo to local IndexedDB and updates all semester records.
   * @param studentId The unique candidate roll/student ID
   * @param file The image File object
   * @returns The Base64 string of the uploaded photo
   */
  async uploadPhoto(studentId: string, file: File): Promise<string> {
    if (!studentId) {
      throw new Error("Student ID is required to upload a photo.");
    }

    const base64Data = await this.fileToBase64(file);

    // Synchronize this profileImage URL across ALL semester documents of this student
    await this.updateLocalProfileImage(studentId, base64Data);

    return base64Data;
  },

  /**
   * Deletes a student's profile photo and clears the profileImage field in local database.
   * @param studentId The student roll ID
   * @param existingUrl The current profile photo URL to delete (not needed offline, cleared in db)
   */
  async deletePhoto(studentId: string, existingUrl: string): Promise<void> {
    if (!studentId) {
      throw new Error("Student ID is required to delete a photo.");
    }

    // Clear the profile image on all semester records
    await this.updateLocalProfileImage(studentId, "");
  },

  /**
   * Updates all semester records for the given studentId in IndexedDB.
   */
  async updateLocalProfileImage(studentId: string, url: string): Promise<void> {
    const list = await localDbService.getStudents();
    const targeted = list.filter((st) => st.studentId === studentId);

    if (targeted.length === 0) {
      return;
    }

    for (const student of targeted) {
      const docId = student.id || `${student.studentId}_${student.semester}`;
      const updatedRecord = {
        ...student,
        profileImage: url,
        updatedAt: new Date().toISOString()
      };
      await localDbService.saveStudent(docId, updatedRecord);
    }
  }
};
