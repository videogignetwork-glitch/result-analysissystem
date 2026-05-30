import { Student } from '../types';

export const SUBJECTS_METADATA = [
  { code: 'os', name: 'Operating Systems' },
  { code: 'dbms', name: 'Database Management Systems' },
  { code: 'dm', name: 'Discrete Mathematics' },
  { code: 'befa', name: 'Business Economics & Financial Analysis' },
  { code: 'coi', name: 'Constitution of India' },
  { code: 'se', name: 'Software Engineering' },
  { code: 'nodejs', name: 'NodeJS Development' }
];

export function calculateGradePoints(marks: number): number {
  if (marks >= 90) return 10; // O (Outstanding)
  if (marks >= 80) return 9;  // A+ (Excellent)
  if (marks >= 70) return 8;  // A (Very Good)
  if (marks >= 60) return 7;  // B+ (Good)
  if (marks >= 50) return 6;  // B (Above Average)
  if (marks >= 40) return 5;  // C (Pass)
  return 0;                   // F (Fail)
}

export function calculateStudentMetrics(student: Partial<Student>): Partial<Student> {
  const subjectsKeys = ['os', 'dbms', 'dm', 'befa', 'coi', 'se', 'nodejs'] as const;
  
  let totalScore = 0;
  let count = 0;
  let hasFail = false;
  let totalCredits = 0;
  let weightedPoints = 0;
  
  // Assign simple academic credits: 3 credits for standard core subjects, 2 for constitution
  const creditsMap: Record<string, number> = {
    os: 3,
    dbms: 3,
    dm: 4,
    befa: 3,
    coi: 2,
    se: 3,
    nodejs: 3
  };

  subjectsKeys.forEach(sub => {
    const marks = student[sub];
    if (marks !== undefined && marks !== null) {
      totalScore += Number(marks);
      count++;
      
      if (Number(marks) < 40) {
        hasFail = true;
      }
      
      const gradePoint = calculateGradePoints(Number(marks));
      const cred = creditsMap[sub] || 3;
      weightedPoints += gradePoint * cred;
      totalCredits += cred;
    }
  });

  if (count === 0) return student;

  const average = Number((totalScore / count).toFixed(2));
  const passStatus = hasFail ? 'Fail' : 'Pass';
  const sgpa = totalCredits > 0 ? Number((weightedPoints / totalCredits).toFixed(2)) : 0;
  
  // CGPA is derived from SGPA. If they have a CGPA already we can blend it or make CGPA = SGPA + offset or standard blend.
  const finalCgpa = student.cgpa ? Number(((student.cgpa + sgpa) / 2).toFixed(2)) : sgpa;

  return {
    ...student,
    totalMarks: totalScore,
    average,
    sgpa,
    cgpa: finalCgpa,
    passStatus
  };
}
