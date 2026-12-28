import {
  DashboardMetrics,
  DistrictItem,
  BlockItem,
  SchoolItem,
  StaffItem,
  AttendanceRecord,
  StudentApplicationItem,
  StudentResultItem,
  DigitalCertificateData,
  NoticeItem,
  GalleryItem,
  ComplaintItem,
  AuditLogItem,
} from '../types';

const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
const isLocalDevelopment = ['localhost', '127.0.0.1'].includes(window.location.hostname);
export const API_BASE_URL = (configuredApiBaseUrl || (isLocalDevelopment ? window.location.origin : 'https://bsedrc-backend-ruddy.vercel.app')).replace(/\/$/, '');
export const API_BASE = `${API_BASE_URL}/api`;

export async function apiFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers);
  const token = localStorage.getItem('bsedrc.authToken');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const requestUrl = typeof input === 'string' && input.startsWith('/api')
    ? `${API_BASE_URL}${input}`
    : input;
  return fetch(requestUrl, { ...init, headers });
}

export const api = {
  async admin(path: string, init?: RequestInit) {
    const res = await apiFetch(`/api/admin-dashboard${path}`, init);
    const json = await res.json();
    if (!res.ok || !json.success) throw new Error(json.message || 'Admin action failed');
    return json;
  },

  async addGalleryImage(data: { title: string; category: string; image_url: string }) { return (await this.admin('/gallery', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })).data; },
  async uploadGalleryPhoto(file: File) { const res = await apiFetch(`/api/admin-dashboard/gallery/upload?fileName=${encodeURIComponent(file.name)}`, { method: 'POST', headers: { 'Content-Type': file.type }, body: file }); const json = await res.json(); if (!res.ok || !json.success) throw new Error(json.message || 'Photo upload failed'); return json.data.image_url as string; },
  async deleteGalleryImage(id: string) { return this.admin(`/gallery/${id}`, { method: 'DELETE' }); },
  async addStaff(data: Record<string, unknown>) { return (await this.admin('/staff', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })).data; },
  async getAdminStaff() { return (await this.admin('/staff')).data; },
  async uploadEmployeePhoto(file: File) { const res = await apiFetch(`/api/admin-dashboard/staff/upload?fileName=${encodeURIComponent(file.name)}`, { method: 'POST', headers: { 'Content-Type': file.type }, body: file }); const text = await res.text(); let json: any = {}; try { json = text ? JSON.parse(text) : {}; } catch { /* use HTTP error below */ } if (!res.ok || !json.success) throw new Error(json.message || `Photo upload failed (${res.status})`); return json.data.url as string; },
  async uploadNoticePdf(file: File) { const res = await apiFetch(`/api/admin-dashboard/notices/upload?fileName=${encodeURIComponent(file.name)}`, { method: 'POST', headers: { 'Content-Type': 'application/pdf' }, body: file }); const json = await res.json(); if (!res.ok || !json.success) throw new Error(json.message || 'PDF upload failed'); return json.data.url as string; },
  async deleteStaff(id: string) { return this.admin(`/staff/${id}`, { method: 'DELETE' }); },
  async getStaffDetails(id: string) { return (await this.admin(`/staff/${id}/details`)).data; },
  async updateStaffAccount(id: string, data: Record<string, unknown>) { return (await this.admin(`/staff/${id}/account`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })).data; },
  async importStudents(students: unknown[]) { return this.admin('/students/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ students }) }); },
  async getAdminGallery() { return (await this.admin('/gallery')).data; },
  async getAdminRegistrations() { return (await this.admin('/registrations')).data; },
  async updateRegistration(id: string, data: Record<string, unknown>) { return (await this.admin(`/registrations/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })).data; },
  async deleteRegistration(id: string) { return this.admin(`/registrations/${id}`, { method: 'DELETE' }); },
  async updateStaff(id: string, data: Record<string, string>) { return (await this.admin(`/staff/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })).data; },
  async getMetrics(): Promise<DashboardMetrics> {
    const res = await apiFetch(`${API_BASE}/stats`);
    const json = await res.json();
    return [{ id: 'ALL_BLOCKS', nameEn: 'All Blocks', nameHi: 'सभी प्रखंड', districtName: 'All Districts', districtId: '' } as BlockItem, ...(json.data || [])];
  },

  async getDistricts(): Promise<DistrictItem[]> {
    const res = await apiFetch(`${API_BASE}/districts`);
    const json = await res.json();
    return json.data;
  },

  async getBlocks(districtId?: string): Promise<BlockItem[]> {
    const url = districtId ? `${API_BASE}/blocks?districtId=${districtId}` : `${API_BASE}/blocks`;
    const res = await apiFetch(url);
    const json = await res.json();
    return json.data;
  },

  async getSchools(districtId?: string, blockId?: string): Promise<SchoolItem[]> {
    const params = new URLSearchParams();
    if (districtId) params.append('districtId', districtId);
    if (blockId) params.append('blockId', blockId);
    const res = await apiFetch(`${API_BASE}/schools?${params.toString()}`);
    const json = await res.json();
    return json.data;
  },

  async getStaff(district?: string, block?: string, search?: string): Promise<StaffItem[]> {
    const params = new URLSearchParams();
    if (district) params.append('district', district);
    if (block) params.append('block', block);
    if (search) params.append('search', search);
    const res = await apiFetch(`${API_BASE}/staff?${params.toString()}`);
    const json = await res.json();
    return json.data;
  },
  async getMyStaff() { const res = await apiFetch(`${API_BASE}/staff/me`); const json = await res.json(); if (!res.ok || !json.success) throw new Error(json.message || 'Employee profile not found'); return json.data as Partial<StaffItem>; },
  async getMyRegistrations() { const res = await apiFetch(`${API_BASE}/student-registration/employee-submissions`); const json = await res.json(); if (!res.ok || !json.success) throw new Error(json.message || 'Unable to load registrations'); return json.data || []; },
  async getEmployeeRegistrationList() { const res = await apiFetch(`${API_BASE}/student-registration/employee-registration-list`); const json = await res.json(); if (!res.ok || !json.success) throw new Error(json.message || 'Unable to load student registrations'); return json.data || []; },
  async updateMyRegistration(id: string, data: Record<string, unknown>) { const res = await apiFetch(`${API_BASE}/student-registration/employee-submissions/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); const json = await res.json(); if (!res.ok || !json.success) throw new Error(json.message || 'Unable to update registration'); return json.data; },
  async deleteMyRegistration(id: string) { const res = await apiFetch(`${API_BASE}/student-registration/employee-submissions/${id}`, { method: 'DELETE' }); const json = await res.json(); if (!res.ok || !json.success) throw new Error(json.message || 'Unable to delete registration'); return json; },

  async updateStaffDutyProgress(staffId: string, progress: number): Promise<StaffItem> {
    const res = await apiFetch(`${API_BASE}/staff/update-progress`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ staffId, progress }),
    });
    const json = await res.json();
    return json.data;
  },

  async getAttendance(staffId?: string, date?: string): Promise<AttendanceRecord[]> {
    const params = new URLSearchParams();
    if (staffId) params.append('staffId', staffId);
    if (date) params.append('date', date);
    const res = await apiFetch(`${API_BASE}/attendance?${params.toString()}`);
    const json = await res.json();
    return json.data;
  },

  async punchAttendance(params: {
    staffId: string;
    lat: number;
    lng: number;
    deviceUuid?: string;
  }): Promise<{ message: string; data: AttendanceRecord }> {
    const res = await apiFetch(`${API_BASE}/attendance/punch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Punch failed');
    return json;
  },

  async getApplications(stage?: number | string, rollCode?: string, rollNo?: string, search?: string): Promise<StudentApplicationItem[]> {
    const params = new URLSearchParams();
    if (stage) params.append('stage', String(stage));
    if (rollCode) params.append('rollCode', rollCode);
    if (rollNo) params.append('rollNo', rollNo);
    if (search) params.append('search', search);
    const res = await apiFetch(`${API_BASE}/applications?${params.toString()}`);
    const json = await res.json();
    return json.data;
  },

  async verifyApplication(applicationId: string, role: string): Promise<StudentApplicationItem> {
    const res = await apiFetch(`${API_BASE}/applications/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ applicationId, role }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Verification failed');
    return json.data;
  },

  async searchResult(registrationNo: string, rollNo: string): Promise<StudentResultItem> {
    const res = await apiFetch(`${API_BASE}/results/search?registrationNo=${encodeURIComponent(registrationNo)}&rollNo=${encodeURIComponent(rollNo)}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Result not found');
    return json.data;
  },

  async verifyCertificate(certNo?: string, rollCode?: string, rollNo?: string): Promise<DigitalCertificateData> {
    const params = new URLSearchParams();
    if (certNo) params.append('certNo', certNo);
    if (rollCode) params.append('rollCode', rollCode);
    if (rollNo) params.append('rollNo', rollNo);
    const res = await apiFetch(`${API_BASE}/certificates/verify?${params.toString()}`);
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Certificate verification failed');
    return json.data;
  },

  async getNotices(): Promise<NoticeItem[]> {
    const res = await apiFetch(`${API_BASE}/notices`);
    const json = await res.json();
    return (json.data || []).map((n: any) => ({
      ...n,
      noticeNo: n.noticeNo ?? n.notice_no ?? '',
      titleHi: n.titleHi ?? n.title_hi ?? '',
      titleEn: n.titleEn ?? n.title_en ?? '',
      publishDate: n.publishDate ?? n.publish_date ?? '',
      isUrgent: Boolean(n.isUrgent ?? n.is_urgent),
      pdfAttachment: n.pdfAttachment ?? n.pdf_attachment ?? null,
    }));
  },
  async getExams(): Promise<any[]> {
    const res = await apiFetch(`${API_BASE}/exams`); const json = await res.json(); return json.data || [];
  },

  async getGallery(): Promise<GalleryItem[]> {
    const res = await apiFetch(`${API_BASE}/admin-dashboard/gallery`);
    const json = await res.json();
    return json.data || [];
  },

  async submitComplaint(data: {
    name: string;
    phone: string;
    district: string;
    registrationNo?: string;
    block: string;
    category: string;
    subject: string;
    description: string;
    attachment?: File;
  }): Promise<{ message: string; data: ComplaintItem }> {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('phone', data.phone);
    formData.append('district', data.district);
    formData.append('block', data.block);
    formData.append('category', data.category);
    formData.append('subject', data.subject);
    formData.append('description', data.description);
    if (data.registrationNo) formData.append('registrationNo', data.registrationNo);
    if (data.attachment) formData.append('attachment', data.attachment);

    const res = await apiFetch(`${API_BASE}/complaints`, {
      method: 'POST',
      body: formData,
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Complaint submission failed');
    return json;
  },

  async getComplaints(): Promise<ComplaintItem[]> {
    const res = await apiFetch(`${API_BASE}/complaints`);
    const json = await res.json();
    return json.data;
  },

  async getAuditLogs(): Promise<AuditLogItem[]> {
    return (await this.admin('/audit-logs')).data;
  },

  async createPaymentOrder(data: {
    serviceType: string;
    amount?: number;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    rollCode?: string;
    rollNo?: string;
    registrationNo?: string;
    districtId?: string;
    blockId?: string;
  }) {
    const res = await apiFetch(`${API_BASE}/payments/create-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Payment order creation failed');
    return json.data;
  },

  async verifyPayment(data: {
    orderId: string;
    paymentId: string;
    signature: string;
  }) {
    const res = await apiFetch(`${API_BASE}/payments/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Payment verification failed');
    return json;
  },

  async getPaymentsHistory() {
    const res = await apiFetch(`${API_BASE}/payments/history`);
    const json = await res.json();
    return json.data;
  },

  async getPresignedUploadUrl(fileName: string, fileType: string, category: string) {
    const res = await apiFetch(`${API_BASE}/documents/presigned-url`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName, fileType, category }),
    });
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Presigned URL generation failed');
    return json.data;
  },

  async getOrganizationInfo() {
    const res = await apiFetch(`${API_BASE}/organization/info`);
    const json = await res.json();
    return json.data;
  },
};
