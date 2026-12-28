import React, { useEffect, useState } from 'react';
import { X, CreditCard, ShieldCheck, CheckCircle2, AlertTriangle, ArrowRight, Printer, Download, Clock } from 'lucide-react';
import { api, apiFetch } from '../services/api';
import { BSEDRCLogo } from './BSEDRCLogo';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  lang: 'hi' | 'en';
  defaultService?: string;
  defaultRollCode?: string;
  defaultRollNo?: string;
}

interface ScholarshipReceiptLookup {
  registration_no: string;
  student_name: string;
  scholarship_session: string;
  receipt_no: string;
  fee_amount_paise: number;
  payment_method: string;
  paid_at: string;
}

export const PaymentModal: React.FC<Props> = ({
  isOpen,
  onClose,
  lang,
  defaultService = 'STUDENT_REGISTRATION',
  defaultRollCode = '',
  defaultRollNo = '',
}) => {
  const [serviceType, setServiceType] = useState(defaultService);
  const [customerName, setCustomerName] = useState('प्रिया शर्मा');
  const [customerPhone, setCustomerPhone] = useState('9835012345');
  const [customerEmail, setCustomerEmail] = useState('student@bsedrc.in');
  const [rollCode, setRollCode] = useState(defaultRollCode);
  const [rollNo, setRollNo] = useState(defaultRollNo);
  const [registrationFee, setRegistrationFee] = useState(500);
  const [scholarshipFee, setScholarshipFee] = useState(0);
  const [registrationNo, setRegistrationNo] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [blockId, setBlockId] = useState('');
  const [districts, setDistricts] = useState<any[]>([]);
  const [blocks, setBlocks] = useState<any[]>([]);
  const [studentInfo, setStudentInfo] = useState<any>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [paidScholarshipReceipt, setPaidScholarshipReceipt] = useState<ScholarshipReceiptLookup | null>(null);
  const [scholarshipReceiptLoading, setScholarshipReceiptLoading] = useState(false);

  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'form' | 'checkout' | 'success'>('form');
  const [orderData, setOrderData] = useState<any>(null);
  const [receiptData, setReceiptData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const feeMap: Record<string, { labelHi: string; labelEn: string; fee: number }> = {
    STUDENT_REGISTRATION: { labelHi: 'विद्यार्थी पंजीयन शुल्क (Registration Fee)', labelEn: 'Student Registration Fee', fee: 500 },
    SCHOLARSHIP_APPLICATION: { labelHi: 'छात्रवृत्ति आवेदन शुल्क (Scholarship Application Fee)', labelEn: 'Scholarship Application Fee', fee: 0 },
  };

  const feeForService = (key: string, fallbackFee: number) => {
    if (key === 'STUDENT_REGISTRATION') return registrationFee;
    if (key === 'SCHOLARSHIP_APPLICATION') return scholarshipFee;
    return fallbackFee;
  };
  const currentFee = feeForService(serviceType, feeMap[serviceType]?.fee ?? 500);

  useEffect(() => {
    if (!isOpen || serviceType !== 'STUDENT_REGISTRATION') return;
    apiFetch('/api/student-registration/fee', { cache: 'no-store' })
      .then((response) => response.json())
      .then((result) => {
        const fee = Number(result.data?.fee_amount_rupees);
        if (result.success && Number.isFinite(fee) && fee > 0) setRegistrationFee(fee);
      })
      .catch(() => {});
  }, [isOpen, serviceType]);

  useEffect(() => {
    if (!isOpen || serviceType !== 'SCHOLARSHIP_APPLICATION') return;
    apiFetch('/api/scholarship/fee', { cache: 'no-store' }).then((response) => response.json()).then((result) => {
      const amount = Number(result.data?.fee_amount_rupees);
      if (result.success && Number.isFinite(amount)) setScholarshipFee(amount);
    }).catch(() => {});
  }, [isOpen, serviceType]);

  useEffect(() => {
    if (!isOpen || document.getElementById('razorpay-checkout-js')) return;
    const script = document.createElement('script');
    script.id = 'razorpay-checkout-js';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    api.getDistricts().then(setDistricts).catch(() => setDistricts([]));
  }, [isOpen]);

  useEffect(() => {
    setBlockId('');
    if (!districtId) {
      setBlocks([]);
      return;
    }
    api.getBlocks(districtId).then(setBlocks).catch(() => setBlocks([]));
  }, [districtId]);

  useEffect(() => {
    if (!registrationNo.trim() || !districtId || !blockId) {
      setStudentInfo(null);
      return;
    }
    const timer = window.setTimeout(async () => {
      setLookupLoading(true);
      setError(null);
      try {
        const response = await apiFetch('/api/student-registration/status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ registration_no: registrationNo.trim(), district_id: districtId, block_id: blockId }),
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || 'Registration not found');
        setStudentInfo(result.data);
      } catch (lookupError) {
        setStudentInfo(null);
        setError(lookupError instanceof Error ? lookupError.message : 'Registration not found');
      } finally {
        setLookupLoading(false);
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [registrationNo, districtId, blockId]);

  if (!isOpen) return null;

  const findPaidScholarshipReceipt = async () => {
    const response = await apiFetch(
      `/api/scholarship/receipt?registration_no=${encodeURIComponent(registrationNo.trim())}&scholarship_session=2026-27`,
      { cache: 'no-store' },
    );
    if (response.status === 404) return null;
    const result = await response.json() as {
      success?: boolean;
      message?: string;
      data?: ScholarshipReceiptLookup;
    };
    if (!response.ok || !result.success || !result.data) {
      throw new Error(result.message || 'छात्रवृत्ति भुगतान स्थिति नहीं देखी जा सकी।');
    }
    return result.data;
  };

  const checkScholarshipPayment = async () => {
    if (!registrationNo.trim()) {
      setError('पहले Registration No. दर्ज करें।');
      return;
    }
    setScholarshipReceiptLoading(true);
    setError(null);
    try {
      setPaidScholarshipReceipt(await findPaidScholarshipReceipt());
    } catch (receiptError) {
      setError(receiptError instanceof Error ? receiptError.message : 'छात्रवृत्ति भुगतान स्थिति नहीं देखी जा सकी।');
    } finally {
      setScholarshipReceiptLoading(false);
    }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (!studentInfo) throw new Error('पहले valid registration details load करें');
      const isScholarshipPayment = serviceType === 'SCHOLARSHIP_APPLICATION';
      if (isScholarshipPayment) {
        const paidReceipt = await findPaidScholarshipReceipt();
        if (paidReceipt) {
          setPaidScholarshipReceipt(paidReceipt);
          return;
        }
      }
      const paymentRoute = isScholarshipPayment ? '/api/scholarship/payments' : '/api/student-registration/payments';
      const response = await apiFetch(`${paymentRoute}/order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          registration_no: registrationNo.trim(),
          district_id: districtId,
          block_id: blockId,
          ...(isScholarshipPayment ? { scholarship_session: '2026-27' } : {}),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Unable to create payment order');
      const order = { ...result.data, orderId: result.data.order_id, receiptNo: result.data.order_id };
      setOrderData(order);
      if (!window.Razorpay) throw new Error('Payment service is temporarily unavailable. Please try again.');
      const checkout = new window.Razorpay({
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: 'BSEDRC — Madhepura',
        description: isScholarshipPayment ? 'Scholarship Application Fee' : 'Student Registration Fee',
        order_id: order.order_id,
        prefill: { name: studentInfo.student_name, contact: studentInfo.mobile || '' },
        notes: { registration_no: registrationNo.trim() },
        theme: { color: '#0f172a' },
        handler: async (paymentResponse: Record<string, string>) => {
          try {
            const verifyResponse = await apiFetch(`${paymentRoute}/verify`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                registration_no: registrationNo.trim(),
                district_id: districtId,
                block_id: blockId,
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
              }),
            });
            const verifyResult = await verifyResponse.json();
            if (!verifyResponse.ok || !verifyResult.success) throw new Error(verifyResult.message || 'Payment verification failed');
            setReceiptData({
              orderId: order.order_id,
              paymentId: paymentResponse.razorpay_payment_id,
              amount: order.amount / 100,
              receiptNo: verifyResult.data?.receipt_no || order.order_id,
              service: isScholarshipPayment ? 'छात्रवृत्ति आवेदन शुल्क (Scholarship Application Fee)' : 'Student Registration Fee',
              customerName: studentInfo.student_name,
              customerPhone: studentInfo.mobile,
              date: new Date().toLocaleString('hi-IN'),
            });
            setStep('success');
          } catch (verifyError) {
            setError(verifyError instanceof Error ? verifyError.message : 'Payment verification failed');
          }
        },
      });
      checkout.open();
    } catch (err: any) {
      setError(err.message || 'ऑर्डर निर्माण में त्रुटि।');
    } finally {
      setLoading(false);
    }
  };

  const handleCompletePayment = async (simulatedSuccess: boolean) => {
    if (!simulatedSuccess) {
      setError('भुगतान रद्द कर दिया गया।');
      setStep('form');
      return;
    }

    setLoading(true);
    try {
      const simulatedPaymentId = `pay_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
      const verification = await api.verifyPayment({
        orderId: orderData.orderId,
        paymentId: simulatedPaymentId,
        signature: 'sandbox_sig_verified_mock',
      });

      setReceiptData({
        orderId: orderData.orderId,
        paymentId: simulatedPaymentId,
        amount: currentFee,
        receiptNo: orderData.receiptNo,
        service: feeMap[serviceType]?.labelHi,
        customerName,
        customerPhone,
        date: new Date().toLocaleString('hi-IN'),
      });
      setStep('success');
    } catch (err: any) {
      setError(err.message || 'भुगतान सत्यापन असफल।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BSEDRCLogo className="w-8 h-8" />
            <div>
              <h2 className="text-base font-bold">
                {lang === 'hi' ? 'ऑनलाइन शुल्क भुगतान' : 'Online Fee Payment'}
              </h2>
              <p className="text-[11px] text-slate-300">
                बिहार राज्य शैक्षिक विकास एवं अनुसंधान परिषद् · BSEDRC
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Form Details */}
        {step === 'form' && (
          <div className="p-6 space-y-4">
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <div>
                <strong>सुरक्षित सर्वर-साइड भुगतान:</strong> 256-बिट एन्क्रिप्शन और सुरक्षित चेकआउट द्वारा अधिकृत। कोई अतिरिक्त चार्ज नहीं।
              </div>
            </div>

            <form onSubmit={handleCreateOrder} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  सेवा / शुल्क श्रेणी (Service Type)
                </label>
                <select
                  value={serviceType}
                  onChange={(e) => {
                    setServiceType(e.target.value);
                    setPaidScholarshipReceipt(null);
                    setError(null);
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold"
                >
                  {Object.entries(feeMap).map(([key, item]) => (
                    <option key={key} value={key}>
                      {item.labelHi} — ₹{feeForService(key, item.fee)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="hidden grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    परीक्षार्थी / अभिभावक का नाम
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    मोबाइल नंबर
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              {false && <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    रोल कोड (वैकल्पिक)
                  </label>
                  <input
                    type="text"
                    value={rollCode}
                    onChange={(e) => setRollCode(e.target.value)}
                    placeholder="53001"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    रोल नंबर (वैकल्पिक)
                  </label>
                  <input
                    type="text"
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    placeholder="260012"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>}

              {/* Amount Display */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <span className="font-bold text-slate-700">कुल देय शुल्क:</span>
                <span className="font-mono text-xl font-black text-emerald-700">₹{currentFee}.00</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Registration No.</label>
                  <input type="text" value={registrationNo} onChange={(e) => { setRegistrationNo(e.target.value); setPaidScholarshipReceipt(null); }} placeholder="MPE-2026-MAD-001" className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">District</label>
                  <select value={districtId} onChange={(e) => setDistrictId(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
                    <option value="">Select district</option>
                    {districts.map((district) => <option key={district.id} value={district.id}>{district.nameHi || district.nameEn || district.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Block</label>
                  <select value={blockId} onChange={(e) => setBlockId(e.target.value)} disabled={!districtId} className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white disabled:bg-slate-100">
                    <option value="">Select block</option>
                    {blocks.map((block) => <option key={block.id} value={block.id}>{block.nameHi || block.nameEn || block.name}</option>)}
                  </select>
                </div>
              </div>

              {lookupLoading && <p className="text-xs text-blue-700">Registration details loading...</p>}
              {studentInfo && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950">
                  <div className="flex items-center gap-3">
                    {studentInfo.photo_url ? <img src={studentInfo.photo_url} alt="Student" className="h-14 w-14 rounded-lg object-cover" /> : null}
                    <div className="grid flex-1 grid-cols-2 gap-x-3 gap-y-1">
                      <strong>{studentInfo.student_name}</strong>
                      <span>Father: {studentInfo.father_name || '-'}</span>
                      <span>School: {studentInfo.school_name || '-'}</span>
                      <span>Class: {studentInfo.class_name || '-'}</span>
                    </div>
                  </div>
                </div>
              )}

              {serviceType === 'SCHOLARSHIP_APPLICATION' && registrationNo.trim() && (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => void checkScholarshipPayment()}
                    disabled={scholarshipReceiptLoading || loading}
                    className="rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-xs font-bold text-violet-800 disabled:opacity-50"
                  >
                    {scholarshipReceiptLoading ? 'भुगतान स्थिति जाँच रहे हैं…' : 'छात्रवृत्ति भुगतान स्थिति जाँचें'}
                  </button>
                  {paidScholarshipReceipt && (
                    <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                      छात्रवृत्ति शुल्क पहले ही जमा है। अब दोबारा भुगतान की आवश्यकता नहीं है।
                      <p className="mt-1">रसीद: <strong className="font-mono">{paidScholarshipReceipt.receipt_no}</strong> · माध्यम: {paidScholarshipReceipt.payment_method === 'CASH' ? 'नकद' : 'ऑनलाइन'}</p>
                    </div>
                  )}
                </div>
              )}

              {error && (
                <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || lookupLoading || !studentInfo || Boolean(paidScholarshipReceipt)}
                className="w-full py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <CreditCard className="w-4 h-4" />
                <span>{loading ? 'ऑर्डर जनरेट हो रहा...' : paidScholarshipReceipt ? 'शुल्क जमा है — भुगतान आवश्यक नहीं' : `₹${currentFee} का भुगतान आगे बढ़ाएं`}</span>
              </button>
            </form>
          </div>
        )}

        {/* Step 2: Checkout Simulation / Razorpay Modal */}
        {step === 'checkout' && orderData && (
          <div className="p-6 space-y-4">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Secure Checkout Gateway
              </span>
              <div className="text-2xl font-mono font-black text-slate-900">
                ₹{orderData.amount / 100}.00
              </div>
              <div className="text-xs text-slate-600">
                ऑर्डर ID: <span className="font-mono font-bold text-slate-800">{orderData.orderId}</span>
              </div>
              <div className="text-[11px] text-slate-500">
                रसीद संदर्भ: <span className="font-mono">{orderData.receiptNo}</span>
              </div>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
              💡 <strong>गेटवे मोड:</strong> {orderData.isSandbox ? 'सुरक्षित सैंडबॉक्स / टेस्ट मोड (सर्वर हस्ताक्षर स्वतः सत्यापित होगा)' : 'लाइव सुरक्षित गेटवे'}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => handleCompletePayment(false)}
                className="py-2.5 border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-xs rounded-xl cursor-pointer"
              >
                भुगतान रद्द करें
              </button>
              <button
                onClick={() => handleCompletePayment(true)}
                disabled={loading}
                className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{loading ? 'सत्यापित हो रहा...' : 'सफल भुगतान करें (Confirm)'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Success & Official Receipt */}
        {step === 'success' && receiptData && (
          <div className="p-6 space-y-4">
            <div className="p-5 bg-emerald-50 border-2 border-emerald-300 rounded-xl text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="text-base font-black text-emerald-950 uppercase">
                भुगतान सफल (Payment Verified)
              </h3>
              <p className="text-xs text-emerald-800">
                काउंसिल सर्वर पर लेनदेन सफलतापूर्वक दर्ज कर लिया गया है।
              </p>
            </div>

            {/* Official Transaction Receipt Slip */}
            <div id="payment-receipt" className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-2">
              <div className="flex justify-between pb-2 border-b border-slate-200">
                <span className="text-slate-500">रसीद संख्या (Receipt No):</span>
                <strong className="font-mono text-slate-900">{receiptData.receiptNo}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment ID:</span>
                <strong className="font-mono text-slate-900">{receiptData.paymentId}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">ऑर्डर ID:</span>
                <span className="font-mono text-slate-700">{receiptData.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">भुगतानकर्ता:</span>
                <strong className="text-slate-900">{receiptData.customerName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">सेवा का नाम:</span>
                <span className="text-slate-800">{receiptData.service}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200">
                <span className="font-bold text-slate-800">कुल प्राप्त राशि:</span>
                <strong className="font-mono text-base text-emerald-800">₹{receiptData.amount}.00</strong>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>प्रिंट रसीद</span>
              </button>
              <button
                onClick={() => {
                  setStep('form');
                  onClose();
                }}
                className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                पूर्ण करें
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
