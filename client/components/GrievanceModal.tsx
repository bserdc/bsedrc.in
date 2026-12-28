import React, { useEffect, useRef, useState } from 'react';
import { X, MessageSquare, CheckCircle2, AlertTriangle, Send, Paperclip } from 'lucide-react';
import { api } from '../services/api';
import type { BlockItem } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  lang: 'hi' | 'en';
}

export const GrievanceModal: React.FC<Props> = ({ isOpen, onClose, lang }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('Madhepura');
  const [registrationNo, setRegistrationNo] = useState('');
  const [blockId, setBlockId] = useState('');
  const [blocks, setBlocks] = useState<BlockItem[]>([]);
  const [category, setCategory] = useState('Registration Card');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [successTicket, setSuccessTicket] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const attachmentInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    api.getBlocks()
      .then(items => {
        if (!Array.isArray(items)) throw new Error('Unable to load block options.');
        if (active) setBlocks(items);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Unable to load block options. Please try again.');
      });
    return () => { active = false; };
  }, [isOpen]);

  if (!isOpen) return null;

  const districtBlocks = blocks.filter(block => block.districtName.toLowerCase() === district.toLowerCase());
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.submitComplaint({
        name,
        phone,
        district,
        registrationNo: registrationNo.trim() || undefined,
        block: districtBlocks.find(block => block.id === blockId)?.nameEn || '',
        category,
        subject,
        description,
        attachment: attachment || undefined,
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
                    onChange={(e) => { setDistrict(e.target.value); setBlockId(''); }}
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
                    <option value="Registration Card">पंजीकरण कार्ड (Registration Card)</option>
                    <option value="Scholarship Form">छात्रवृत्ति फॉर्म (Scholarship Form)</option>
                    <option value="Admit Card">प्रवेश पत्र (Admit Card)</option>
                    <option value="Exam">परीक्षा (Exam)</option>
                    <option value="Result">परिणाम (Result)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {lang === 'hi' ? 'पंजीकरण नंबर (वैकल्पिक)' : 'Registration No. (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={registrationNo}
                    onChange={(e) => setRegistrationNo(e.target.value)}
                    placeholder={lang === 'hi' ? 'पंजीकरण नंबर' : 'Registration number'}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    {lang === 'hi' ? 'प्रखंड (Block)' : 'Block'} *
                  </label>
                  <select
                    required
                    value={blockId}
                    onChange={(e) => setBlockId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                  >
                    <option value="">{lang === 'hi' ? 'प्रखंड चुनें' : 'Select Block'}</option>
                    {districtBlocks.map(block => <option key={block.id} value={block.id}>{block.nameEn || block.nameHi}</option>)}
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

              <div>
                <input
                  ref={attachmentInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0] || null;
                    if (file && file.size > 5 * 1024 * 1024) {
                      setAttachment(null);
                      event.target.value = '';
                      setError('फ़ाइल 5 MB से बड़ी नहीं होनी चाहिए।');
                      return;
                    }
                    setAttachment(file);
                    setError(null);
                  }}
                />
                <button
                  type="button"
                  onClick={() => attachmentInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Paperclip className="h-4 w-4" />
                  {lang === 'hi' ? 'दस्तावेज़ जोड़ें' : 'Attach Document'}
                </button>
                <span className="ml-2 text-[11px] text-slate-500">PDF, JPG या PNG · अधिकतम 5 MB</span>
                {attachment && (
                  <div className="mt-2 flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
                    <span className="min-w-0 truncate">{attachment.name} · {(attachment.size / (1024 * 1024)).toFixed(2)} MB</span>
                    <button
                      type="button"
                      onClick={() => {
                        setAttachment(null);
                        if (attachmentInputRef.current) attachmentInputRef.current.value = '';
                      }}
                      className="shrink-0 font-bold text-red-600 hover:text-red-700"
                    >
                      हटाएँ
                    </button>
                  </div>
                )}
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
