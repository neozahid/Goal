export type UserRole = 'admin' | 'staff' | 'student' | 'parent';
export type Language = 'en' | 'hi';

export interface CurrentUser {
  role: UserRole;
  name: string;
  title: string;
  studentId?: string;
  banner?: string;
  adminRole?: AdminAccessRole;
}

export interface SubjectMark {
  subject: string;
  maxMarks: number;
  obtained: number;
}

export interface ExamResult {
  examName: string;
  examDate: string;
  examType: string;
  subjects: SubjectMark[];
  totalMax: number;
  totalObtained: number;
  percentage: number;
  grade: string;
}

export interface Student {
  id: string;
  name: string;
  fatherName: string;
  motherName?: string;
  admissionNo?: string;
  batch: string;
  section?: string;
  gender?: 'Male' | 'Female' | 'Other';
  session?: string;
  status?: 'Active' | 'Inactive';
  photoUrl?: string;
  phone: string;
  parentPhone: string;
  password: string;
  feeAmount: number;
  feeMonths: Record<string, boolean>;
  attendance: number;
  todayStatus: 'Present' | 'Absent' | 'Late';
  attendanceLog: string[];
  examResults: ExamResult[];
}

export interface Course {
  id: string;
  title: string;
  titleHi: string;
  batchTag: string;
  schedule: string;
  fee: string;
  faculty: string;
  syllabus: string[];
}

export interface Topper {
  id: string;
  name: string;
  exam: string;
  score: string;
  rank: string;
  year: string;
}

export interface Notice {
  id: string;
  title: string;
  titleHi: string;
  date: string;
  category: string;
}

export interface PyqItem {
  id: string;
  title: string;
  classLevel: string;
  type: string;
  content: string;
  by: string;
}

export interface VideoLecture {
  id: string;
  title: string;
  ytId: string;
  classLevel: string;
  subject: string;
  faculty: string;
  thumb: string;
}

export interface CbtQuestion {
  q: string;
  opts: string[];
  ans: number;
  exp: string;
}

export interface CbtTest {
  id: string;
  title: string;
  posMark: number;
  negMark: number;
  durationMins: number;
  questions: CbtQuestion[];
}

export interface DoubtItem {
  id: string;
  studentName: string;
  teacher: string;
  subject: string;
  question: string;
  reply: string;
  date: string;
}

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  targetClass: string;
  message: string;
  date: string;
  status: 'New' | 'Contacted' | 'Admitted';
}

export interface FacultyMember {
  id: string;
  name: string;
  role: string;
  subjects: string;
  experience: string;
  phone?: string;
  salary?: number;
  designation?: string;
  assignedClass?: string;
  qualification?: string;
  status?: 'Active' | 'On Leave';
  image: string;
  bio: string;
}

export interface TimetableSlot {
  id: string;
  day: string;
  time: string;
  batch: string;
  subject: string;
  faculty: string;
  room: string;
}

export interface ExpenseItem {
  id: string;
  title: string;
  category: 'Rent' | 'Printing & OMR' | 'Faculty Stipend' | 'Utilities' | 'Other';
  amount: number;
  date: string;
  note?: string;
}

export interface SyllabusItem {
  id: string;
  batch: string;
  subject: string;
  chapter: string;
  faculty: string;
  status: 'Planned' | 'In Progress' | 'Completed';
  progressPct: number;
  notes?: string;
}

export interface SchoolSettings {
  schoolName: string;
  shortName: string;
  motto: string;
  affiliationNo: string;
  address: string;
  phone: string;
  defaultSession: string;
  defaultExam: string;
  passPercentage: number;
}

export type AdminAccessRole = 'super-admin' | 'fee-admin' | 'academic-admin';

export interface AdminAccount {
  id: string;
  username: string;
  email: string;
  displayName: string;
  title: string;
  role: AdminAccessRole;
  password: string;
  active: boolean;
}

