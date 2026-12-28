import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { apiFetch } from '../services/api';

declare global { interface Window { Razorpay?: new (options: Record<string, unknown>) => { open: () => void }; } }

type Step = 1 | 2 | 3;

export const ScholarshipRegistration: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const [form, setForm] = useState<Record<string, string>>({ scholarship_session: '2026-27' });
  const [step, setStep] = useState<Step>(1);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);
  const [fee, setFee] = useState(0);
  const [announcementAccepted, setAnnouncementAccepted] = useState(false);
  const [photoPreview, setPhotoPreview] = useState('');
  const [paymentId, setPaymentId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'ONLINE' | 'CASH'>('ONLINE');
  const currentDate = new Date().toLocaleDateString('en-IN');

  React.useEffect(() => { apiFetch('/api/scholarship/fee').then(r => r.json()).then(j => { if (j.success) setFee(Number(j.data?.fee_amount_rupees || 0)); }).catch(() => {}); }, [isOpen]);
  if (!isOpen) return null;

  const set = (key: string, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const valueFor = (key: string) => form[key]?.trim() || '—';

  const studentFields = [
    ['name', 'Student Name'],
    ['father_name', 'Father Name'],
    ['mother_name', 'Mother Name'],
    ['mobile', 'Mobile Number'],
    ['date_of_birth', 'Date of Birth'],
    ['gender', 'Gender'],
    ['blocks.name', 'Block'],
    ['schools.name', 'School'],
    ['classes.name', 'Class'],
    ['roll_no', 'Roll No.'],
    ['previous_exam_obtained_marks', 'Previous Exam Obtained Marks'],
  ] as const;
  const bankFields = [
    ['bank_account_name', 'Bank Account Name'],
    ['bank_account_number', 'Bank Account Number'],
    ['bank_ifsc', 'IFSC Code'],
    ['bank_name', 'Bank Name'],
  ] as const;
  const inputClass =
    'mt-1 w-full rounded-xl border border-slate-200 bg-white/80 p-3 font-normal text-slate-800 shadow-sm outline-none transition duration-300 placeholder:text-slate-400 hover:border-blue-300 hover:shadow-md focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100';
  const stepClass = (value: Step) =>
    `rounded-xl px-3 py-3 text-center text-xs font-bold transition sm:text-sm ${
      step === value
        ? 'bg-blue-600 text-white'
        : step > value
          ? 'bg-blue-50 text-blue-700'
          : 'text-slate-600 hover:bg-blue-50'
    }`;

  const handleRegistrationNoChange = (value: string) => {
    setForm((current) => ({
      ...current,
      registration_no: value,
      name: '',
      father_name: '',
      mother_name: '',
      mobile: '',
      date_of_birth: '',
      gender: '',
    }));
    setStatus('');
    setApplicationSubmitted(false);
    setPaymentId('');
    setStep(1);
  };

  const lookup = async () => {
    const registrationNo = form.registration_no?.trim();
    if (!registrationNo) {
      setStatus('Registration number is required');
      return;
    }

    setVerifying(true);
    setStatus('Checking registration...');
    try {
      const response = await apiFetch(
        '/api/scholarship/validate-registration?registration_no=' + encodeURIComponent(registrationNo),
      );
      const result = await response.json();
      if (response.ok && result.success) {
        setForm((current) => ({ ...current, ...result.data, 'blocks.name': result.data.blocks?.name || '', 'schools.name': result.data.schools?.name || '', 'classes.name': result.data.classes?.name || '' }));
        setStatus('Registration verified');
      } else {
        setStatus(result.message || 'Registration not found');
      }
    } catch {
      setStatus('Registration verification failed. Please try again.');
    } finally {
      setVerifying(false);
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name || applicationSubmitted) return;
    if (!photoPreview) { setStatus('Passport photo is required.'); return; }

    setBusy(true);
    setStatus('');
    try {
      const submitApplication = (verifiedPaymentId: string) => apiFetch('/api/scholarship/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, passport_photo_object_key: photoPreview, payment_id: verifiedPaymentId || undefined, payment_method: paymentMethod }),
      });

      let verifiedPaymentId = paymentId;
      let response = await submitApplication(verifiedPaymentId);
      let result = await response.json();

      if (response.status === 402 && !verifiedPaymentId && paymentMethod === 'ONLINE') {
        const orderResponse = await apiFetch('/api/scholarship/payments/order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            registration_no: form.registration_no,
            district_id: form.district_id,
            block_id: form.block_id,
            scholarship_session: form.scholarship_session,
          }),
        });
        const orderResult = await orderResponse.json();
        if (!orderResponse.ok || !orderResult.success) {
          throw new Error(orderResult.message || 'Unable to create scholarship payment order');
        }

        if (!window.Razorpay) {
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.async = true;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error('Razorpay checkout could not load'));
            document.body.appendChild(script);
          });
        }
        const RazorpayCheckout = window.Razorpay;
        if (!RazorpayCheckout) throw new Error('Razorpay checkout is unavailable');

        const order = orderResult.data;
        verifiedPaymentId = await new Promise<string>((resolve, reject) => {
          const checkout = new RazorpayCheckout({
            key: order.key_id,
            amount: order.amount,
            currency: order.currency,
            name: 'BSEDRC',
            description: 'Scholarship application fee',
            order_id: order.order_id,
            prefill: { name: form.name, contact: form.mobile },
            modal: { ondismiss: () => reject(new Error('Payment was cancelled')) },
            handler: async (payment: Record<string, string>) => {
              try {
                const verifyResponse = await apiFetch('/api/scholarship/payments/verify', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    razorpay_order_id: payment.razorpay_order_id,
                    razorpay_payment_id: payment.razorpay_payment_id,
                    razorpay_signature: payment.razorpay_signature,
                  }),
                });
                const verifyResult = await verifyResponse.json();
                if (!verifyResponse.ok || !verifyResult.success) {
                  throw new Error(verifyResult.message || 'Scholarship payment verification failed');
                }
                resolve(payment.razorpay_payment_id);
              } catch (error) {
                reject(error);
              }
            },
          });
          checkout.open();
        });
        setPaymentId(verifiedPaymentId);
        response = await submitApplication(verifiedPaymentId);
        result = await response.json();
      }

      if (!response.ok || !result.success) {
        setStatus(result.message || 'Submission failed');
        return;
      }

      setStatus('Scholarship application submitted successfully.');
      setApplicationSubmitted(true);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Application submission failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const continueToBankDetails = () => {
    if (form.name && !applicationSubmitted) setStep(2);
  };

  const continueToPreview = () => {
    if (step === 2 && form.name && !applicationSubmitted) setStep(3);
  };

  return (
    <section className="min-h-screen bg-[radial-gradient(circle_at_top,#e0f2fe_0,#f8fafc_42%,#eef2ff_100%)] pb-16">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 p-7 text-white shadow-2xl shadow-blue-950/20 sm:p-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300">
                <ShieldCheck className="mr-2 inline h-4 w-4" />
                BSEDRC Secure Scholarship
              </p>
              <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-5xl">
                छात्रवृत्ति ऑनलाइन आवेदन
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100">
                पंजीकरण संख्या सत्यापित करें, विद्यार्थी एवं बैंक विवरण भरें और आवेदन जमा करने से पहले समीक्षा करें।
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-fit rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-bold backdrop-blur transition hover:bg-white/20"
            >
              <ArrowLeft className="mr-1 inline h-4 w-4" />
              Back
            </button>
          </div>
        </div>

        <nav aria-label="Scholarship application steps" className="mt-6 grid grid-cols-3 gap-2 rounded-2xl bg-white p-2 shadow-sm sm:max-w-2xl">
          <button type="button" onClick={() => setStep(1)} disabled={applicationSubmitted} className={stepClass(1)}>
            1. Student details
          </button>
          <button
            type="button"
            onClick={continueToBankDetails}
            disabled={!form.name || applicationSubmitted}
            className={`${stepClass(2)} disabled:cursor-not-allowed disabled:opacity-40`}
          >
            2. Bank details
          </button>
          <button
            type="button"
            onClick={() => setStep(3)}
            disabled={!form.name || step === 1 || applicationSubmitted}
            className={`${stepClass(3)} disabled:cursor-not-allowed disabled:opacity-40`}
          >
            3. Final preview
          </button>
        </nav>

        <form onSubmit={submit} className="mt-6">
          {step === 1 && (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
              <section
                id="scholarship-details"
                className="rounded-[2rem] border border-white/70 bg-white/90 p-6 shadow-xl shadow-slate-300/30 backdrop-blur sm:p-8"
              >
                <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">Step 01</p>
                    <h2 className="mt-1 text-2xl font-black text-slate-950">Student particulars</h2>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                    Secure form
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-sm font-bold sm:col-span-2">
                    Registration No.
                    <span className="flex gap-2">
                      <input
                        required
                        value={form.registration_no || ''}
                        onChange={(event) => handleRegistrationNoChange(event.target.value)}
                        className={inputClass}
                        placeholder="MDP-2026-MDP-001"
                      />
                      <button
                        type="button"
                        onClick={() => void lookup()}
                        disabled={verifying}
                        className="mt-1 shrink-0 rounded-xl bg-blue-600 px-4 font-bold text-white transition hover:bg-blue-700 disabled:opacity-50"
                      >
                        {verifying ? 'Checking…' : 'Verify'}
                      </button>
                    </span>
                  </label>

                  {studentFields.map(([key, label]) => (
                    <label className="text-sm font-bold" key={key}>
                      {label}
                      <input value={form[key] || ''} onChange={(event) => set(key, event.target.value)} readOnly={['name', 'father_name', 'mother_name', 'mobile', 'date_of_birth', 'gender', 'blocks.name', 'schools.name', 'classes.name'].includes(key)} className={inputClass} />
                    </label>
                  ))}
                  <label className="text-sm font-bold">Passport-size Photo<input type="file" accept="image/*" onChange={event => { const file = event.target.files?.[0]; if (file) setPhotoPreview(URL.createObjectURL(file)); }} className="mt-1 w-full rounded-xl border p-3 font-normal" /></label>

                  <label className="text-sm font-bold">
                    Session
                    <input
                      value={form.scholarship_session || ''}
                      onChange={(event) => set('scholarship_session', event.target.value)}
                      className={inputClass}
                    />
                  </label>
                </div>

                {status && (
                  <p
                    role="status"
                    className={`mt-5 rounded-xl p-4 text-sm font-semibold ${
                      status.includes('verified') || status.includes('success')
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {status.includes('verified') || status.includes('success') ? (
                      <CheckCircle2 className="mr-2 inline h-4 w-4" />
                    ) : null}
                    {status}
                  </p>
                )}
              </section>

              <aside className="rounded-[2rem] border border-white/80 bg-white/80 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.10)] backdrop-blur-xl">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">Step 01</p>
                <h3 className="mt-1 text-xl font-black text-slate-950">Verify student</h3>
                <p className="mt-4 text-sm leading-6 text-slate-600">
                  आवेदन आगे बढ़ाने के लिए पंजीकरण संख्या सत्यापित करें। विद्यार्थी का विवरण पंजीकरण रिकॉर्ड से स्वतः आएगा।
                </p>
                <button
                  type="button"
                  onClick={continueToBankDetails}
                  disabled={!form.name || applicationSubmitted}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-950 px-4 py-4 font-bold text-white shadow-lg transition hover:-translate-y-1 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Bank details पर जाएँ
                  <ArrowRight className="h-4 w-4" />
                </button>
              </aside>
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
              <section
                id="bank-details"
                className="rounded-[2rem] border border-white/70 bg-white/90 p-6 shadow-xl shadow-slate-300/30 backdrop-blur sm:p-8"
              >
                <div className="mb-6 border-b border-slate-100 pb-5">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">Step 02</p>
                  <h2 className="mt-1 text-2xl font-black text-slate-950">Bank particulars</h2>
                  <p className="mt-2 text-sm text-slate-500">छात्रवृत्ति भुगतान के लिए बैंक विवरण भरें।</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {bankFields.map(([key, label]) => (
                    <label className="text-sm font-bold" key={key}>
                      {label}
                      <input
                        value={form[key] || ''}
                        onChange={(event) => set(key, event.target.value)}
                        className={inputClass}
                      />
                    </label>
                  ))}
                </div>
              </section>

              <aside className="rounded-[2rem] border border-blue-200 bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.10)]">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">Step 02</p>
                <h3 className="mt-1 text-xl font-black text-slate-950">Bank details</h3>
                <p className="mt-4 text-sm leading-6 text-slate-600">
                  बैंक खाते का नाम और विवरण सही भरें। अंतिम पेज पर आवेदन जमा करने से पहले सभी जानकारी देख लें।
                </p>
              </aside>

              <div className="flex flex-wrap justify-between gap-3 lg:col-span-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  <ArrowLeft className="mr-1 inline h-4 w-4" />
                  Student details
                </button>
                <button
                  type="button"
                  onClick={continueToPreview}
                  className="rounded-xl bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-950 px-5 py-3 font-bold text-white shadow-lg transition hover:-translate-y-0.5"
                >
                  Final preview
                  <ArrowRight className="ml-2 inline h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <div className="mx-auto flex min-h-[297mm] w-full max-w-[210mm] flex-col border border-slate-200 bg-white p-6 shadow-xl sm:p-[18mm]">
                <div className="border-b-2 border-slate-900 pb-5 text-center">
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-800">BSEDRC · Bihar</p>
                  <h2 className="mt-3 text-2xl font-black text-slate-950">छात्रवृत्ति आवेदन पत्र</h2>
                  <p className="mt-2 text-sm font-semibold text-slate-600">
                    Scholarship Application · सत्र {valueFor('scholarship_session')}
                  </p>
                  <p className="mt-3 inline-flex rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-amber-800">
                    अंतिम जमा से पहले पूर्वावलोकन
                  </p>
                </div>

                <div className="mt-8">
                  <h3 className="border-b border-slate-300 pb-2 text-sm font-black uppercase tracking-wide text-slate-800">
                    विद्यार्थी विवरण
                  </h3>
                  <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                    <div className="col-span-2">
                      <dt className="text-xs font-semibold text-slate-500">Registration No.</dt>
                      <dd className="mt-1 font-bold text-slate-900">{valueFor('registration_no')}</dd>
                    </div>
                    <div className="col-span-2 flex justify-end">
                      {photoPreview ? <img src={photoPreview} alt="Passport size student" className="h-32 w-24 rounded-xl border border-slate-300 object-cover shadow-sm" /> : <span className="text-xs text-slate-400">Passport photo not uploaded</span>}
                    </div>
                    {studentFields.map(([key, label]) => (
                      <div key={key}>
                        <dt className="text-xs font-semibold text-slate-500">{label}</dt>
                        <dd className="mt-1 border-b border-dotted border-slate-300 pb-1 font-bold text-slate-900">
                          {valueFor(key)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="mt-8">
                  <h3 className="border-b border-slate-300 pb-2 text-sm font-black uppercase tracking-wide text-slate-800">
                    बैंक विवरण
                  </h3>
                  <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                    {bankFields.map(([key, label]) => (
                      <div key={key}>
                        <dt className="text-xs font-semibold text-slate-500">{label}</dt>
                        <dd className="mt-1 border-b border-dotted border-slate-300 pb-1 font-bold text-slate-900">
                          {valueFor(key)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                  <h3 className="font-black text-slate-900">घोषणा</h3>
                  <p className="mt-2">
                    मैं पुष्टि करता/करती हूँ कि इस आवेदन में दिए गए विवरण मेरी जानकारी के अनुसार सही हैं।
                    छात्रवृत्ति हेतु पात्रता और चयन परीक्षा के नियमों के अधीन होगा।
                  </p>
                </div>

                <label className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-slate-700"><input type="checkbox" checked={announcementAccepted} onChange={event => setAnnouncementAccepted(event.target.checked)} className="mt-1 h-5 w-5 accent-blue-600" />I confirm that the above information is correct and I accept the scholarship announcement.</label><div className="mt-6 text-xs font-semibold text-slate-600">Date: {currentDate}</div></div>
              </div>
            )}

              {status && (
                <p
                  role="status"
                  className={`mx-auto mt-5 max-w-[210mm] rounded-xl p-4 text-sm font-semibold ${
                    applicationSubmitted
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {status}
                </p>
              )}

              <div className={step === 3 ? "mx-auto mt-6 flex max-w-[210mm] flex-wrap justify-between gap-3" : "hidden"}>
                <div className="w-full rounded-xl border border-blue-200 bg-blue-50 p-4">
                  <p className="text-sm font-bold text-slate-800">Payment Method</p>
                  <div className="mt-2 flex gap-4 text-sm font-semibold">
                    <label><input type="radio" checked={paymentMethod === 'ONLINE'} onChange={() => setPaymentMethod('ONLINE')} /> Online</label>
                    <label><input type="radio" checked={paymentMethod === 'CASH'} onChange={() => setPaymentMethod('CASH')} /> Cash Payment</label>
                  </div>
                  {paymentMethod === 'CASH' && <p className="mt-2 text-xs text-amber-700">Cash payment admin verification के बाद ही paid माना जाएगा।</p>}
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={applicationSubmitted}
                  className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ArrowLeft className="mr-1 inline h-4 w-4" />
                  Bank details
                </button>
                <button
                  type="submit"
                  disabled={busy || !form.name || !announcementAccepted || applicationSubmitted}
                  className="rounded-xl bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-950 px-6 py-3 font-bold text-white shadow-lg transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {busy ? 'Submitting…' : applicationSubmitted ? 'Application Submitted' : 'Submit Application'}
                </button>
              </div>
        </form>
      </div>
    </section>
  );
};
