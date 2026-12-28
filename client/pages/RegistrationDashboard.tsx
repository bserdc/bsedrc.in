import { useEffect, useState } from 'react';
import { ArrowLeft, ClipboardList, Download, IndianRupee, RefreshCw, Search } from 'lucide-react';
import { api, apiFetch } from '../services/api';

type RegistrationPayment = {
  id: string;
  amount: number | string;
  status: string;
  payment_method: string;
  created_at: string;
};

type RegistrationRow = {
  id: string;
  registration_no: string | null;
  name: string;
  father_name: string | null;
  mother_name?: string | null;
  date_of_birth?: string | null;
  gender?: string | null;
  mobile?: string | null;
  registration_status: string;
  registration_year: number | null;
  school_id: string | null;
  block_id?: string | null;
  exam_id?: string | null;
  schools: { name: string; udise_code: string | null } | null;
  payments: RegistrationPayment[] | null;
  payment_method?: string | null;
  registration_source?: string | null;
  registration_date?: string | null;
  blocks?: { name: string } | null;
  classes?: { name: string } | null;
};

function latestPayment(row: RegistrationRow) {
  return [...(row.payments ?? [])].sort(
    (first, second) => Date.parse(second.created_at) - Date.parse(first.created_at),
  )[0];
}

function paymentLabel(row: RegistrationRow) {
  return latestPayment(row)?.payment_method || row.payment_method || '-';
}

const timeOptions = Array.from({ length: 48 }, (_, index) => {
  const hour24 = Math.floor(index / 2);
  const minute = index % 2 === 0 ? '00' : '30';
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour = hour24 % 12 || 12;
  return { value: `${String(hour24).padStart(2, '0')}:${minute}`, label: `${hour}:${minute} ${suffix}` };
});

