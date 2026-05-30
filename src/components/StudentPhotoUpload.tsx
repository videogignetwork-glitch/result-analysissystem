/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Upload, RefreshCw, Trash2, Camera, Loader2 } from 'lucide-react';
import { studentPhotoService } from '../services/studentPhotoService';

interface StudentPhotoUploadProps {
  studentId: string;
  currentPhotoUrl: string;
  studentName: string;
  onPhotoChanged?: (newUrl: string) => void;
}

export const StudentPhotoUpload: React.FC<StudentPhotoUploadProps> = ({
  studentId,
  currentPhotoUrl,
  studentName,
  onPhotoChanged
}) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Supported formats
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError("Supported file types: JPG, JPEG, PNG, WEBP");
      return;
    }

    // Limit to 5 MB
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setError("Maximum file size: 5 MB");
      return;
    }

    setError(null);
    setUploading(true);

    try {
      // If of replacing we can first delete the old photo reference in standard flows
      // and upload the new one.
      const downloadURL = await studentPhotoService.uploadPhoto(studentId, file);
      if (onPhotoChanged) {
        onPhotoChanged(downloadURL);
      }
    } catch (err) {
      console.error("Photo upload failed: ", err);
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handlePhotoDelete = async () => {
    if (!window.confirm(`Are you sure you want to remove the photo for ${studentName}?`)) {
      return;
    }

    setUploading(true);
    setError(null);

    try {
      await studentPhotoService.deletePhoto(studentId, currentPhotoUrl);
      if (onPhotoChanged) {
        onPhotoChanged("");
      }
    } catch (err) {
      console.error("Photo deletion failed: ", err);
      setError(err instanceof Error ? err.message : "Deletion failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-2" id={`photo-uploader-${studentId}`}>
      {/* Thumbnail or Avatar circle */}
      <div className="relative w-8 h-8 rounded-lg overflow-hidden border border-slate-150 bg-slate-50 dark:border-gray-850 dark:bg-gray-950 flex items-center justify-center">
        {currentPhotoUrl ? (
          <img 
            src={currentPhotoUrl} 
            alt={studentName} 
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-[10px] font-mono tracking-tighter text-gray-400 font-bold uppercase">
            {studentName.substring(0, 2)}
          </div>
        )}
        
        {uploading && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <Loader2 size={12} className="text-white animate-spin" />
          </div>
        )}
      </div>

      {/* Upload actions panel */}
      <div className="flex items-center gap-1">
        {currentPhotoUrl ? (
          <>
            <label className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-gray-800 text-slate-500 dark:text-gray-400 transition cursor-pointer relative" title="Replace Photo">
              <RefreshCw size={12} className={uploading ? "animate-spin" : ""} />
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handlePhotoUpload} 
                disabled={uploading}
              />
            </label>
            <button
              onClick={handlePhotoDelete}
              disabled={uploading}
              className="p-1.5 rounded-md hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20 text-slate-500 transition cursor-pointer"
              title="Delete Photo"
            >
              <Trash2 size={12} />
            </button>
          </>
        ) : (
          <label className="flex items-center gap-1 p-1 px-2 rounded-md border border-slate-200 dark:border-gray-800 hover:bg-slate-50 dark:hover:bg-gray-800/50 text-[10px] font-extrabold text-slate-600 dark:text-gray-300 transition cursor-pointer" title="Upload Photo">
            <Camera size={11} />
            Upload
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              onChange={handlePhotoUpload} 
              disabled={uploading}
            />
          </label>
        )}
      </div>

      {error && (
        <span className="text-[10px] text-rose-500 font-medium select-none max-w-[100px] truncate" title={error}>
          {error}
        </span>
      )}
    </div>
  );
};
