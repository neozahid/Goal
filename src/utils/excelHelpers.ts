import * as XLSX from 'xlsx';
import { MONTHS } from '../data/seedData';
import type { ActivityLog, AttendanceRegister, Student } from '../types/portal';
import { getLatestResult } from './portalHelpers';

export function exportStudentsExcel(students: Student[]) {
  const rows = students.map((s) => {
    const paidMonths = MONTHS.filter((m) => Boolean(s.feeMonths?.[m]));
    const unpaidMonths = MONTHS.filter((m) => !s.feeMonths?.[m]);
    const latest = getLatestResult(s);
    return {
      'Roll No': s.id,
      'Admission No': s.admissionNo || '',
      'Student Name': s.name,
      "Father's Name": s.fatherName,
      "Mother's Name": s.motherName || '',
      Batch: s.batch,
      Section: s.section || 'A',
      Gender: s.gender || '',
      Session: s.session || '2026-27',
      Phone: s.phone,
      'Parent Phone': s.parentPhone,
      'Monthly Fee (INR)': s.feeAmount,
      'Paid Months': paidMonths.join(', '),
      'Pending Months': unpaidMonths.join(', '),
      'Due Amount (INR)': unpaidMonths.length * s.feeAmount,
      'Attendance %': s.attendance,
      'Today Status': s.todayStatus,
      'Latest Exam %': latest ? latest.percentage : '',
      'Latest Grade': latest ? latest.grade : '',
      Status: s.status || 'Active',
    };
  });

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Students');
  XLSX.writeFile(wb, `GCC_Panki_Students_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function downloadStudentImportTemplate() {
  const sample = [
    {
      name: 'Vikash Kumar',
      fatherName: 'Ramesh Prasad',
      motherName: 'Sita Devi',
      batch: 'Class 10th JAC/CBSE',
      section: 'A',
      gender: 'Male',
      phone: '9876501234',
      feeAmount: 800,
      admissionNo: 'ADM-2026-201',
    },
    {
      name: 'Anjali Kumari',
      fatherName: 'Mahendra Singh',
      motherName: 'Kiran Devi',
      batch: 'Class 12th Science (PCB)',
      section: 'A',
      gender: 'Female',
      phone: '9876505678',
      feeAmount: 1200,
      admissionNo: 'ADM-2026-202',
    },
  ];
  const ws = XLSX.utils.json_to_sheet(sample);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'ImportTemplate');
  XLSX.writeFile(wb, 'GCC_Panki_Student_Import_Template.xlsx');
}

export interface ParsedStudentRow {
  name: string;
  fatherName: string;
  motherName?: string;
  batch: string;
  section?: string;
  gender?: 'Male' | 'Female' | 'Other';
  phone: string;
  feeAmount?: number;
  admissionNo?: string;
}

export async function parseStudentsExcelFile(file: File): Promise<ParsedStudentRow[]> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const sheetName = wb.SheetNames[0];
  if (!sheetName) return [];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[sheetName], {
    defval: '',
  });

  const getField = (row: Record<string, unknown>, candidates: string[]): string => {
    const keys = Object.keys(row);
    for (const cand of candidates) {
      const match = keys.find((k) => k.trim().toLowerCase() === cand.toLowerCase());
      if (match && String(row[match]).trim()) {
        return String(row[match]).trim();
      }
    }
    return '';
  };

  const parsed: ParsedStudentRow[] = [];
  for (const row of rawRows) {
    const name = getField(row, ['name', 'student name', 'student', 'full name']);
    if (!name) continue;
    const fatherName =
      getField(row, ['fatherName', "father's name", 'father name', 'father', 'guardian']) ||
      'Guardian';
    const motherName = getField(row, ['motherName', "mother's name", 'mother name', 'mother']);
    const batch =
      getField(row, ['batch', 'class', 'className', 'course']) || 'Class 10th JAC/CBSE';
    const section = getField(row, ['section', 'sec']) || 'A';
    const rawGender = getField(row, ['gender', 'sex']).toLowerCase();
    const gender: 'Male' | 'Female' | 'Other' | undefined = rawGender.startsWith('f')
      ? 'Female'
      : rawGender.startsWith('m')
        ? 'Male'
        : rawGender
          ? 'Other'
          : undefined;
    const phone = getField(row, ['phone', 'mobile', 'contact', 'parent phone', 'parentPhone']).replace(
      /\D/g,
      '',
    );
    const rawFee = Number(
      getField(row, ['feeAmount', 'fee', 'monthly fee', 'monthly fee (inr)']),
    );
    const admissionNo = getField(row, ['admissionNo', 'admission no', 'adm no']);

    const entry: ParsedStudentRow = {
      name,
      fatherName,
      batch,
      section,
      phone: phone || '9876543210',
    };
    if (motherName) entry.motherName = motherName;
    if (gender) entry.gender = gender;
    if (Number.isFinite(rawFee) && rawFee > 0) entry.feeAmount = rawFee;
    if (admissionNo) entry.admissionNo = admissionNo;
    parsed.push(entry);
  }
  return parsed;
}

export function exportResultsExcel(students: Student[]) {
  const rows: Array<Record<string, string | number>> = [];
  students.forEach((s) => {
    s.examResults.forEach((er) => {
      rows.push({
        'Roll No': s.id,
        'Student Name': s.name,
        Batch: s.batch,
        'Exam Name': er.examName,
        Date: er.examDate,
        Type: er.examType,
        'Total Max': er.totalMax,
        Obtained: er.totalObtained,
        'Percentage %': er.percentage,
        Grade: er.grade,
        Subjects: er.subjects
          .map((sub) => `${sub.subject}: ${sub.obtained}/${sub.maxMarks}`)
          .join(' | '),
      });
    });
  });

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'ExamResults');
  XLSX.writeFile(wb, `GCC_Panki_Results_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function exportFeeLedgerExcel(students: Student[]) {
  const rows = students.map((s) => {
    const paid = MONTHS.filter((m) => Boolean(s.feeMonths?.[m]));
    const unpaid = MONTHS.filter((m) => !s.feeMonths?.[m]);
    const entry: Record<string, string | number> = {
      'Roll No': s.id,
      Student: s.name,
      Father: s.fatherName,
      Batch: s.batch,
      Phone: s.parentPhone || s.phone,
      'Monthly Fee': s.feeAmount,
      'Paid (INR)': paid.length * s.feeAmount,
      'Due (INR)': unpaid.length * s.feeAmount,
      'Pending Months': unpaid.join(', '),
    };
    MONTHS.forEach((m) => {
      entry[m] = s.feeMonths?.[m] ? 'PAID' : 'DUE';
    });
    return entry;
  });

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'FeeLedger');
  XLSX.writeFile(wb, `GCC_Panki_Fee_Ledger_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function exportAttendanceExcel(registers: AttendanceRegister[]) {
  const rows: Array<Record<string, string | number>> = [];
  registers.forEach((reg) => {
    reg.entries.forEach((e) => {
      rows.push({
        Date: reg.date,
        Batch: reg.className,
        Section: reg.section,
        'Roll No': e.rollNo,
        Student: e.studentName,
        Status: e.status,
        Source: e.source || 'Manual',
      });
    });
  });

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'AttendanceRegisters');
  XLSX.writeFile(wb, `GCC_Panki_Attendance_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function exportAuditLogExcel(logs: ActivityLog[]) {
  const rows = logs.map((l) => ({
    Timestamp: l.createdAt,
    Actor: l.actorName,
    Module: l.module,
    Action: l.action,
    Details: l.details,
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'AuditLog');
  XLSX.writeFile(wb, `GCC_Panki_Audit_Log_${new Date().toISOString().slice(0, 10)}.xlsx`);
}
