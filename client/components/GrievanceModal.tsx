import React, { useState } from 'react';
import { X, MessageSquare, CheckCircle2, AlertTriangle, Send } from 'lucide-react';
import { api } from '../services/api';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  lang: 'hi' | 'en';
}

export const GrievanceModal: React.FC<Props> = ({ isOpen, onClose, lang }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('Madhepura');
  const [category, setCategory] = useState('Admit Card Issue');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [successTicket, setSuccessTicket] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.submitComplaint({
        name,
        phone,
        district,
        category,
        subject,
        description,
      });
      setSuccessTicket(res.data.ticketNo);
    } catch (err: any) {
      setError(err.message || 'शिकायत दर्ज करने में असमर्थ।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-base font-bold">
                {lang === 'hi' ? 'ऑनलाइन शिकायत निवारण एवं सहायता केंद्र' : 'Online Grievance Redressal Portal'}
              </h2>
              <p className="text-xs text-slate-300">
                BSEDRC Helpdesk & Complaint Tracking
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

        {/* Form Body */}
        <div className="p-6">
          {successTicket ? (
            <div className="text-center py-6 space-y-3">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                {lang === 'hi' ? 'आपकी शिकायत सफलतापूर्वक दर्ज कर ली गई है' : 'Complaint Registered Successfully'}
              </h3>
              <p className="text-xs text-slate-600">
                आपका सहायता टिकट क्रमांक:{' '}
                <strong className="font-mono text-sm text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {successTicket}
                </strong>
              </p>
              <p className="text-[11px] text-slate-500">
                हमारे नोडल अधिकारी द्वारा 48 कार्य घंटों के भीतर इसका समाधान किया जाएगा।
              </p>
              <button
                onClick={() => {
                  setSuccessTicket(null);
                  onClose();
                }}
                className="mt-4 px-6 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                बंद करें
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {lang === 'hi' ? 'आपका नाम' : 'Full Name'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="उदा. रमेश कुमार"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {lang === 'hi' ? 'मोबाइल नंबर' : 'Mobile Number'} *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {lang === 'hi' ? 'जिला (District)' : 'District'}
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  >
                    <option value="Madhepura">मधेपुरा (Madhepura)</option>
                    <option value="Saharsa">सहरसा (Saharsa)</option>
                    <option value="Supaul">सुपौल (Supaul)</option>
                    <option value="Patna">पटना (Patna)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {lang === 'hi' ? 'शिकायत श्रेणी (Category)' : 'Category'}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  >
                    <option value="Admit Card Issue">प्रवेश पत्र त्रुटि (Admit Card Issue)</option>
                    <option value="Marksheet Correction">अंकपत्र संशोधन (Marksheet Correction)</option>
                    <option value="Attendance Sync">उपस्थिति जिओ-फेंस (Attendance Sync)</option>
                    <option value="Online Payment / Honorarium">मानदेय / शुल्क समस्या</option>
                    <option value="Other">अन्य (General Inquiry)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  {lang === 'hi' ? 'विषय (Subject)' : 'Subject'} *
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="उदा. प्रवेश पत्र में नाम की वर्तनी संशोधन बाबत"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  {lang === 'hi' ? 'विस्तृत विवरण (Description)' : 'Detailed Description'} *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="कृपया समस्या का पूर्ण विवरण व रोल नंबर/कोड दर्ज करें..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                />
              </div>

              {error && (
                <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
              >
                <Send className="w-4 h-4" />
                <span>{loading ? 'दर्ज हो रहा है...' : 'शिकायत दर्ज करें (Submit Grievance)'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
