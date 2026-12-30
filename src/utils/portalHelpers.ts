import type { ExamResult, Student } from '../types/portal';

export function getLatestResult(student: Student): ExamResult | null {
  if (!student.examResults || student.examResults.length === 0) return null;
  return student.examResults[0];
}

export function computeBatchRank(
  students: Student[],
  studentId: string,
  batch: string,
  examName: string,
): number {
  const peers = students
    .filter((s) => s.batch === batch)
    .map((s) => {
      const res = s.examResults.find((r) => r.examName === examName) || getLatestResult(s);
      return { id: s.id, pct: res ? res.percentage : -1 };
    })
    .filter((p) => p.pct >= 0)
    .sort((a, b) => b.pct - a.pct);

  const idx = peers.findIndex((p) => p.id === studentId);
  return idx >= 0 ? idx + 1 : 1;
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportStudentsCSV(students: Student[]): void {
  const header = ['Roll No', 'Name', 'Father Name', 'Batch', 'Phone', 'Attendance %', 'Latest %', 'Grade'];
  const rows = students.map((s) => {
    const lr = getLatestResult(s);
    return [
      s.id,
      `"${s.name}"`,
      `"${s.fatherName}"`,
      `"${s.batch}"`,
      s.phone,
      `${s.attendance}%`,
      lr ? `${lr.percentage}%` : 'N/A',
      lr ? lr.grade : 'N/A',
    ].join(',');
  });
  downloadTextFile(
    `GCC_Panki_Students_${new Date().toISOString().slice(0, 10)}.csv`,
    [header.join(','), ...rows].join('\n'),
    'text/csv;charset=utf-8',
  );
}

export function exportAllResultsCSV(students: Student[], batchFilter: string): void {
  const filtered =
    batchFilter === 'all' ? students : students.filter((s) => s.batch === batchFilter);
  const header = ['Roll No', 'Name', 'Batch', 'Exam Name', 'Total Obtained', 'Total Max', 'Percentage', 'Grade'];
  const rows: string[] = [];
  filtered.forEach((s) => {
    s.examResults.forEach((r) => {
      rows.push(
        [
          s.id,
          `"${s.name}"`,
          `"${s.batch}"`,
          `"${r.examName}"`,
          r.totalObtained,
          r.totalMax,
          `${r.percentage}%`,
          r.grade,
        ].join(','),
      );
    });
  });
  downloadTextFile(
    `GCC_Panki_Results_${new Date().toISOString().slice(0, 10)}.csv`,
    [header.join(','), ...rows].join('\n'),
    'text/csv;charset=utf-8',
  );
}

export function formatWhatsAppReminderUrl(student: Student, pendingMonths: string[]): string {
  const cleanPhone = (student.parentPhone || student.phone || '').replace(/\D/g, '');
  const phoneWithCountry = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
  const text = `Namaste ${student.fatherName || 'Parent'}, Goal Coaching Centre (GCC Panki) fee reminder for ${student.name} (${student.id}, ${student.batch}): ${pendingMonths.length} month(s) pending (${pendingMonths.join(', ')}) at ₹${student.feeAmount}/month. Please clear at Satyari Chowk office.`;
  return `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(text)}`;
}
