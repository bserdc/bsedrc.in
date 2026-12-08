import React, { useState } from 'react';
import { X, CreditCard, ShieldCheck, CheckCircle2, AlertTriangle, ArrowRight, Printer, Download, Clock } from 'lucide-react';
import { api } from '../services/api';
import { BSEDRCLogo } from './BSEDRCLogo';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  lang: 'hi' | 'en';
  defaultService?: string;
  defaultRollCode?: string;
  defaultRollNo?: string;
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

  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'form' | 'checkout' | 'success'>('form');
  const [orderData, setOrderData] = useState<any>(null);
  const [receiptData, setReceiptData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const feeMap: Record<string, { labelHi: string; labelEn: string; fee: number }> = {
    STUDENT_REGISTRATION: { labelHi: 'विद्यार्थी पंजीयन शुल्क (Registration Fee)', labelEn: 'Student Registration Fee', fee: 500 },
    EXAM_FEE: { labelHi: 'वार्षिक परीक्षा प्रपत्र शुल्क (Examination Fee)', labelEn: 'Annual Examination Fee', fee: 750 },
    CERTIFICATE_VERIFICATION: { labelHi: 'डिजिटल प्रमाणपत्र सत्यापन शुल्क (Verification Fee)', labelEn: 'Certificate Verification Fee', fee: 250 },
    REVALUATION: { labelHi: 'उत्तरपुस्तिका स्क्रूटनी / पुनर्मूल्यांकन (Revaluation)', labelEn: 'Scrutiny / Revaluation Fee', fee: 300 },
  };

  const currentFee = feeMap[serviceType]?.fee || 500;

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const order = await api.createPaymentOrder({
        serviceType,
        amount: currentFee,
        customerName,
        customerPhone,
        customerEmail,
        rollCode,
        rollNo,
      });
      setOrderData(order);
      setStep('checkout');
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
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold"
                >
                  {Object.entries(feeMap).map(([key, item]) => (
                    <option key={key} value={key}>
                      {item.labelHi} — ₹{item.fee}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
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

              <div className="grid grid-cols-2 gap-3">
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
              </div>

              {/* Amount Display */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <span className="font-bold text-slate-700">कुल देय शुल्क:</span>
                <span className="font-mono text-xl font-black text-emerald-700">₹{currentFee}.00</span>
              </div>

              {error && (
                <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <CreditCard className="w-4 h-4" />
                <span>{loading ? 'ऑर्डर जनरेट हो रहा...' : `₹${currentFee} का भुगतान आगे बढ़ाएं`}</span>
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
