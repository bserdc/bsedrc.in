import React, { useEffect, useState } from 'react';
import { 
  Clock, 
  MapPin, 
  Calendar, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  Download, 
  Printer, 
  Send, 
  ShieldCheck, 
  User, 
  Briefcase, 
  Smartphone,
  CreditCard
} from 'lucide-react';
import { StaffItem, AttendanceRecord } from '../types';
import { api } from '../services/api';

interface Props {
  staffList: StaffItem[];
  currentStaff?: StaffItem;
  onOpenRegistration: () => void;
  lang: 'hi' | 'en';
  onRefresh: () => void;
}

export const StaffAttendancePortal: React.FC<Props> = ({
  staffList,
  currentStaff,
  onOpenRegistration,
  lang,
  onRefresh,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'attendance' | 'monthly' | 'leave' | 'salary'>('profile');
  const [selectedStaffId, setSelectedStaffId] = useState<string>(currentStaff?.id || staffList[0]?.id || 'stf-1');
  React.useEffect(() => { if (currentStaff?.id) setSelectedStaffId(currentStaff.id); }, [currentStaff?.id]);

  // Leave Form State
  const [leaveType, setLeaveType] = useState('CL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [leaveSubmitted, setLeaveSubmitted] = useState(false);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [studentRegistrations, setStudentRegistrations] = useState<any[]>([]);
  const [showSchoolForm, setShowSchoolForm] = useState(false);
  const [schoolForm, setSchoolForm] = useState({ name: '', udiseCode: '', district: '', block: '' });
  const [schoolMessage, setSchoolMessage] = useState('');
  const employeeProfile = currentStaff || staffList[0];
  useEffect(() => { if (employeeProfile) { api.getMyRegistrations().then(setRegistrations).catch(() => setRegistrations([])); api.getEmployeeRegistrationList().then(setStudentRegistrations).catch(() => setStudentRegistrations([])); } }, [employeeProfile?.id]);

  const staff = currentStaff || staffList.find((s) => s.id === selectedStaffId) || staffList[0];

  const handleApplyLeave = (e: React.FormEvent) => {
    e.preventDefault();
    setLeaveSubmitted(true);
    setTimeout(() => {
      setReason('');
      setStartDate('');
      setEndDate('');
      setLeaveSubmitted(false);
    }, 3000);
  };
  const saveSchool = async (e: React.FormEvent) => { e.preventDefault(); setSchoolMessage(''); const token = localStorage.getItem('bsedrc.authToken'); const response = await apiFetch('/api/schools', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(schoolForm) }); const json = await response.json(); if (!response.ok || !json.success) { setSchoolMessage(json.message || 'School save failed'); return; } setSchoolMessage('School added successfully'); setSchoolForm({ name: '', udiseCode: '', district: '', block: '' }); setShowSchoolForm(false); };

  return (
      <div className="space-y-8">
      <style>{`\n        .employee-premium-action { transition: transform .2s ease, box-shadow .2s ease, filter .2s ease; }\n        .employee-premium-action:hover { transform: translateY(-3px); filter: saturate(1.15); }\n        .employee-premium-kpi { border-radius: 1.25rem; transition: transform .2s ease, box-shadow .2s ease; }\n        .employee-premium-kpi:hover { transform: translateY(-3px); box-shadow: 0 20px 35px rgba(15,23,42,.14); }\n      `}</style>
      <div className="rounded-[2rem] bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 p-7 text-white shadow-2xl shadow-blue-900/20"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center"><div><p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-300">Employee workspace</p><h2 className="mt-2 text-3xl font-black">Welcome to your professional dashboard</h2><p className="mt-2 text-sm text-blue-100">Manage student registrations, schools, attendance and duties from one secure workspace.</p></div><div className="rounded-2xl border border-white/20 bg-white/10 px-5 py-4 text-center backdrop-blur"><p className="text-2xl font-black">{registrations.length}</p><p className="text-xs text-blue-100">Registrations</p></div></div></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-lg shadow-blue-100/40"><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Forms submitted</p><p className="mt-2 text-3xl font-black text-slate-950">{registrations.length}</p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-blue-100"><div className="h-full w-full rounded-full bg-blue-600" /></div></div><div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-lg shadow-emerald-100/40"><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Active registrations</p><p className="mt-2 text-3xl font-black text-emerald-600">{registrations.filter((r: any) => r.registration_status === 'ACTIVE').length}</p><p className="mt-2 text-xs text-emerald-700">Ready for student access</p></div><div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-lg shadow-amber-100/40"><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Current attendance</p><p className="mt-2 text-3xl font-black text-amber-600">{staff?.todayStatus || '—'}</p><p className="mt-2 text-xs text-slate-500">Today’s status</p></div><div className="rounded-2xl border border-indigo-100 bg-white p-5 shadow-lg shadow-indigo-100/40"><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Duty progress</p><p className="mt-2 text-3xl font-black text-indigo-600">{staff?.examDutyProgress ?? 0}%</p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-indigo-100"><div className="h-full rounded-full bg-indigo-600" style={{ width: `${staff?.examDutyProgress ?? 0}%` }} /></div></div></div>
      <div className="flex flex-wrap gap-3"><button type="button" onClick={onOpenRegistration} className="employee-premium-action rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 px-6 py-3 text-sm font-black text-white shadow-lg shadow-indigo-500/25 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/30">✦ Student registration form भरें</button>
      <button type="button" onClick={() => setShowSchoolForm(v => !v)} className="employee-premium-action rounded-2xl border border-teal-300 bg-gradient-to-br from-white to-teal-50 px-6 py-3 text-sm font-black text-teal-800 shadow-lg shadow-teal-100 transition hover:-translate-y-1 hover:border-teal-500 hover:shadow-xl">＋ Add School</button></div>
      {showSchoolForm && <form onSubmit={saveSchool} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2"><h2 className="sm:col-span-2 text-lg font-black">Add School</h2><input required placeholder="School name" value={schoolForm.name} onChange={e => setSchoolForm({ ...schoolForm, name: e.target.value })} className="rounded-xl border p-3" /><input required placeholder="UDISE code" value={schoolForm.udiseCode} onChange={e => setSchoolForm({ ...schoolForm, udiseCode: e.target.value })} className="rounded-xl border p-3" /><input required placeholder="District name" value={schoolForm.district} onChange={e => setSchoolForm({ ...schoolForm, district: e.target.value })} className="rounded-xl border p-3" /><input required placeholder="Block name" value={schoolForm.block} onChange={e => setSchoolForm({ ...schoolForm, block: e.target.value })} className="rounded-xl border p-3" /><button className="rounded-xl bg-slate-950 p-3 font-bold text-white sm:col-span-2">Save School</button>{schoolMessage && <p className="text-sm font-semibold text-blue-700 sm:col-span-2">{schoolMessage}</p>}</form>}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="text-lg font-black">मेरे द्वारा भरे गए Registration Forms ({registrations.length})</h2><div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b text-xs text-slate-500"><tr><th className="p-2">Registration No.</th><th className="p-2">Student</th><th className="p-2">School</th><th className="p-2">Status</th><th className="p-2">Date</th></tr></thead><tbody>{registrations.map((r: any) => <tr key={r.registration_no} className="border-b"><td className="p-2 font-mono font-bold">{r.registration_no}</td><td className="p-2">{r.name}</td><td className="p-2">{r.schools?.name || '-'}</td><td className="p-2">{r.registration_status}</td><td className="p-2">{r.created_at ? new Date(r.created_at).toLocaleDateString('en-IN') : '-'}</td></tr>)}{registrations.length === 0 && <tr><td colSpan={5} className="p-5 text-center text-slate-500">अभी कोई registration form नहीं भरा गया है।</td></tr>}</tbody></table></div></div>
      <div className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-lg shadow-indigo-100/40"><div className="flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Read-only access</p><h2 className="text-lg font-black">Student Registration List ({studentRegistrations.length})</h2></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500">Payment actions unavailable</span></div><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b bg-indigo-50 text-xs text-indigo-900"><tr><th className="p-3">Registration No.</th><th className="p-3">Student</th><th className="p-3">School</th><th className="p-3">Block</th><th className="p-3">Class</th><th className="p-3">Status</th><th className="p-3">Date</th></tr></thead><tbody>{studentRegistrations.map((r: any) => <tr key={r.id} className="border-b hover:bg-indigo-50/50"><td className="p-3 font-mono font-bold">{r.registration_no || '-'}</td><td className="p-3 font-semibold">{r.name}</td><td className="p-3">{r.schools?.name || '-'}</td><td className="p-3">{r.blocks?.name || '-'}</td><td className="p-3">{r.classes?.name || '-'}</td><td className="p-3">{r.registration_status}</td><td className="p-3">{r.created_at ? new Date(r.created_at).toLocaleDateString('en-IN') : '-'}</td></tr>)}{studentRegistrations.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-slate-500">No student registrations found.</td></tr>}</tbody></table></div></div>
      <style>{`
        .staff-premium-tabs { background: linear-gradient(110deg,#0f172a,#312e81 52%,#0f766e); border-color: rgba(99,102,241,.45); box-shadow: 0 18px 36px rgba(30,41,59,.22); }
        .staff-premium-tabs button { color: #dbeafe; border: 1px solid transparent; font-weight: 800; transition: all .2s ease; }
        .staff-premium-tabs button:hover { color: white; background: rgba(255,255,255,.14); transform: translateY(-2px); }
        .staff-premium-tabs button.bg-white { background: linear-gradient(135deg,#fbbf24,#f97316) !important; color: #111827 !important; box-shadow: 0 8px 18px rgba(251,146,60,.32); }
        .staff-premium-section { border: 1px solid #dbeafe !important; box-shadow: 0 18px 42px rgba(30,64,175,.10) !important; }
        .staff-premium-section > div { border-color: #dbeafe !important; background: linear-gradient(135deg,#f8fafc,#eef2ff) !important; transition: all .2s ease; }
        .staff-premium-section > div:hover { transform: translateY(-2px); border-color: #a5b4fc !important; box-shadow: 0 12px 24px rgba(79,70,229,.12); }
        .staff-premium-table thead { background: linear-gradient(90deg,#eef2ff,#ecfeff); color: #3730a3; }
        .staff-premium-table tbody tr:hover { background: linear-gradient(90deg,#eef2ff,#f0fdfa); }
        .space-y-8 > div.bg-white.rounded-2xl.border { border-color:#dbeafe !important; box-shadow:0 18px 42px rgba(30,64,175,.10) !important; }
        .space-y-8 > div.bg-white.rounded-2xl.border table thead { background:linear-gradient(90deg,#eef2ff,#ecfeff); color:#3730a3; }
        .space-y-8 > div.bg-white.rounded-2xl.border table tbody tr:hover { background:linear-gradient(90deg,#eef2ff,#f0fdfa); }
      `}</style>
      {/* Portal Top Bar */}
      <div className="bg-white/90 p-7 rounded-[2rem] border border-white shadow-xl shadow-slate-200/60 flex flex-col md:flex-row md:items-center justify-between gap-4 backdrop-blur">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              सिस्टम मॉड्यूल 3.0 · कर्मचारी प्रबंधन एवं उपस्थिति प्रणाली
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 mt-1">
            कर्मचारी डैशबोर्ड एवं स्मार्ट उपस्थिति (Staff Management & GPS Portal)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            बिहार राज्य शैक्षिक विकास एवं अनुसंधान परिषद् (BSEDRC) - प्रखंड समन्वयक व फील्ड स्टाफ नियंत्रण
          </p>
        </div>

        {/* Staff Switcher for testing all records */}
        {!currentStaff && <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200 text-xs">
          <span className="font-bold text-slate-600">कर्मचारी:</span>
          <select
            value={selectedStaffId}
            onChange={(e) => setSelectedStaffId(e.target.value)}
            className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold focus:outline-hidden"
          >
            {staffList.map((s) => (
              <option key={s.id} value={s.id}>
                {s.staffCode} - {s.nameHi} ({s.designation})
              </option>
            ))}
          </select>
        </div>}
      </div>

      {/* Navigation Tabs (Document 2 Section 2 Modules) */}
      <div className="staff-premium-tabs flex items-center gap-1 rounded-2xl border border-slate-200 bg-white/80 p-1.5 shadow-lg shadow-slate-200/50 backdrop-blur-md overflow-x-auto text-xs font-semibold">
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'profile' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          1. मास्टर प्रोफाइल (My Profile)
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className={`px-4 py-2 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'attendance' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          2. दैनिक जीपीएस उपस्थिति (Daily GPS)
        </button>
        <button
          onClick={() => setActiveTab('monthly')}
          className={`px-4 py-2 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'monthly' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          3. मासिक सारांश रिपोर्ट (Monthly Summary)
        </button>
        <button
          onClick={() => setActiveTab('leave')}
          className={`px-4 py-2 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'leave' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          4. ऑनलाइन अवकाश (Leave Application)
        </button>
        <button
          onClick={() => setActiveTab('salary')}
          className={`px-4 py-2 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'salary' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          5. मानदेय व भुगतान (Salary & Duty)
        </button>
      </div>

      {/* Tab 1: Staff Master Profile Schema (Document 2 Section 1) */}
      {activeTab === 'profile' && staff && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">कर्मचारी रिकॉर्ड</span>
                <h3 className="text-lg font-extrabold text-slate-900">
                  1. स्टाफ मास्टर डेटाबेस (Staff Master Profile Schema)
                </h3>
              </div>
              <span className="font-mono text-xs font-bold bg-amber-100 text-amber-900 px-3 py-1 rounded-md">
                उदाहरण रिकॉर्ड: {staff.staffCode}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-xs">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="block text-[10px] font-bold uppercase text-slate-400">STAFF ID</span>
                <span className="font-mono font-bold text-slate-900 text-sm mt-0.5 block">{staff.staffCode}</span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="block text-[10px] font-bold uppercase text-slate-400">कर्मचारी का नाम</span>
                <span className="font-bold text-slate-900 text-sm mt-0.5 block">{staff.nameHi}</span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="block text-[10px] font-bold uppercase text-slate-400">पद (DESIGNATION)</span>
                <span className="font-semibold text-slate-800 mt-0.5 block">{staff.designation}</span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="block text-[10px] font-bold uppercase text-slate-400">मोबाइल नंबर</span>
                <span className="font-mono font-medium text-slate-800 mt-0.5 block">{staff.mobile}</span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="block text-[10px] font-bold uppercase text-slate-400">ई-मेल (EMAIL)</span>
                <span className="font-mono text-slate-800 mt-0.5 block">{staff.email}</span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="block text-[10px] font-bold uppercase text-slate-400">जिला (DISTRICT)</span>
                <span className="font-semibold text-slate-800 mt-0.5 block">{staff.district}</span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="block text-[10px] font-bold uppercase text-slate-400">प्रखंड (BLOCK)</span>
                <span className="font-semibold text-slate-800 mt-0.5 block">{staff.block}</span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="block text-[10px] font-bold uppercase text-slate-400">कार्यस्थल (WORKPLACE)</span>
                <span className="font-semibold text-slate-800 mt-0.5 block">{staff.workplace}</span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="block text-[10px] font-bold uppercase text-slate-400">JOINING DATE</span>
                <span className="font-mono text-slate-800 mt-0.5 block">{staff.joiningDate}</span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="block text-[10px] font-bold uppercase text-slate-400">सेवा / अनुबंध प्रकार</span>
                <span className="font-semibold text-slate-800 mt-0.5 block">{staff.employmentType}</span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="block text-[10px] font-bold uppercase text-slate-400">सेवा स्थिति (STATUS)</span>
                <span className="font-bold text-emerald-700 mt-0.5 block">{staff.serviceStatus}</span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="block text-[10px] font-bold uppercase text-slate-400">दस्तावेज़ / फोटो</span>
                <span className="font-bold text-emerald-700 mt-0.5 block">Verified (Aadhaar/Photo) ✓</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: GPS Attendance Details (Document 2 Section 3 & 4) */}
      {activeTab === 'attendance' && (
        <div className="space-y-6">
          {/* Section 3: Smart Attendance Logic Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">सुरक्षित ऑटो-सत्यापन</span>
                <h3 className="text-lg font-extrabold text-slate-900">
                  3. GPS-आधारित स्मार्ट उपस्थिति व्यवस्था (Smart Attendance Logic)
                </h3>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed mb-6">
              <strong>सत्यापन तंत्र (Verification Standard):</strong> उपस्थिति दर्ज करते समय स्वचालित रूप से GPS Coordinates (अक्षांश/देशांतर), दिनांक व समय (NTP Time Server), कर्मचारी लॉगिन सेशन, तथा डिवाइस ID (IMEI/UUID) कैप्चर करती है। यह सुनिश्चित करता है कि कर्मचारी निर्धारित कार्यस्थल क्षेत्र (Geofenced Workplace) पर ही उपस्थिति दर्ज करे।
            </p>

            {/* Attendance Punch Box (Exact layout from Document 2 Page 2 Section 3) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-emerald-50/60 border border-emerald-200 rounded-2xl text-center">
              <div>
                <div className="text-lg font-mono font-bold text-slate-900">05-10-2026</div>
                <div className="text-[11px] font-semibold text-slate-500 mt-0.5">दिनांक (Date)</div>
              </div>

              <div>
                <div className="text-lg font-mono font-bold text-emerald-800">09:38 AM</div>
                <div className="text-[11px] font-semibold text-slate-500 mt-0.5">In Time (पंच इन)</div>
              </div>

              <div>
                <div className="text-lg font-mono font-bold text-blue-800">05:21 PM</div>
                <div className="text-[11px] font-semibold text-slate-500 mt-0.5">Out Time (पंच आउट)</div>
              </div>

              <div>
                <div className="text-lg font-mono font-black text-slate-900">7:43 Hrs</div>
                <div className="text-[11px] font-semibold text-emerald-700 font-bold mt-0.5">कुल कार्य घंटे (Present)</div>
              </div>
            </div>
          </div>

          {/* Section 4: Admin Attendance Dashboard (Document 2 Page 2) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">फ़िल्टर: District → Block → Staff → Date</span>
                <h3 className="text-lg font-extrabold text-slate-900">
                  4. एडमिन उपस्थिति डैशबोर्ड (Admin Attendance Dashboard)
                </h3>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">कर्मचारी (ID & Name)</th>
                    <th className="py-3 px-4">जिला / प्रखंड</th>
                    <th className="py-3 px-4">In Time</th>
                    <th className="py-3 px-4">Out Time</th>
                    <th className="py-3 px-4">Working Hours</th>
                    <th className="py-3 px-4 text-center">स्थिति (Status)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {staffList.map((st) => (
                    <tr key={st.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div className="font-mono font-bold text-slate-900">{st.staffCode}</div>
                        <div className="text-slate-500 text-[11px]">{st.nameHi}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-slate-900 font-semibold">{st.district.split(' ')[0]}</div>
                        <div className="text-slate-500 text-[11px]">{st.block.split(' ')[0]}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-800">
                        {st.todayInTime || '-'}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-800">
                        {st.todayOutTime || '-'}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-800">
                        {st.todayWorkingHours || '0 घंटे'}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {st.todayStatus === 'Present' && (
                          <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-md font-bold text-[11px]">
                            Present
                          </span>
                        )}
                        {st.todayStatus === 'Late Entry' && (
                          <span className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded-md font-bold text-[11px]">
                            Late Entry
                          </span>
                        )}
                        {st.todayStatus === 'Absent' && (
                          <span className="px-2.5 py-1 bg-red-100 text-red-800 rounded-md font-bold text-[11px]">
                            Absent
                          </span>
                        )}
                        {st.todayStatus === 'Half Day' && (
                          <span className="px-2.5 py-1 bg-purple-100 text-purple-800 rounded-md font-bold text-[11px]">
                            Half Day
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Monthly Attendance Summary Report (Document 2 Page 2 Section 5) */}
      {activeTab === 'monthly' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">मासिक संकलन (माह: अक्टूबर 2026)</span>
              <h3 className="text-lg font-extrabold text-slate-900">
                5. मासिक उपस्थिति रिपोर्ट (Monthly Attendance Summary Report)
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => window.print()}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>प्रिंट</span>
              </button>
              <button
                onClick={() => window.print()}
                className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Excel / PDF एक्सपोर्ट</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">कर्मचारी कोड व नाम</th>
                  <th className="py-3 px-4 text-center">कुल कार्य दिवस (Working Days)</th>
                  <th className="py-3 px-4 text-center">उपस्थित (Present)</th>
                  <th className="py-3 px-4 text-center">अनुपस्थित (Absent)</th>
                  <th className="py-3 px-4 text-center">छुट्टी (Leave)</th>
                  <th className="py-3 px-4 text-center">विलंब (Late)</th>
                  <th className="py-3 px-4 text-center font-bold text-emerald-800">मानदेय हेतु देय दिन</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {staffList.map((st, idx) => (
                  <tr key={st.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-sans">
                      <div className="font-bold text-slate-900">Staff {idx + 1} ({st.staffCode})</div>
                      <div className="text-[11px] text-slate-500">{st.nameHi.split(' ')[0]} {st.nameHi.split(' ')[1] || ''}</div>
                    </td>
                    <td className="py-3 px-4 text-center text-slate-800">26</td>
                    <td className="py-3 px-4 text-center font-bold text-emerald-700">{st.monthlyPresentDays}</td>
                    <td className="py-3 px-4 text-center text-red-600 font-semibold">{st.monthlyAbsentDays}</td>
                    <td className="py-3 px-4 text-center text-slate-600">{st.monthlyLeaveDays}</td>
                    <td className="py-3 px-4 text-center text-amber-600 font-semibold">{st.monthlyLateDays}</td>
                    <td className="py-3 px-4 text-center font-bold text-slate-900 bg-emerald-50/50">
                      {st.payableDays} दिन
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Leave Application Form */}
      {activeTab === 'leave' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 max-w-xl mx-auto space-y-4">
          <div className="pb-3 border-b border-slate-200">
            <h3 className="text-base font-bold text-slate-900">
              ऑनलाइन अवकाश आवेदन (Leave Application)
            </h3>
            <p className="text-xs text-slate-500">
              आकस्मिक (CL), चिकित्सा (Medical) अथवा विशेष ऑन-ड्यूटी अवकाश हेतु
            </p>
          </div>

          {leaveSubmitted ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <div className="font-bold text-emerald-900 text-sm">अवकाश आवेदन सफलतापूर्वक प्रेषित!</div>
              <p className="text-xs text-emerald-700">जिला नोडल अधिकारी के अनुमोदन उपरांत पोर्टल पर स्थिति अद्यतन होगी।</p>
            </div>
          ) : (
            <form onSubmit={handleApplyLeave} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">अवकाश प्रकार (Leave Type)</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="CL">आकस्मिक अवकाश (Casual Leave - CL)</option>
                  <option value="Medical">चिकित्सा अवकाश (Medical Leave)</option>
                  <option value="Duty">परीक्षा ड्यूटी अवकाश (Duty Leave)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">प्रारंभ तिथि</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">समाप्ति तिथि</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">अवकाश का कारण (Reason)</label>
                <textarea
                  required
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="कारण का संक्षिप्त विवरण दें..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                अवकाश आवेदन सबमिट करें
              </button>
            </form>
          )}
        </div>
      )}

      {/* Tab 5: Salary & Duty Information */}
      {activeTab === 'salary' && staff && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
          <div className="pb-3 border-b border-slate-200">
            <h3 className="text-base font-bold text-slate-900">
              मासिक मानदेय एवं विशेष परीक्षा कार्य आवंटन (Salary & Assigned Duty)
            </h3>
            <p className="text-xs text-slate-500">
              परिषद द्वारा देय मानदेय स्लिप एवं परीक्षा पर्यवेक्षण प्रगति
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-xs">
              <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <span>मासिक मानदेय विवरण (Honorarium Slip)</span>
              </h4>
              <div className="space-y-2 text-slate-600 pt-2 border-t border-slate-200">
                <div className="flex justify-between">
                  <span>मूल मानदेय दर (Basic):</span>
                  <strong className="font-mono text-slate-900">₹24,000 / माह</strong>
                </div>
                <div className="flex justify-between">
                  <span>देय दिवस (Payable Days):</span>
                  <strong className="font-mono text-slate-900">{staff.payableDays} / 26 दिन</strong>
                </div>
                <div className="flex justify-between">
                  <span>परीक्षा कार्य भत्ता (Special Duty Allowance):</span>
                  <strong className="font-mono text-emerald-700">+₹3,500</strong>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200 font-bold text-slate-900">
                  <span>कुल देय राशि (Net Payable):</span>
                  <span className="font-mono text-emerald-800 text-sm">
                    ₹{Math.round((24000 / 26) * staff.payableDays + 3500).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-xs">
              <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-blue-600" />
                <span>आवंटित विशेष परीक्षा कार्य (Assigned Exam Duty)</span>
              </h4>
              <div className="space-y-2 text-slate-600 pt-2 border-t border-slate-200">
                <div>
                  <span className="text-slate-500 text-[11px] block">कार्य विवरण:</span>
                  <strong className="text-slate-900 block mt-0.5">{staff.assignedExamDuty}</strong>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] mt-2 mb-1">
                    <span>प्रगति (Progress):</span>
                    <strong className="font-mono text-slate-900">{staff.examDutyProgress}%</strong>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-600 h-full rounded-full"
                      style={{ width: `${staff.examDutyProgress}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
import { apiFetch } from '../services/api';