export interface SchoolClass {
  id: string;
  name: string;
  order: number;
  sections: string[];
  defaultSubjects: string[];
  classTeacher: string;
  monthlyFee: number;
}

export interface Examination {
  id: string;
  name: string;
  session: string;
  examDate: string;
  classesScope: string;
  status: 'Upcoming' | 'Ongoing' | 'Completed';
}

export interface ReportCardSubject {
  name: string;
  maxMarks: number;
  obtainedMarks: number;
  remarks?: string;
}

export interface ReportCardRecord {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  section: string;
  admissionNo: string;
  rollNo: string;
  fatherName: string;
  motherName: string;
  session: string;
  examName: string;
  examDate: string;
  subjects: ReportCardSubject[];
  totalMax: number;
  totalObtained: number;
  percentage: number;
  grade: string;
  status: 'Pass' | 'Fail';
  rank?: string;
  batchTiming?: string;
  regularity?: string;
  testPerformance?: string;
  conceptClarity?: string;
  doubtParticipation?: string;
  presentation?: string;
  parentFeedback?: string;
  improvementTarget?: string;
  heightFeet?: string;
  weightKg?: string;
  uniform?: string;
  hair?: string;
  nail?: string;
  shoes?: string;
  attendance?: string;
  homeWork?: string;
  handWriting?: string;
  teacherRemarks?: string;
  createdAt: string;
}

export interface AttendanceEntry {
  studentId: string;
  studentName: string;
  rollNo: string;
  status: 'Present' | 'Absent' | 'Late';
  source?: 'Manual' | 'QR' | 'Biometric';
}

export interface AttendanceRegister {
  id: string;
  date: string; // YYYY-MM-DD
  className: string;
  section: string;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  totalCount: number;
  entries: AttendanceEntry[];
  updatedAt: string;
}

export interface ActivityLog {
  id: string;
  actorName: string;
  action: string;
  module: string;
  details: string;
  createdAt: string;
}

export interface OnlineAdmission {
  id: string;
  studentName: string;
  fatherName: string;
  motherName: string;
  targetClass: string;
  section: string;
  gender: 'Male' | 'Female' | 'Other';
  phone: string;
  address: string;
  previousSchool?: string;
  photoUrl?: string;
  submittedAt: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  assignedRollNo?: string;
  smsMessage?: string;
}

export interface OnlineAdmissionConfig {
  isOpen: boolean;
  session: string;
  admissionFee: number;
  headline: string;
}

export interface PortalState {
  students: Student[];
  courses: Course[];
  toppers: Topper[];
  notices: Notice[];
  pyqs: PyqItem[];
  videos: VideoLecture[];
  tests: CbtTest[];
  doubts: DoubtItem[];
  enquiries: Enquiry[];
  faculty: FacultyMember[];
  timetable: TimetableSlot[];
  expenses: ExpenseItem[];
  syllabus: SyllabusItem[];
  settings: SchoolSettings;
  adminAccounts: AdminAccount[];
  classes: SchoolClass[];
  examinations: Examination[];
  reportCards: ReportCardRecord[];
  attendanceRegisters: AttendanceRegister[];
  activityLogs: ActivityLog[];
  onlineAdmissions: OnlineAdmission[];
  onlineAdmissionConfig: OnlineAdmissionConfig;
}

export type PrintJob =
  | { kind: 'id-card'; student: Student }
  | { kind: 'fee-receipt'; student: Student; month: string }
  | { kind: 'admit-card'; student: Student }
  | { kind: 'report-card'; student: Student }
  | { kind: 'marksheet'; student: Student; examIndex: number; rank: number }
  | { kind: 'merit-list'; batch: string; examName: string }
  | { kind: 'bulk-id-cards'; students: Student[]; batchLabel: string }
  | { kind: 'bulk-admit-cards'; students: Student[]; batchLabel: string; examTitle: string }
  | {
      kind: 'certificate';
      student: Student;
      certType: 'Merit Certificate' | 'Bonafide Certificate' | 'Character Certificate';
      citation: string;
      issueDate: string;
    };