export function RegistrationDashboard({ onBack }: { onBack: () => void }) {
  const [rows, setRows] = useState<RegistrationRow[]>([]);
  const [query, setQuery] = useState('');
  const [blockFilter, setBlockFilter] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [resultFile, setResultFile] = useState<File | null>(null);
  const [results, setResults] = useState<any[]>([]);
  const [resultBlock, setResultBlock] = useState('');
  const [registrationCsv, setRegistrationCsv] = useState<File | null>(null);
  const importRegistrationCsv = async () => { if (!registrationCsv) return; try { setError('CSV import हो रहा है...'); const response = await apiFetch('/api/admin-dashboard/students/import-csv', { method: 'POST', headers: { 'Content-Type': 'text/csv' }, body: registrationCsv }); const raw = await response.text(); let json: any = {}; try { json = JSON.parse(raw); } catch { /* show server response below */ } if (!response.ok || !json.success) throw new Error(json.message || raw || `CSV import failed (${response.status})`); setError(`CSV import complete: inserted ${json.data?.inserted || 0}, skipped ${json.data?.skipped || 0}. Existing registration numbers were not changed.`); setRegistrationCsv(null); await load(); } catch (e: any) { setError(e.message || 'CSV import failed'); } };
  const loadResults = async () => { try { const response = await api.admin('/results'); setResults(response.data || []); } catch {} };
  const deleteResult = async (id: string) => { if (!window.confirm('Delete this result?')) return; await apiFetch(`/api/admin-dashboard/results/${id}`, { method: 'DELETE' }); await loadResults(); };
  const deleteBlockResults = async () => { if (!resultBlock || !window.confirm(`Delete all results for ${resultBlock}?`)) return; const r = await apiFetch(`/api/admin-dashboard/results/block/${encodeURIComponent(resultBlock)}`, { method: 'DELETE' }); const j = await r.json(); if (!r.ok || !j.success) throw new Error(j.message || 'Delete failed'); await loadResults(); };
  const importResults = async () => { if (!resultFile) return; const response = await apiFetch('/api/admin-dashboard/results/import', { method: 'POST', headers: { 'Content-Type': resultFile.type || 'text/csv' }, body: resultFile }); const json = await response.json(); if (!response.ok || !json.success) throw new Error(json.message || 'CSV import failed'); setError(`Results imported: ${json.data?.imported || 0}`); setResultFile(null); await loadResults(); };
  const downloadCandidateTemplate = () => { const csv = 'registration_no,roll_no,exam_name,student_name,father_name,mother_name,class_name,gender,block_name,school_name,district_name,total_max,total_obtained,percentage,result_status\r\nMDP-2026-GHL-042,101,Bihar Environment Talent Exam 2026,SHRISHTI KUMARI,RAHUL KUMAR,SHOBHA KUMARI,8,FEMALE,Ghailar,KANYA M.S. SHRINAGAR,MADHEPURA,500,420,84,Pass'; const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv'})); a.download='student-result-candidate-details-template.csv'; a.click(); };
  const downloadResultTemplate = () => { const csv = ['registration_no,roll_no,exam_name,student_name,father_name,mother_name,class_name,gender,block_name,school_name,district_name,total_max,total_obtained,percentage,result_status', 'MDP-2026-GHL-042,101,Bihar Environment Talent Exam 2026,SHRISHTI KUMARI,RAHUL KUMAR,SHOBHA KUMARI,8,FEMALE,Ghailar,KANYA M.S. SHRINAGAR,MADHEPURA,500,420,84,Pass'].join('\r\n'); const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = 'student-result-upload-template.csv'; link.click(); URL.revokeObjectURL(url); };
  const [fee, setFee] = useState('');
  const feeClasses = ['4th','5th','6th','7th','8th','9th','10th','11th','12th'];
  const [classFees, setClassFees] = useState<Record<string,string>>({});
  const [selectedFeeClass, setSelectedFeeClass] = useState('4th');
  const [feeMessage, setFeeMessage] = useState('');
  const [feeError, setFeeError] = useState('');
  const [savingFee, setSavingFee] = useState(false);
  const [editing, setEditing] = useState<RegistrationRow | null>(null);
  const [editName, setEditName] = useState('');
  const [editFather, setEditFather] = useState('');
  const [editDetails, setEditDetails] = useState<Record<string, string>>({});
  const [editPhoto, setEditPhoto] = useState<File | null>(null);
  const [districtOptions, setDistrictOptions] = useState<any[]>([]);
  const [blockOptions, setBlockOptions] = useState<any[]>([]);
  const [examOptions, setExamOptions] = useState<any[]>([]);
  const [admitStep, setAdmitStep] = useState<'choose' | 'settings' | null>(null);
  const [admitSetting, setAdmitSetting] = useState<1 | 2>(1);
  const [admitDate, setAdmitDate] = useState('');
  const [entryStart, setEntryStart] = useState('10:00');
  const [entryEnd, setEntryEnd] = useState('10:55');
  const [examStart, setExamStart] = useState('11:00');
  const [examEnd, setExamEnd] = useState('12:00');
  const [entryStartMeridiem, setEntryStartMeridiem] = useState('AM');
  const [entryEndMeridiem, setEntryEndMeridiem] = useState('AM');
  const [examStartMeridiem, setExamStartMeridiem] = useState('AM');
  const [examEndMeridiem, setExamEndMeridiem] = useState('PM');
  const [selectedSchools, setSelectedSchools] = useState<string[]>([]);
  const [settingOneSchools, setSettingOneSchools] = useState<string[]>([]);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [scheduleBlockFilter, setScheduleBlockFilter] = useState('');
  const [scheduleSettingFilter, setScheduleSettingFilter] = useState('');
  const [scheduleSchoolFilter, setScheduleSchoolFilter] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getAdminRegistrations();
      if (!Array.isArray(data)) throw new Error('Invalid student registration response');
      setRows(data);
      const [districts, blocks, examsResponse] = await Promise.all([
        api.getDistricts().catch(() => []),
        api.getBlocks().catch(() => []),
        apiFetch('/api/exams', { cache: 'no-store' }).then(r => r.json()).then(j => j.data || []).catch(() => []),
      ]);
      setDistrictOptions(districts); setBlockOptions(blocks); setExamOptions(examsResponse);
      const token = localStorage.getItem('bsedrc.authToken');
      const scheduleResponse = await apiFetch('/api/admin-dashboard/registrations/admit-card-schedules', { headers: token ? { Authorization: `Bearer ${token}` } : {} });
      const scheduleResult = await scheduleResponse.json();
      if (scheduleResponse.ok && scheduleResult.success) setSchedules(Array.isArray(scheduleResult.data) ? scheduleResult.data : []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load student registrations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();

    const loadFee = async () => {
      setFeeError('');
      try {
        const token = localStorage.getItem('bsedrc.authToken');
        const response = await apiFetch('/api/admin/payments/registration-config', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Unable to load registration fee');
        }
        setClassFees(Object.fromEntries(Object.entries(result.data?.class_fees || {}).map(([key, value]) => [key, String(value)])));
      } catch (loadError) {
        setFeeError(loadError instanceof Error ? loadError.message : 'Unable to load registration fee');
      }
    };

    void loadFee();
  }, []);

  useEffect(() => {
    if (admitStep !== 'settings' || admitSetting !== 2 || !blockFilter) return;
    const loadFirstSettingSchools = async () => {
      const token = localStorage.getItem('bsedrc.authToken');
      const response = await apiFetch(`/api/admin-dashboard/registrations/admit-card-schedules?block=${encodeURIComponent(blockFilter)}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
      const result = await response.json();
      if (response.ok && result.success && Array.isArray(result.data)) {
        setSettingOneSchools(result.data);
        setSelectedSchools(result.data);
      }
    };
    void loadFirstSettingSchools();
  }, [admitStep, admitSetting, blockFilter]);

  useEffect(() => {
    if (admitStep !== 'settings') return;
    if (admitSetting === 2) {
      setEntryStart('01:00'); setEntryStartMeridiem('PM'); setEntryEnd('01:55'); setEntryEndMeridiem('PM');
      setExamStart('02:00'); setExamStartMeridiem('PM'); setExamEnd('03:00'); setExamEndMeridiem('PM');
    } else {
      setEntryStart('10:00'); setEntryStartMeridiem('AM'); setEntryEnd('10:55'); setEntryEndMeridiem('AM');
      setExamStart('11:00'); setExamStartMeridiem('AM'); setExamEnd('12:00'); setExamEndMeridiem('PM');
    }
  }, [admitStep, admitSetting]);

  const saveFee = async () => {
    const amount = Number(fee);
    if (!Number.isFinite(amount) || amount <= 0) {
      setFeeError('Enter a fee greater than zero.');
      return;
    }

    setSavingFee(true);
    setFeeError('');
    setFeeMessage('');
    try {
      const token = localStorage.getItem('bsedrc.authToken');
      const response = await apiFetch('/api/admin/payments/registration-config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ fee_amount_rupees: 0, class_fees: Object.fromEntries(Object.entries(classFees).filter(([, value]) => Number(value) > 0).map(([key, value]) => [key, Number(value)])) }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to save registration fee');
      }
      setFeeMessage(`Fee updated to ₹${result.data.fee_amount_rupees}`);
    } catch (saveError) {
      setFeeError(saveError instanceof Error ? saveError.message : 'Unable to save registration fee');
    } finally {
      setSavingFee(false);
    }
  };
  const saveRegistration = async () => { if (!editing) return; try { await api.updateRegistration(editing.id, { name: editName, father_name: editFather, ...editDetails }); if (editPhoto) { const photoResponse = await apiFetch(`/api/admin-dashboard/registrations/${editing.id}/photo`, { method: 'POST', headers: { 'Content-Type': editPhoto.type }, body: editPhoto }); const photoResult = await photoResponse.json(); if (!photoResponse.ok || !photoResult.success) throw new Error(photoResult.message || 'Photo update failed'); } setEditing(null); setEditPhoto(null); await load(); } catch (e: any) { setError(e.message); } };
  const deleteRegistration = async (row: RegistrationRow) => { if (!window.confirm(`Delete registration ${row.registration_no}?`)) return; try { await api.deleteRegistration(row.id); await load(); } catch (e: any) { setError(e.message); } };
  const approveCashPayment = async (row: RegistrationRow) => { const payment = latestPayment(row); if (!payment?.id) return; if (!window.confirm(`Mark ${row.name} cash payment as PAID?`)) return; try { const token = localStorage.getItem('bsedrc.authToken'); const response = await apiFetch(`/api/admin/payments/${payment.id}/approve-cash`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({}) }); const result = await response.json(); if (!response.ok || !result.success) throw new Error(result.message || 'Cash approval failed'); await load(); } catch (e: any) { setError(e.message); } };

  const blocks = [...new Set(rows.map((r) => r.blocks?.name).filter(Boolean))] as string[];
  const classes = [...new Set(rows.map((r) => r.classes?.name).filter(Boolean))] as string[];
  const filtered = rows.filter((row) => {
    const payment = paymentLabel(row).toLowerCase();
    const paymentStatus = latestPayment(row)?.status?.toLowerCase() || '';
    return JSON.stringify(row).toLowerCase().includes(query.toLowerCase()) &&
      (!blockFilter || row.blocks?.name === blockFilter) &&
      (!classFilter || row.classes?.name === classFilter) &&
      (!paymentFilter || (paymentFilter === 'online' ? payment === 'online' : paymentFilter === 'cash' ? payment === 'cash' : paymentStatus === 'paid'));
  });
  const paidCount = rows.filter((row) => latestPayment(row)?.status.toLowerCase() === 'paid').length;
  const paidAmount = rows.reduce((total, row) => {
    const payment = latestPayment(row);
    return total + (payment?.status.toLowerCase() === 'paid' ? Number(payment.amount) || 0 : 0);
  }, 0);
  const paymentSummary = (method: string) => rows.reduce((summary, row) => {
    const payment = latestPayment(row);
    if (!payment || payment.payment_method.toLowerCase() !== method || payment.status.toLowerCase() !== 'paid') return summary;
    return { amount: summary.amount + (Number(payment.amount) || 0), count: summary.count + 1 };
  }, { amount: 0, count: 0 });
  const onlineSummary = paymentSummary('online');
  const cashSummary = paymentSummary('cash');
  const schoolCount = new Set(rows.map((row) => row.schools?.name).filter(Boolean)).size;
  const downloadFilteredCsv = () => {
    const headers = ['Registration No', 'Student Name', 'Father Name', 'Mother Name', 'Mobile Number', 'Date of Birth', 'Gender', 'School', 'Block', 'Class', 'Registration Source', 'Registration Date', 'Payment Method', 'Payment Status', 'Amount'];
    const csvValue = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const lines = filtered.map((row) => {
      const payment = latestPayment(row);
      return [row.registration_no, row.name, row.father_name, row.mother_name, row.mobile, row.date_of_birth, row.gender, row.schools?.name, row.blocks?.name, row.classes?.name, row.registration_source || '-', row.created_at ? new Date(row.created_at).toLocaleDateString('en-IN') : '-', paymentLabel(row), payment?.status, payment?.amount].map(csvValue).join(',');
    });
    const blob = new Blob([`\uFEFF${[headers.map(csvValue).join(','), ...lines].join('\r\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `student-registrations-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };
  const deleteFiltered = async () => {
    if (!filtered.length) return;
    const scope = [blockFilter && `Block: ${blockFilter}`, classFilter && `Class: ${classFilter}`, paymentFilter && `Payment: ${paymentFilter}`].filter(Boolean).join(', ') || 'current search/filter';
    if (!window.confirm(`${filtered.length} registrations (${scope}) permanently delete karne hain? Ye action undo nahi ho sakta.`)) return;
    setLoading(true);
    setError('');
    try {
      await Promise.all(filtered.map((row) => api.deleteRegistration(row.id)));
      await load();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Some registrations could not be deleted');
      await load();
    } finally {
      setLoading(false);
    }
  };
  const generateFilteredAdmitCards = async () => {
    const blockRows = rows.filter((row) => row.blocks?.name === blockFilter && String(row.registration_status).toUpperCase() === 'ACTIVE');
    const selectedRows = blockRows.filter((row) => row.school_id && selectedSchools.includes(row.school_id) && (admitSetting === 1 || !settingOneSchools.includes(row.school_id)));
    if (!blockFilter || !selectedRows.length || !admitDate) return;
    setLoading(true); setError('');
    try {
      const token = localStorage.getItem('bsedrc.authToken');
      const response = await apiFetch('/api/admin-dashboard/registrations/admit-cards', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({ ids: selectedRows.map((row) => row.id), setting: admitSetting, exam_date: admitDate, entry_time: `${entryStart} ${entryStartMeridiem} - ${entryEnd} ${entryEndMeridiem}`, exam_time: `${examStart} ${examStartMeridiem} - ${examEnd} ${examEndMeridiem}` }) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Admit card generation failed');
      if (admitSetting === 1) setSettingOneSchools(selectedSchools);
      alert(result.message || 'Admit cards generated'); setAdmitStep(null);
    } catch (generationError) { setError(generationError instanceof Error ? generationError.message : 'Admit card generation failed'); } finally { setLoading(false); }
  };
  const activeBlockRows = rows.filter((row) => row.blocks?.name === blockFilter && String(row.registration_status).toUpperCase() === 'ACTIVE');
  const selectedAdmitCount = activeBlockRows.filter((row) => row.school_id && selectedSchools.includes(row.school_id) && (admitSetting === 1 || !settingOneSchools.includes(row.school_id))).length;
  const editSchedule = async (schedule: any) => {
    const requestedSetting = window.prompt('Setting (1 or 2)', String(schedule.setting));
    if (!requestedSetting || !['1', '2'].includes(requestedSetting)) return;
    const nextSetting = Number(requestedSetting);
    const target = schedules.find((item) => item.block_id === schedule.block_id && Number(item.setting) === nextSetting);
    if (nextSetting !== Number(schedule.setting) && !target) { setError(`Setting ${nextSetting} की entry इस block के लिए पहले generate नहीं हुई है। पहले उस setting के admit cards generate करें।`); return; }
    const source = target || schedule;
    const token = localStorage.getItem('bsedrc.authToken');
    const response = await apiFetch(`/api/admin-dashboard/registrations/admit-card-schedules/${schedule.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify({ setting: nextSetting, exam_date: source.exam_date, entry_time: source.entry_time, exam_time: source.exam_time }) });
    const result = await response.json(); if (!response.ok || !result.success) { setError(result.message || 'Schedule update failed'); return; }
    await load();
  };
  const deleteSchedule = async (schedule: any) => {
    if (!window.confirm(`${schedule.schools?.name || 'This school'} ka admit card schedule delete karna hai?`)) return;
    const token = localStorage.getItem('bsedrc.authToken');
    const response = await apiFetch(`/api/admin-dashboard/registrations/admit-card-schedules/${schedule.id}`, { method: 'DELETE', headers: token ? { Authorization: `Bearer ${token}` } : {} });
    const result = await response.json(); if (!response.ok || !result.success) { setError(result.message || 'Schedule delete failed'); return; }
    await load();
  };
  const scheduleBlocks = [...new Set(schedules.map((item) => item.blocks?.name).filter(Boolean))];
  const scheduleDates = [...new Set(schedules.map((item) => item.exam_date).filter(Boolean))];
  const visibleSchedules = schedules.filter((item) => (!scheduleBlockFilter || item.blocks?.name === scheduleBlockFilter) && (!scheduleSettingFilter || String(item.setting) === scheduleSettingFilter) && (!scheduleSchoolFilter || item.exam_date === scheduleSchoolFilter));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </button>
          <h1 className="text-3xl font-black text-slate-950">Student Registration Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">View and search registrations received from schools.</p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white"
        >
          <RefreshCw className="mr-2 inline h-4 w-4" />
          Refresh
        </button>
      </div>

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-900 p-5 text-white"><h2 className="text-xl font-black">Admit Card Schedule Management</h2><p className="mt-1 text-sm text-blue-100">Schools, settings, exam dates and timings</p></div>
        <div className="flex flex-wrap gap-2 border-b border-slate-100 p-4"><select value={scheduleBlockFilter} onChange={e => setScheduleBlockFilter(e.target.value)} className="rounded-lg border p-2 text-sm"><option value="">All Blocks</option>{scheduleBlocks.map(block => <option key={block}>{block}</option>)}</select><select value={scheduleSettingFilter} onChange={e => setScheduleSettingFilter(e.target.value)} className="rounded-lg border p-2 text-sm"><option value="">All Settings</option><option value="1">Setting 1</option><option value="2">Setting 2</option></select><select value={scheduleSchoolFilter} onChange={e => setScheduleSchoolFilter(e.target.value)} className="rounded-lg border p-2 text-sm"><option value="">All Dates</option>{scheduleDates.map(date => <option key={date}>{date}</option>)}</select></div><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">School</th><th className="px-4 py-3">Block</th><th className="px-4 py-3">Setting</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Entry Time</th><th className="px-4 py-3">Exam Time</th><th className="px-4 py-3">Action</th></tr></thead><tbody className="divide-y divide-slate-100">{visibleSchedules.map((schedule) => <tr key={schedule.id}><td className="px-4 py-3 font-bold">{schedule.schools?.name || '-'}</td><td className="px-4 py-3">{schedule.blocks?.name || '-'}</td><td className="px-4 py-3"><span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-bold text-blue-700">Setting {schedule.setting}</span></td><td className="px-4 py-3">{schedule.exam_date}</td><td className="px-4 py-3">{schedule.entry_time}</td><td className="px-4 py-3">{schedule.exam_time}</td><td className="px-4 py-3"><button type="button" onClick={() => void editSchedule(schedule)} className="mr-3 font-bold text-blue-700 hover:text-blue-900">Edit</button><button type="button" onClick={() => void deleteSchedule(schedule)} className="font-bold text-red-600 hover:text-red-800">Delete</button></td></tr>)}{!visibleSchedules.length && <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">No admit card schedules generated yet.</td></tr>}</tbody></table></div>
      </div>

      {admitStep && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
        <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl sm:p-7">
          <button type="button" aria-label="Close" onClick={() => setAdmitStep(null)} className={`absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full text-2xl font-light transition ${admitStep === 'choose' ? 'bg-white/15 text-white hover:bg-white/25' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>×</button>
          {admitStep === 'settings' && <><div className="mb-4 rounded-xl bg-blue-50 p-3 text-sm font-bold text-blue-800">Selected schools: {selectedAdmitCount} · Total admit cards: {selectedAdmitCount}</div>{selectedSchools.filter(id => admitSetting === 1 || !settingOneSchools.includes(id)).length > 0 && <div className="hidden"><p className="mb-2 text-xs font-black uppercase tracking-wide text-emerald-800">Selected schools</p>{selectedSchools.filter(id => admitSetting === 1 || !settingOneSchools.includes(id)).map(id => { const row = activeBlockRows.find(item => item.school_id === id); return <label key={id} className="flex items-center gap-2 py-1 text-sm font-semibold text-emerald-900"><input type="checkbox" checked onChange={() => setSelectedSchools(selectedSchools.filter(schoolId => schoolId !== id))} />{row?.schools?.name || 'School'} <span className="text-xs font-bold text-emerald-700">({activeBlockRows.filter(item => item.school_id === id).length} students)</span></label>; })}</div>}</>}
          {admitStep === 'choose' ? <><div className="-mx-4 -mt-4 rounded-t-2xl bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-900 px-5 py-6 text-white sm:-mx-7 sm:-mt-7 sm:px-7"><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">Admit Card Setup</p><h2 className="mt-2 text-2xl font-black">Select Exam Setting</h2><p className="mt-1 text-sm text-blue-100">Choose the session for this block.</p></div><div className="mt-6 grid gap-4 sm:grid-cols-2"><button type="button" onClick={() => { setAdmitSetting(1); setAdmitStep('settings'); }} className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-blue-400 hover:shadow-lg"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-lg font-black text-blue-700">01</span><span className="mt-4 block text-lg font-black text-slate-900">First Setting</span><span className="mt-1 block text-sm text-slate-500">Morning examination session</span><span className="mt-4 block text-xs font-bold text-blue-700">Configure date, time & schools →</span></button><button type="button" onClick={() => { setAdmitSetting(2); setAdmitStep('settings'); }} className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-indigo-400 hover:shadow-lg"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-lg font-black text-indigo-700">02</span><span className="mt-4 block text-lg font-black text-slate-900">Second Setting</span><span className="mt-1 block text-sm text-slate-500">Later examination session</span><span className="mt-4 block text-xs font-bold text-indigo-700">Configure date, time & schools →</span></button></div></> : <><h2 className="text-xl font-black">{admitSetting === 1 ? 'First' : 'Second'} Setting</h2><div className="mt-4 grid gap-4"><label className="text-sm font-bold">Exam Date<input type="date" value={admitDate} onChange={e => setAdmitDate(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 p-3" /></label><div><p className="text-sm font-bold">Entry Time</p><div className="mt-1 grid grid-cols-[1fr_auto_1fr] items-center gap-2"><div className="flex flex-1 gap-1"><input value={entryStart} onChange={e => setEntryStart(e.target.value)} placeholder="hh:mm" className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white p-3" /><select value={entryStartMeridiem} onChange={e => setEntryStartMeridiem(e.target.value)} className="rounded-xl border border-slate-300 bg-white p-3"><option>AM</option><option>PM</option></select></div><span className="font-bold text-slate-400">to</span><div className="flex flex-1 gap-1"><input value={entryEnd} onChange={e => setEntryEnd(e.target.value)} placeholder="hh:mm" className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white p-3" /><select value={entryEndMeridiem} onChange={e => setEntryEndMeridiem(e.target.value)} className="rounded-xl border border-slate-300 bg-white p-3"><option>AM</option><option>PM</option></select></div></div></div><div><p className="text-sm font-bold">Exam Time</p><div className="mt-1 grid grid-cols-[1fr_auto_1fr] items-center gap-2"><div className="flex flex-1 gap-1"><input value={examStart} onChange={e => setExamStart(e.target.value)} placeholder="hh:mm" className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white p-3" /><select value={examStartMeridiem} onChange={e => setExamStartMeridiem(e.target.value)} className="rounded-xl border border-slate-300 bg-white p-3"><option>AM</option><option>PM</option></select></div><span className="font-bold text-slate-400">to</span><div className="flex flex-1 gap-1"><input value={examEnd} onChange={e => setExamEnd(e.target.value)} placeholder="hh:mm" className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white p-3" /><select value={examEndMeridiem} onChange={e => setExamEndMeridiem(e.target.value)} className="rounded-xl border border-slate-300 bg-white p-3"><option>AM</option><option>PM</option></select></div></div></div></div><p className="mt-4 text-sm font-bold">Select schools for this setting</p><div className="mt-2 max-h-48 space-y-2 overflow-y-auto rounded-lg border p-3">{admitSetting === 2 && selectedSchools.filter(id => !settingOneSchools.includes(id)).map(id => { const row = activeBlockRows.find(item => item.school_id === id); return <label key={id} className="flex items-center justify-between gap-2 text-sm"><span><input type="checkbox" checked onChange={() => setSelectedSchools(selectedSchools.filter(schoolId => schoolId !== id))} />{row?.schools?.name || 'School'}</span><span className="text-xs font-bold text-blue-700">{activeBlockRows.filter(item => item.school_id === id).length} students</span></label>; })}{[...new Map(rows.filter(r => r.blocks?.name === blockFilter && String(r.registration_status).toUpperCase() === 'ACTIVE' && r.school_id && (admitSetting === 1 || !selectedSchools.includes(r.school_id))).map(r => [r.school_id, r.schools?.name || 'School']))].map(([id, name]) => <label key={id} className="flex items-center justify-between gap-2 text-sm"><span><input type="checkbox" checked={selectedSchools.includes(id)} onChange={e => setSelectedSchools(e.target.checked ? [...selectedSchools, id] : selectedSchools.filter(s => s !== id))} />{name}</span><span className="text-xs font-bold text-blue-700">{activeBlockRows.filter(r => r.school_id === id).length} students</span></label>)}</div><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setAdmitStep('choose')} className="rounded-lg border px-4 py-2 font-bold">Back</button><button type="button" disabled={!admitDate || !selectedSchools.length || loading} onClick={() => void generateFilteredAdmitCards()} className="rounded-lg bg-blue-600 px-4 py-2 font-bold text-white disabled:opacity-50">Generate Admit Cards</button></div></>}
        </div>
      </div>}

      <div className="hidden rounded-2xl border border-blue-200 bg-blue-50 p-5">
        <h2 className="font-black text-blue-950">Student Result Upload</h2>
        <p className="mt-1 text-xs text-blue-800">CSV में registration_no देकर registration form वाले student से result match करें।</p>
        <div className="mt-3 flex flex-wrap items-center gap-3"><button type="button" onClick={downloadResultTemplate} className="rounded-xl border border-blue-300 bg-white px-4 py-3 text-sm font-bold text-blue-800">Download CSV Template</button><input type="file" accept=".csv,text/csv" onChange={e => setResultFile(e.target.files?.[0] || null)} className="rounded-xl border bg-white p-3" /><button type="button" disabled={!resultFile} onClick={() => void importResults()} className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white disabled:opacity-40">Upload Result CSV</button><button type="button" onClick={() => void loadResults()} className="rounded-xl border bg-white px-4 py-3 text-sm font-bold">Load Results</button></div>
        {results.length > 0 && <div className="mt-4 overflow-x-auto rounded-xl bg-white"><table className="w-full text-left text-xs"><thead><tr className="border-b"><th className="p-3">Registration No.</th><th className="p-3">Student</th><th className="p-3">Exam</th><th className="p-3">Result</th><th className="p-3">Result Card</th></tr></thead><tbody>{results.map(row => <tr key={row.id} className="border-b"><td className="p-3 font-mono">{row.registration_no}</td><td className="p-3">{row.students?.name || '-'}</td><td className="p-3">{row.exam_name || '-'}</td><td className="p-3">{row.result_status || '-'}</td><td className="p-3"><button type="button" onClick={() => window.open(`/api/admin-dashboard/results/${row.id}/download`, '_blank')} className="font-bold text-blue-700">Download Result Card</button></td></tr>)}</tbody></table></div>}
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="font-black text-amber-950">Registration Fee Control</h2>
        <p className="mt-1 text-xs text-amber-800">Set the fee students pay during registration.</p>
        <div className="hidden">
          <div className="flex items-center rounded-xl border border-amber-300 bg-white px-3">
            <IndianRupee className="h-4 w-4" />
            <input
              type="number"
              min="1"
              value={fee}
              onChange={(event) => setFee(event.target.value)}
              className="w-28 px-2 py-3 font-bold outline-none"
            />
          </div>
          <button
            type="button"
            disabled={savingFee}
            onClick={() => void saveFee()}
            className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
          >
            {savingFee ? 'Saving…' : 'Save Fee'}
          </button>
          {feeMessage && <span role="status" className="text-sm font-semibold text-emerald-700">{feeMessage}</span>}
        </div>
        <div className="mt-5 rounded-xl border border-amber-200 bg-white/70 p-4"><p className="text-sm font-black text-amber-950">Class-wise Fee</p><p className="mt-1 text-xs text-amber-800">Class चुनें, fee डालें और Set Fee दबाएँ।</p><div className="mt-3 flex flex-wrap items-end gap-3"><label className="text-xs font-bold text-slate-700">Class<select value={selectedFeeClass} onChange={e => setSelectedFeeClass(e.target.value)} className="mt-1 rounded-lg border bg-white px-3 py-2 text-sm"><option value="">Select Class</option>{feeClasses.map(className => <option key={className} value={className}>Class {className}</option>)}</select></label><label className="text-xs font-bold text-slate-700">Fee (₹)<input type="number" min="1" placeholder="50" value={classFees[selectedFeeClass] || ''} onChange={e => setClassFees(current => ({ ...current, [selectedFeeClass]: e.target.value }))} className="mt-1 w-32 rounded-lg border bg-white px-3 py-2 text-sm" /></label><button type="button" onClick={() => { if (!selectedFeeClass || !Number(classFees[selectedFeeClass])) return; setFeeMessage(`Class ${selectedFeeClass} fee set to ₹${classFees[selectedFeeClass]}. अब Save Fee दबाएँ।`); }} className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-bold text-white">Set Fee</button></div><div className="mt-4 border-t pt-3"><p className="text-xs font-black text-slate-600">Current fee list</p><div className="mt-2 flex flex-wrap gap-2">{feeClasses.map(className => <span key={className} className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">{className}: ₹{classFees[className] || 50}</span>)}</div></div></div>
        {feeError && <p role="alert" className="mt-3 text-sm text-red-700">{feeError}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-5 text-white shadow-lg">
          <ClipboardList className="mb-3 h-6 w-6" />
          <p className="text-3xl font-black">{rows.length}</p>
          <p className="text-sm text-blue-100">Total registrations</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between"><IndianRupee className="h-6 w-6 text-emerald-600" /><span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-emerald-700">Online</span></div>
          <p className="text-3xl font-black text-slate-900">₹{onlineSummary.amount.toFixed(2)}</p>
          <p className="mt-1 text-sm text-slate-500">{onlineSummary.count} online payments received</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between"><IndianRupee className="h-6 w-6 text-amber-600" /><span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-amber-700">Cash</span></div>
          <p className="text-3xl font-black text-slate-900">₹{cashSummary.amount.toFixed(2)}</p>
          <p className="mt-1 text-sm text-slate-500">{cashSummary.count} cash payments received</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="mb-3 text-2xl font-black text-indigo-600">Schools</p>
          <p className="text-3xl font-black text-slate-900">{schoolCount}</p>
          <p className="text-sm text-slate-500">Schools represented</p>
        </div>
      </div>
      {editing && <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5"><h2 className="font-black text-blue-950">Edit registration</h2><div className="mt-3 grid gap-3 sm:grid-cols-2">
        <input value={editName} onChange={e => setEditName(e.target.value)} placeholder="Student name" className="rounded-xl border p-3" />
        <input value={editFather} onChange={e => setEditFather(e.target.value)} placeholder="Father name" className="rounded-xl border p-3" />
        {['mother_name', 'date_of_birth', 'gender', 'mobile'].map((field) => <input key={field} type={field === 'date_of_birth' ? 'date' : 'text'} value={editDetails[field] || ''} onChange={e => setEditDetails({ ...editDetails, [field]: e.target.value })} placeholder={field.replaceAll('_', ' ')} className="rounded-xl border p-3" />)}
        <select value={editDetails.exam_id || ''} onChange={e => setEditDetails({ ...editDetails, exam_id: e.target.value })} className="rounded-xl border p-3"><option value="">Select Exam</option>{examOptions.map(exam => <option key={exam.id} value={exam.id}>{exam.name}</option>)}</select>
        <label className="rounded-xl border border-dashed border-blue-400 bg-white p-3 text-sm font-semibold text-blue-700">Change student photo<input type="file" accept="image/jpeg,image/png" onChange={e => setEditPhoto(e.target.files?.[0] || null)} className="mt-2 block w-full text-xs" /></label>
      </div><div className="mt-3 flex gap-2"><button onClick={() => void saveRegistration()} className="rounded-xl bg-blue-600 px-4 py-2 font-bold text-white">Save changes</button><button onClick={() => setEditing(null)} className="rounded-xl border bg-white px-4 py-2 font-bold">Cancel</button></div></div>}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search student, registration number or school..."
            className="w-full text-sm outline-none"
          />
          <select value={blockFilter} onChange={(e) => setBlockFilter(e.target.value)} className="rounded-lg border p-2 text-sm"><option value="">All Blocks</option>{blocks.map(b => <option key={b}>{b}</option>)}</select>
          <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="rounded-lg border p-2 text-sm"><option value="">All Classes</option>{classes.map(c => <option key={c}>{c}</option>)}</select>
          <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)} className="rounded-lg border p-2 text-sm"><option value="">All Payments</option><option value="online">Online</option><option value="cash">Cash</option><option value="paid">Paid</option></select>
          <button type="button" onClick={downloadFilteredCsv} disabled={!filtered.length} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"><Download className="h-4 w-4" /> Download CSV</button>
          <label className="flex items-center gap-2 rounded-lg border border-blue-300 bg-blue-50 px-3 py-2 text-sm font-bold text-blue-800">Upload Registration CSV<input type="file" accept=".csv,text/csv" className="block max-w-[190px] cursor-pointer text-xs font-normal text-slate-700" onChange={e => setRegistrationCsv(e.target.files?.[0] || null)} /></label>
          {registrationCsv && <button type="button" onClick={() => void importRegistrationCsv()} className="rounded-lg bg-blue-700 px-3 py-2 text-sm font-bold text-white">Import {registrationCsv.name}</button>}
          <button type="button" onClick={() => void deleteFiltered()} disabled={!filtered.length || loading} className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">Delete Filtered ({filtered.length})</button>
          <button type="button" onClick={() => setAdmitStep('choose')} disabled={!blockFilter || !rows.some((row) => row.blocks?.name === blockFilter && String(row.registration_status).toUpperCase() === 'ACTIVE') || loading} className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-3 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">Generate Admit Cards</button>
        </div>
        {loading ? (
          <p className="p-8 text-center text-sm text-slate-500">Loading registrations...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[1120px] w-full table-fixed text-left text-xs">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="w-[105px] px-2 py-3">Registration</th>
                  <th className="w-[110px] px-2 py-3">Student</th>
                  <th className="w-[90px] px-2 py-3">Mobile</th>
                  <th className="w-[135px] px-2 py-3">School</th>
                  <th className="w-[90px] px-2 py-3">Block</th>
                  <th className="w-[55px] px-2 py-3">Class</th>
                  <th className="w-[85px] px-2 py-3">Registered By</th>
                  <th className="w-[105px] px-2 py-3">Registration Date</th>
                  <th className="w-[75px] px-2 py-3">Status</th>
                  <th className="w-[75px] px-2 py-3">Payment</th>
                  <th className="w-[195px] px-2 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-blue-50/40">
                    <td className="px-2 py-3 font-semibold">{row.registration_no || '-'}</td>
                    <td className="px-2 py-3">{row.name || '-'}</td>
                    <td className="px-2 py-3">{row.mobile || '-'}</td>
                    <td className="px-2 py-3">{row.schools?.name || '-'}</td>
                    <td className="px-2 py-3">{row.blocks?.name || '-'}</td>
                    <td className="px-2 py-3">{row.classes?.name || '-'}</td>
                    <td className="px-2 py-3 font-semibold text-indigo-700">{row.registration_source || '-'}</td>
                    <td className="whitespace-nowrap px-2 py-3">{row.registration_date || row.created_at ? new Date(row.registration_date || row.created_at || '').toLocaleDateString('en-IN') : '-'}</td>
                    <td className="px-2 py-3">{row.registration_status || '-'}</td>
                    <td className="px-2 py-3 font-semibold">{paymentLabel(row)}</td>
                    <td className="whitespace-nowrap px-2 py-3"><button onClick={() => { setEditing(row); setEditName(row.name || ''); setEditFather(row.father_name || ''); setEditDetails({ mother_name: row.mother_name || '', mobile: (row as any).mobile || '', date_of_birth: row.date_of_birth || '', gender: row.gender || '', exam_id: (row as any).exam_id || '' }); }} className="mr-3 font-bold text-blue-700">Edit</button>{latestPayment(row)?.status === 'PENDING' && <button onClick={() => void approveCashPayment(row)} className="mr-3 font-bold text-emerald-700">Mark Cash Paid</button>}<button onClick={() => void deleteRegistration(row)} className="font-bold text-red-600">Delete</button></td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={11} className="p-6 text-center text-slate-500">
                      {rows.length === 0 ? 'No registrations found.' : 'No registrations match your search.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
