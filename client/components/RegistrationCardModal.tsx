import React, { useEffect, useState } from 'react';
import { ShieldCheck, Upload, LockKeyhole, CheckCircle2 } from 'lucide-react';
import { api, apiFetch } from '../services/api';
import type { BlockItem, SchoolItem } from '../types';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

interface Props { isOpen: boolean; onClose: () => void; lang: 'hi' | 'en'; employeeMode?: boolean; }

const API_BASE = '/api';
const blocks = ['Alamnagar','Bihariganj','Chausa','Gamharia / Gamhariya','Ghailar / Ghailarh','Gwalpara','Kumarkhand','Madhepura','Murliganj','Puraini','Shankarpur','Singheshwar','Udakishunganj'];
const classes = ['4th','5th','6th','7th','8th','9th','10th','11th','12th'];
const blockIds: Record<string, string> = {}; // resolved at submit time

type School = { id: string; name: string; udise_code?: string | null };

export const RegistrationCardModal: React.FC<Props> = ({ isOpen, onClose, lang, employeeMode = false }) => {
  const [form, setForm] = useState<Record<string, string>>({ session: '2026-27' });
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPickerOpen, setPhotoPickerOpen] = useState(false);
  const [fee, setFee] = useState<number | null>(null);
  const [blocksApi, setBlocksApi] = useState<BlockItem[]>([]);
  const [schools, setSchools] = useState<SchoolItem[]>([]);
  const [classesApi, setClassesApi] = useState<{ id: string; name: string }[]>([]);
  const [exams, setExams] = useState<{ id: string; name: string; exam_date?: string | null; block_id?: string | null; district_id?: string | null; block_name?: string | null; applicable_classes?: string[] | null }[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [registered, setRegistered] = useState<{ applicationId: string; regNo: string | null; districtId: string; blockId: string } | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({ block: '', class: '' });

  const set = (key: string, value: string) => setForm(current => ({ ...current, [key]: value }));
  const selectPhoto = (file?: File) => { if (file && file.type.startsWith('image/')) { setPhoto(file); setPhotoPickerOpen(false); } };

  useEffect(() => {
    if (!isOpen) return;
    apiFetch(`${API_BASE}/student-registration/fee`, { cache: 'no-store' })
      .then(r => r.json())
      .then(j => { if (j.success && j.data?.fee_amount_rupees != null) setFee(Number(j.data.fee_amount_rupees)); })
      .catch(() => {});
    api.getBlocks().then(setBlocksApi).catch(() => {});
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || employeeMode || !form.class_name) return;
    apiFetch(`${API_BASE}/student-registration/fee?${form.exam_id ? `exam_id=${encodeURIComponent(form.exam_id)}&` : ''}class_name=${encodeURIComponent(form.class_name)}`, { cache: 'no-store' })
      .then(r => r.json()).then(j => {
        if (!j.success) return;
        setFee(Number(j.data?.fee_amount_rupees ?? 0));
      }).catch(() => {});
  }, [isOpen, form.exam_id, form.class_name, employeeMode]);

  useEffect(() => {
    const selectedExam = exams.find(exam => exam.id === form.exam_id);
    if (!selectedExam?.block_id) return;
    const selectedBlock = blocksApi.find(block => String(block.id) === String(selectedExam.block_id));
    if (selectedBlock && form.block_name !== blockLabel(selectedBlock)) {
      setForm(current => ({ ...current, block_name: blockLabel(selectedBlock), district_id: selectedBlock.districtId, school_id: '' }));
    }
  }, [exams, form.exam_id, blocksApi]);

  useEffect(() => {
    if (!isOpen) return;
    apiFetch(`${API_BASE}/exams`, { cache: 'no-store' }).then(r => r.json()).then(j => {
      if (j.success && Array.isArray(j.data)) setExams(j.data);
    }).catch(() => {});
  }, [isOpen]);

  const blockLabel = (b: BlockItem) => b.nameEn || b.nameHi;

  // Load school classes for the class dropdown
  useEffect(() => {
    if (!isOpen) return;
    apiFetch(`${API_BASE}/classes`)
      .then(r => r.json())
      .then(j => { if (j.success && Array.isArray(j.data)) setClassesApi(j.data); })
      .catch(() => {});
  }, [isOpen]);

  // Load schools for the selected block
  useEffect(() => {
    if (!isOpen || !form.block_name) { setSchools([]); return; }
    const block = blocksApi.find(b => blockLabel(b) === form.block_name);
    if (!block) return;
    api.getSchools(block.districtId, block.id).then(setSchools).catch(() => {});
  }, [isOpen, form.block_name, blocksApi]);

  // Load Razorpay checkout script once
  useEffect(() => {
    if (!isOpen || document.getElementById('razorpay-checkout-js')) return;
    const script = document.createElement('script');
    script.id = 'razorpay-checkout-js';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
  }, [isOpen]);

  if (!isOpen) return null;

  const startPayment = async (applicationId: string, districtId: string, blockId: string, name: string) => {
    try {
      const res = await apiFetch(`${API_BASE}/student-registration/payments/order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ application_id: applicationId, district_id: districtId, block_id: blockId }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Unable to start payment');
      const { key_id, order_id, amount, currency } = json.data;
      if (!window.Razorpay) throw new Error('Payment service is temporarily unavailable. Please try again.');

      const checkout = new window.Razorpay({
        key: key_id,
        amount,
        currency,
        name: 'BSEDRC � Madhepura',
        description: 'Registration Fee',
        order_id,
        prefill: { name },
        notes: { application_id: applicationId },
        theme: { color: '#0f172a' },
        handler: async (response: Record<string, string>) => {
          try {
            const verifyRes = await apiFetch(`${API_BASE}/student-registration/payments/verify`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                application_id: applicationId,
                district_id: districtId,
                block_id: blockId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyJson = await verifyRes.json();
            if (!verifyJson.success) throw new Error(verifyJson.message || 'Payment verification failed');
            setRegistered(current => current ? { ...current, regNo: verifyJson.data?.registration_no || null } : current);
            setMessage(`Payment successful! Registration ID: ${verifyJson.data?.registration_no || 'generated'}. Your receipt/card is now available.`);
          } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Payment verification failed');
          }
        },
      });
      checkout.open();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to start payment');
    }
  };

  const checkStatus = async (regNo: string, districtId: string, blockId: string) => {
    try {
      const res = await apiFetch(`${API_BASE}/student-registration/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registration_no: regNo, district_id: districtId, block_id: blockId }),
      });
      const json = await res.json();
      if (json.success && json.data?.payment_status === 'PAID') {
        setMessage('Payment confirmed! Your registration card is ready for download.');
      } else {
        setMessage('Payment is still pending. Please complete the payment and try again.');
      }
    } catch {
      setMessage('Payment status could not be checked right now.');
    }
  };

  const selectedExam = exams.find(exam => exam.id === form.exam_id);
  const examClasses = selectedExam?.applicable_classes?.filter((className): className is string => typeof className === 'string') || [];
  const availableClasses = classesApi.length ? classesApi.map(item => item.name) : classes;
  const selectedBlock = blocksApi.find(block => blockLabel(block) === form.block_name);
  const examBlock = blocksApi.find(block => String(block.id) === String(selectedExam?.block_id));
  const examBlockName = selectedExam?.block_name || (examBlock ? blockLabel(examBlock) : 'assigned');
  const blockValidationError = validationErrors.block || (
    selectedExam?.block_id && form.block_name && String(selectedExam.block_id) !== String(selectedBlock?.id)
      ? `This exam is only for the ${examBlockName} block.`
      : ''
  );
  const classValidationError = validationErrors.class || (
    form.class_name && examClasses.length && !examClasses.some(className => className.trim().toLowerCase() === form.class_name.trim().toLowerCase())
      ? `This exam is only for classes: ${examClasses.join(', ')}.`
      : ''
  );

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (blockValidationError || classValidationError) return;
    const block = blocksApi.find(b => blockLabel(b) === form.block_name);
    const school = schools.find(s => s.id === form.school_id);
    if (!block) { setMessage('Select a valid block.'); return; }
    if (!school) { setMessage('Select a school.'); return; }
    if (!photo) { setMessage('Student photo is required.'); return; }
    setSubmitting(true);
    try {
      const body = new FormData();
      body.append('name', form.name || '');
      body.append('father_name', form.father_name || '');
      body.append('mother_name', form.mother_name || '');
      body.append('mobile', form.mobile || '');
      body.append('date_of_birth', form.date_of_birth || '');
      body.append('session', form.session || '');
      body.append('gender', form.gender || '');
      body.append('district_id', block.districtId);
      body.append('block_id', block.id);
      body.append('school_id', school.id);
      if (form.exam_id) body.append('exam_id', form.exam_id);
      const classRecord = classesApi.find(c => c.name === form.class_name);
      if (!classRecord) { setMessage('Select a valid class.'); setSubmitting(false); return; }
      body.append('class_id', classRecord.id);
      if (!employeeMode) body.append('payment_method', 'ONLINE');
      if (photo) body.append('photo', photo);

      const token = localStorage.getItem('bsedrc.authToken');
      const res = await apiFetch(`${API_BASE}/student-registration`, { method: 'POST', headers: token ? { Authorization: `Bearer ${token}` } : undefined, body });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Registration submission failed');

      const regNo = (json.data.registration_no as string | null) || null;
      const applicationId = json.data.application_id as string;
      setRegistered({ applicationId, regNo, districtId: block.districtId, blockId: block.id });
      setMessage(`Registration submitted! Registration No: ${regNo || 'generated'}. Payment status will be updated separately.`);
      if (!employeeMode) await startPayment(applicationId, block.districtId, block.id, form.name || '');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Registration submission failed';
      if (errorMessage.startsWith('This exam is only for the')) {
        setValidationErrors(current => ({ ...current, block: errorMessage }));
      } else if (errorMessage.startsWith('This exam is only for classes:')) {
        setValidationErrors(current => ({ ...current, class: errorMessage }));
      } else {
        setError(errorMessage);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const fields: [string, string, boolean, string][] = [
    ['name', 'Student Name', true, 'text'],
    ['father_name', 'Father Name', true, 'text'],
    ['mother_name', 'Mother Name', true, 'text'],
    ['mobile', 'Mobile Number', true, 'tel'],
    ['date_of_birth', 'Date of Birth', false, 'date'],
    ['session', 'Session', false, 'text'],
  ];
  const inputCls = 'mt-1 w-full rounded-xl border border-slate-200 bg-white/80 p-3 font-normal text-slate-800 shadow-sm outline-none transition duration-300 placeholder:text-slate-400 hover:border-blue-300 hover:shadow-md focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100';

  return (
    <section className={`${employeeMode ? 'fixed inset-0 z-[100] overflow-y-auto' : 'min-h-screen'} bg-[radial-gradient(circle_at_top,#e0f2fe_0,#f8fafc_42%,#eef2ff_100%)] pb-16`}>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 p-7 text-white shadow-2xl shadow-blue-950/20 sm:p-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300">
                <ShieldCheck className="mr-2 inline h-4 w-4" />BSEDRC Secure Registration
              </p>
              <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-5xl">{lang === 'hi' ? 'छात्र पंजीकरण केंद्र' : 'Student Registration Center'}</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100">Complete the required candidate details and submit the registration securely. A photo is optional for submission.</p>
            </div>
            <button type="button" onClick={onClose} className="w-fit rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-bold backdrop-blur transition hover:bg-white/20">← Back</button>
          </div>
        </div>

        {registered && (
          <div className="mt-6 rounded-3xl bg-white p-6 shadow-xl">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900">
              <CheckCircle2 className="mr-2 inline h-5 w-5 text-emerald-600" />
              {registered.regNo ? <>Registration ID: <strong className="font-mono">{registered.regNo}</strong>.</> : <>Application saved. Registration ID will be issued after payment.</>}
              {!employeeMode && (fee ?? 0) > 0 && <> Complete the ₹{fee} payment below to unlock your card.</>}
            </div>
            {!employeeMode && <div className="mt-4 flex flex-wrap gap-3">
              <button onClick={() => startPayment(registered.applicationId, registered.districtId, registered.blockId, form.name || '')} className="rounded-xl bg-slate-950 px-4 py-3 font-bold text-white cursor-pointer">
                Pay &amp; Submit
              </button>
              {registered.regNo && <button onClick={() => checkStatus(registered.regNo!, registered.districtId, registered.blockId)} className="rounded-xl border border-slate-300 px-4 py-3 font-bold text-slate-700 cursor-pointer">
                Check payment status
              </button>}
            </div>}
          </div>
        )}

        <form onSubmit={submit} className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px] animate-[fadeIn_.35s_ease-out]">
          <div className="rounded-[2rem] border border-white/70 bg-white/90 p-6 shadow-xl shadow-slate-300/30 backdrop-blur sm:p-8">
            <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-5">
              <h2 className="text-2xl font-black text-slate-950">Candidate particulars</h2>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">Secure form</span>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-bold sm:col-span-2">Exam (optional)<select value={form.exam_id || ''} onChange={e => { const exam = exams.find(item => String(item.id) === String(e.target.value)); const block = blocksApi.find(item => String(item.id) === String(exam?.block_id)); setValidationErrors({ block: '', class: '' }); setError(''); setForm(current => ({ ...current, exam_id: e.target.value, block_name: block ? blockLabel(block) : exam?.block_id ? '' : current.block_name, district_id: block?.districtId || (exam?.block_id ? '' : current.district_id), class_name: exam?.applicable_classes?.length && !exam.applicable_classes.some(className => className.trim().toLowerCase() === (current.class_name || '').trim().toLowerCase()) ? '' : current.class_name, school_id: '' })); }} className={inputCls}><option value="">Select Exam</option>{exams.map(exam => <option key={exam.id} value={String(exam.id)}>{exam.name}{exam.block_name ? ` — प्रखंड: ${exam.block_name}` : ' — सभी प्रखंड'}{exam.exam_date ? ` — ${exam.exam_date}` : ''}</option>)}</select></label>
              {fields.map(([key, label, required, type]) => (
                <label className="text-sm font-bold" key={key}>
                  {label}
                  <input required={required} type={type} value={form[key] || ''} onChange={e => set(key, e.target.value)} className={inputCls} />
                </label>
              ))}
              <label className="text-sm font-bold">
                Gender
                <select required value={form.gender || ''} onChange={e => set('gender', e.target.value)} className={inputCls}>
                  <option value="">Select</option>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
              </label>
              <label className="text-sm font-bold">
                Block
                <select required value={form.block_name || ''} onChange={e => { const block = blocksApi.find(item => blockLabel(item) === e.target.value); const matchingExam = exams.find(exam => String(exam.block_id) === String(block?.id)); setValidationErrors(current => ({ ...current, block: '' })); setError(''); setForm(current => ({ ...current, block_name: e.target.value, district_id: block?.districtId || '', exam_id: current.exam_id || (matchingExam ? String(matchingExam.id) : ''), school_id: '' })); }} className={inputCls}>
                  <option value="">Select Block</option>
                  {(blocksApi.length ? blocksApi.map(blockLabel) : blocks).map(b => <option key={b}>{b}</option>)}
                </select>
                {blockValidationError && <span role="alert" className="mt-1 block text-xs font-semibold text-red-700">{blockValidationError}</span>}
              </label>
              <label className="text-sm font-bold">
                School Name
                <select required value={form.school_id || ''} onChange={e => set('school_id', e.target.value)} className={inputCls} disabled={!form.block_name}>
                  <option value="">{form.block_name ? 'Select School' : 'Select Block first'}</option>
                  {schools.map(s => <option key={s.id} value={s.id}>{s.nameEn || s.nameHi}</option>)}
                </select>
                {form.school_id && schools.find(s => s.id === form.school_id)?.udiseCode && (
                  <span className="mt-1 block text-xs font-semibold text-slate-500">UDISE Code: {schools.find(s => s.id === form.school_id)?.udiseCode}</span>
                )}
              </label>
              <label className="text-sm font-bold">District<input readOnly value={blocksApi.find(block => blockLabel(block) === form.block_name)?.districtName || ''} className={`${inputCls} bg-slate-100`} /></label>
              <label className="text-sm font-bold">
                Class
                <select required value={form.class_name || ''} onChange={e => { setValidationErrors(current => ({ ...current, class: '' })); setError(''); set('class_name', e.target.value); }} className={inputCls}>
                  <option value="">Select Class</option>
                  {availableClasses.map(className => <option key={className}>{className}</option>)}
                </select>
                {classValidationError && <span role="alert" className="mt-1 block text-xs font-semibold text-red-700">{classValidationError}</span>}
                {!classValidationError && examClasses.length > 0 && <span className="mt-1 block text-xs font-semibold text-blue-700">This exam is only for: {examClasses.join(', ')}.</span>}
              </label>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="rounded-[2rem] border border-white/80 bg-white/80 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.10)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_55px_rgba(37,99,235,0.14)]">
              <h3 className="text-xl font-black text-slate-950">Candidate photo <span className="text-slate-400">(optional)</span></h3>
              <button type="button" onClick={() => setPhotoPickerOpen(true)} className="group relative mt-5 flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-blue-200/80 bg-gradient-to-br from-white via-blue-50 to-indigo-50 p-4 text-left shadow-[0_12px_30px_rgba(37,99,235,0.12)] transition duration-300 hover:-translate-y-1 hover:border-blue-400 hover:shadow-[0_18px_35px_rgba(37,99,235,0.2)]"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600 p-2 shadow-lg shadow-blue-600/25"><img src="/assets/camera.svg" alt="Camera" className="h-full w-full" /></span><span><strong className="block text-sm text-slate-900">{photo ? 'Photo बदलें' : 'Photo upload करें'}</strong><small className="text-xs text-slate-500">Gallery या camera से photo चुनें</small></span><span className="ml-auto text-xl text-blue-600 transition group-hover:translate-x-1">→</span></button>
              <p className="mt-2 text-xs text-slate-500">Photo optional है। चुनी हुई photo सीधे उपयोग होगी।</p>
              {photoPickerOpen && <div className="fixed inset-0 z-[120] flex items-end justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:items-center"><div className="w-full max-w-sm animate-[fadeIn_.2s_ease-out] rounded-3xl bg-white p-5 shadow-2xl"><div className="mb-5 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-blue-600">Student photo</p><h4 className="text-lg font-black text-slate-950">Photo कहाँ से लें?</h4></div><button type="button" onClick={() => setPhotoPickerOpen(false)} className="rounded-full bg-slate-100 px-3 py-1 text-xl text-slate-500">×</button></div><div className="grid grid-cols-2 gap-3"><label className="cursor-pointer rounded-2xl border border-blue-100 bg-blue-50 p-5 text-center transition hover:-translate-y-1 hover:border-blue-400 hover:shadow-md"><span className="text-3xl">🖼️</span><strong className="mt-2 block text-sm">Gallery</strong><small className="text-xs text-slate-500">Existing photo चुनें</small><input type="file" accept="image/jpeg,image/png" onChange={e => selectPhoto(e.target.files?.[0])} className="hidden" /></label><label className="cursor-pointer rounded-2xl border border-indigo-100 bg-indigo-50 p-5 text-center transition hover:-translate-y-1 hover:border-indigo-400 hover:shadow-md"><span className="text-3xl">📷</span><strong className="mt-2 block text-sm">Camera</strong><small className="text-xs text-slate-500">नई photo लें</small><input type="file" accept="image/jpeg,image/png" capture="environment" onChange={e => selectPhoto(e.target.files?.[0])} className="hidden" /></label></div><p className="mt-4 text-center text-[11px] text-slate-400">Photo choose karne ke baad seedhe use hogi</p></div></div>}
              {photo && <img src={URL.createObjectURL(photo)} alt="Student preview" className="mx-auto mt-4 h-28 w-24 rounded-lg object-cover" />}
            </div>

            <div className={`rounded-[2rem] border p-6 shadow-[0_18px_45px_rgba(15,23,42,0.10)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_55px_rgba(245,158,11,0.18)] ${employeeMode ? 'border-emerald-200 bg-gradient-to-br from-emerald-50 to-white' : 'border-amber-200 bg-gradient-to-br from-amber-50 via-orange-50 to-white'}`}>
              {employeeMode ? <><p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">Employee submission</p><p className="mt-2 text-sm font-semibold text-emerald-800">Payment is not required. Cash payment has already been collected.</p></> : <><p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">Registration fee</p><b className="mt-2 block text-4xl text-slate-950">{fee !== null ? `₹${fee.toLocaleString('en-IN')}` : 'Registration fee unavailable'}</b></>}
              {!employeeMode && <div className="mt-3 text-xs font-bold text-slate-900">Registration Fee: ₹{fee ?? 0}</div>}
              <button disabled={submitting} className="group relative mt-5 w-full overflow-hidden rounded-xl bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-950 px-4 py-4 font-bold text-white shadow-lg shadow-blue-950/20 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/30 disabled:cursor-not-allowed disabled:opacity-50">
                {submitting ? 'Submitting…' : employeeMode ? 'Submit Registration' : 'Pay & Submit'}
              </button>
            </div>

            {message && <p className="rounded-xl bg-blue-50 p-4 text-sm text-blue-800">{message}</p>}
            {error && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}

            <div className="flex items-center justify-center rounded-xl bg-slate-200 px-4 py-4 text-center font-bold text-slate-500">
              <LockKeyhole className="mr-2 h-4 w-4" />{employeeMode ? 'Registration number will be generated immediately' : 'Card view/download after payment'}
            </div>
          </aside>
        </form>
      </div>
    </section>
  );
};
