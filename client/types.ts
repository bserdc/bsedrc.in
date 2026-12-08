export type PortalRole = 
  | 'public' 
  | 'admin' 
  | 'district' 
  | 'block' 
  | 'school' 
  | 'teacher' 
  | 'student' 
  | 'staff';

export type AuthRole = Exclude<PortalRole, 'public'>;

export interface DashboardMetrics {
  totalStudents: number;
  registeredSchools: number;
  totalStaff: number;
  districtsCovered: number;
  totalBlocks: number;
  totalApplications: number;
  pendingVerification: number;
  activeExaminations: number;
  presentStaffToday: number;
  absentStaffToday: number;
  pendingComplaints: number;
}

export interface DistrictItem {
  id: string;
  code: string;
  nameHi: string;
  nameEn: string;
  division: string;
  totalBlocks: number;
  totalSchools: number;
}

export interface BlockItem {
  id: string;
  districtId: string;
  districtName: string;
  code: string;
  nameHi: string;
  nameEn: string;
  brcCenter: string;
}

export interface SchoolItem {
  id: string;
  udiseCode: string;
  nameHi: string;
  nameEn: string;
  districtId: string;
  districtName: string;
  blockId: string;
  blockName: string;
  principalName: string;
  contactPhone: string;
  contactEmail: string;
  totalStudents: number;
  verifiedStudents: number;
}

export interface StaffItem {
  id: string;
  staffCode: string;
  nameHi: string;
  nameEn: string;
  designation: string;
  mobile: string;
  email: string;
  district: string;
  block: string;
  workplace: string;
  joiningDate: string;
  employmentType: string;
  serviceStatus: string;
  aadhaarVerified: boolean;
  photoVerified: boolean;
  assignedExamDuty: string;
  examDutyProgress: number;
  todayStatus: 'Present' | 'Late Entry' | 'Absent' | 'Half Day';
  todayInTime?: string;
  todayOutTime?: string;
  todayWorkingHours?: string;
  monthlyAttendance: string;
  monthlyPresentDays: number;
  monthlyAbsentDays: number;
  monthlyLeaveDays: number;
  monthlyLateDays: number;
  payableDays: number;
}

export interface AttendanceRecord {
  id: string;
  staffId: string;
  staffCode: string;
  staffName: string;
  date: string;
  inTime: string;
  outTime?: string;
  workingHours?: string;
  status: 'Present' | 'Late Entry' | 'Absent' | 'Half Day';
  gpsLat: number;
  gpsLng: number;
  geofenced: boolean;
  deviceUuid: string;
  ntpTimestamp: string;
}

export interface StudentApplicationItem {
  id: string;
  applicationNo: string;
  rollCode: string;
  rollNo: string;
  studentNameHi: string;
  studentNameEn: string;
  fatherName: string;
  motherName: string;
  dob: string;
  gender: string;
  category: string;
  schoolName: string;
  blockName: string;
  districtName: string;
  examTitle: string;
  examClass: string;
  academicYear: string;
  currentStage: number; // 1 to 7
  stageName: string;
  submissionDate: string;
  isSchoolVerified: boolean;
  isBlockVerified: boolean;
  isDistrictVerified: boolean;
  isApproved: boolean;
  admitCardGenerated: boolean;
  admitCardNo?: string;
  examCentreName?: string;
  resultPublished: boolean;
  certificateGenerated: boolean;
  certificateNo?: string;
}

export interface AdmitCardSearchResult {
  applicationNo: string;
  studentName: string;
  studentNameEn: string;
  schoolName: string;
  examTitle: string;
  admitCardGenerated: boolean;
  currentStage: number;
}

export interface SubjectMarksItem {
  code: string;
  nameHi: string;
  nameEn: string;
  theory: number;
  theoryMax: number;
  practical: number;
  practicalMax: number;
  total: number;
  totalMax: number;
  grade: string;
}

export interface StudentResultItem {
  applicationNo: string;
  rollCode: string;
  rollNo: string;
  studentNameHi: string;
  studentNameEn: string;
  fatherName: string;
  motherName: string;
  dob: string;
  schoolName: string;
  blockName: string;
  districtName: string;
  examTitle: string;
  academicYear: string;
  subjects: SubjectMarksItem[];
  totalObtained: number;
  totalMax: number;
  percentage: number;
  rankState: number;
  rankDistrict: number;
  rankBlock: number;
  division: string;
  resultStatus: 'Distinction' | 'First Division' | 'Second Division' | 'Pass' | 'Fail';
  publishedDate: string;
  certificateNo: string;
}

export interface DigitalCertificateData {
  certificateNumber: string;
  studentName: string;
  studentNameEn?: string;
  fatherName: string;
  motherName: string;
  schoolName: string;
  district: string;
  block: string;
  rollCode: string;
  rollNo: string;
  examination: string;
  academicYear: string;
  division: string;
  rankDisplay: string;
  issueDate: string;
  authorizedSignatory: string;
  status: string;
  encryptedQrCode: string;
}

export interface GalleryItem {
  id: string;
  title?: string;
  titleHi: string;
  titleEn: string;
  image_url: string;
  videoUrl?: string | null;
  category?: string;
  publishDate?: string;
}

export interface NoticeItem {
  id: string;
  noticeNo: string;
  titleHi: string;
  titleEn: string;
  category: string;
  publishDate: string;
  isUrgent: boolean;
  fileSize: string;
  pdfAttachment?: string | null;
}

export interface ComplaintItem {
  id: string;
  ticketNo: string;
  name: string;
  phone: string;
  district: string;
  category: string;
  subject: string;
  description: string;
  priority: 'Urgent' | 'High' | 'Normal';
  status: 'Pending' | 'In Progress' | 'Resolved';
  createdAt: string;
}

export interface AuditLogItem {
  id: string;
  actor: string;
  role: string;
  action: string;
  entity: string;
  ip: string;
  timestamp: string;
}
