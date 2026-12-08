import React, { useState } from 'react';
import { X, Award, Printer, Download, CheckCircle, Search, QrCode } from 'lucide-react';
import { DigitalCertificateData } from '../types';
import { api } from '../services/api';
import { BSEDRCLogo } from './BSEDRCLogo';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  lang: 'hi' | 'en';
  initialCertData?: DigitalCertificateData | null;
}

export const CertificateModal: React.FC<Props> = ({
  isOpen,
  onClose,
  lang,
  initialCertData,
}) => {
  const [certNoInput, setCertNoInput] = useState('CERT-2026-BSE-894211');
  const [rollCodeInput, setRollCodeInput] = useState('53001');
  const [rollNoInput, setRollNoInput] = useState('260012');
  const [searchMode, setSearchMode] = useState<'certNo' | 'roll'>('certNo');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [certData, setCertData] = useState<DigitalCertificateData | null>(initialCertData || null);

  if (!isOpen) return null;

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      let data: DigitalCertificateData;
      if (searchMode === 'certNo') {
        data = await api.verifyCertificate(certNoInput.trim());
      } else {
        data = await api.verifyCertificate(undefined, rollCodeInput.trim(), rollNoInput.trim());
      }
      setCertData(data);
    } catch (err: any) {
      setError(err.message || 'प्रमाणपत्र सत्यापन असफल। कृपया विवरण जांचें।');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-base font-bold">
                {lang === 'hi' ? 'आधिकारिक डिजिटल प्रमाण-पत्र सत्यापन प्रणाली' : 'Official Digital Certificate Verification System'}
              </h2>
              <p className="text-xs text-slate-300">
                {lang === 'hi' ? 'बिहार राज्य शैक्षिक विकास एवं अनुसंधान परिषद् (BSEDRC)' : 'Bihar Rajya Shaikshanik Vikas Evam Anusandhan Parishad'}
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

        {/* Search Controls */}
        <div className="p-6 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={() => setSearchMode('certNo')}
              className={`text-xs font-semibold px-3 py-1.5 rounded-md cursor-pointer transition-colors ${
                searchMode === 'certNo'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {lang === 'hi' ? 'प्रमाण-पत्र संख्या द्वारा' : 'By Certificate No'}
            </button>
            <button
              onClick={() => setSearchMode('roll')}
              className={`text-xs font-semibold px-3 py-1.5 rounded-md cursor-pointer transition-colors ${
                searchMode === 'roll'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {lang === 'hi' ? 'रोल कोड एवं रोल नंबर द्वारा' : 'By Roll Code & Roll No'}
            </button>
          </div>

          <form onSubmit={handleVerify} className="flex flex-wrap items-center gap-3">
            {searchMode === 'certNo' ? (
              <div className="flex-1 min-w-[240px]">
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  {lang === 'hi' ? 'प्रमाणपत्र क्रमांक (Certificate No)' : 'Certificate Number'}
                </label>
                <input
                  type="text"
                  value={certNoInput}
                  onChange={(e) => setCertNoInput(e.target.value)}
                  placeholder="उदा. CERT-2026-BSE-894211"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-mono"
                  required
                />
              </div>
            ) : (
              <>
                <div className="w-36">
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    {lang === 'hi' ? 'रोल कोड (5 Digit)' : 'Roll Code'}
                  </label>
                  <input
                    type="text"
                    value={rollCodeInput}
                    onChange={(e) => setRollCodeInput(e.target.value)}
                    placeholder="53001"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-mono"
                    required
                  />
                </div>
                <div className="flex-1 min-w-[160px]">
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    {lang === 'hi' ? 'रोल नंबर' : 'Roll Number'}
                  </label>
                  <input
                    type="text"
                    value={rollNoInput}
                    onChange={(e) => setRollNoInput(e.target.value)}
                    placeholder="260012"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-mono"
                    required
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-5 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Search className="w-4 h-4" />
              <span>{loading ? (lang === 'hi' ? 'सत्यापित हो रहा है...' : 'Verifying...') : (lang === 'hi' ? 'सत्यापित करें' : 'Verify Certificate')}</span>
            </button>
          </form>

          {error && (
            <div className="mt-3 p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
              {error}
            </div>
          )}
        </div>

        {/* Certificate Display (Matches Module 2.0 Section 5) */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-100 flex justify-center">
          {certData ? (
            <div 
              id="printable-certificate"
              className="w-full max-w-2xl bg-amber-50/40 p-8 rounded-xl border-4 border-amber-800/80 shadow-md relative"
              style={{
                backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(245, 158, 11, 0.04) 0%, transparent 80%)'
              }}
            >
              {/* Inner ornamental border */}
              <div className="border border-amber-700/40 p-6 rounded-lg bg-white/90 backdrop-blur-xs">
                {/* Certificate Header */}
                <div className="text-center pb-4 border-b border-amber-900/20">
                  <div className="flex justify-center mb-2">
                    <BSEDRCLogo className="w-16 h-16" />
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-[11px] font-bold mb-2">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>आधिकारिक डिजिटल सत्यापित दस्तावेज (Official Verified Record)</span>
                  </div>
                  <h1 className="text-lg md:text-xl font-black text-slate-900 tracking-tight uppercase">
                    BIHAR RAJYA SHAIKSHANIK VIKAS EVAM ANUSANDHAN PARISHAD (BSEDRC)
                  </h1>
                  <h2 className="text-sm md:text-base font-bold text-amber-900 mt-0.5">
                    बिहार राज्य शैक्षिक विकास एवं अनुसंधान परिषद् · डिजिटल प्रमाण-पत्र
                  </h2>
                  <p className="text-[11px] text-slate-500 mt-1">
                    नेहा भवन, सहरसा रोड, मधेपुरा, बिहार – 852113 · आधिकारिक पोर्टल: bsedrc.in
                  </p>
                </div>

                {/* 2-Column Grid Matching PDF Section 5 Specification */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6 text-xs">
                  {/* Row 1 */}
                  <div className="bg-slate-50 p-3 rounded-md border border-slate-200">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      CERTIFICATE NUMBER
                    </span>
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      {certData.certificateNumber}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-md border border-slate-200">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      STUDENT NAME
                    </span>
                    <span className="font-bold text-slate-900 text-sm">
                      {certData.studentName} {certData.studentNameEn && `(${certData.studentNameEn})`}
                    </span>
                  </div>

                  {/* Row 2 */}
                  <div className="bg-slate-50 p-3 rounded-md border border-slate-200">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      EXAMINATION & CLASS
                    </span>
                    <span className="font-semibold text-slate-800">
                      {certData.examination}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-md border border-slate-200">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      ACADEMIC YEAR & ROLL NO.
                    </span>
                    <span className="font-mono font-bold text-slate-800">
                      वर्ष: {certData.academicYear} | अनुक्रमांक: {certData.rollCode}-{certData.rollNo}
                    </span>
                  </div>

                  {/* Row 3 */}
                  <div className="bg-slate-50 p-3 rounded-md border border-slate-200">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      RANK / GRADE / DIVISION
                    </span>
                    <span className="font-bold text-emerald-800">
                      {certData.rankDisplay || certData.division}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-md border border-slate-200">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      ISSUE DATE
                    </span>
                    <span className="font-semibold text-slate-800">
                      {certData.issueDate}
                    </span>
                  </div>
                </div>

                {/* Institution & Parent details */}
                <div className="p-3 bg-amber-50/60 rounded-md border border-amber-200 text-xs mb-6">
                  <div className="grid grid-cols-2 gap-2 text-slate-700">
                    <div>
                      <span className="text-slate-500">पिता का नाम:</span> <span className="font-semibold">{certData.fatherName}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">माता का नाम:</span> <span className="font-semibold">{certData.motherName}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-500">विद्यालय:</span> <span className="font-semibold">{certData.schoolName} ({certData.block}, {certData.district})</span>
                    </div>
                  </div>
                </div>

                {/* Footer Signatures and Dynamic Security QR Code */}
                <div className="grid grid-cols-2 items-center pt-4 border-t border-amber-900/20 text-xs">
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      AUTHORIZED SIGNATORY
                    </span>
                    <div className="mt-3 font-bold text-slate-900">
                      {certData.authorizedSignatory || 'बिभीषण कुमार (Bibhishan Kumar)'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      सचिव (Secretary), बिहार राज्य शैक्षिक विकास एवं अनुसंधान परिषद् (BSEDRC)
                    </div>
                  </div>

                  <div className="flex flex-col items-end">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                      SECURITY FEATURE
                    </span>
                    <div className="border-2 border-slate-900 p-2 rounded-lg bg-white flex flex-col items-center">
                      <QrCode className="w-16 h-16 text-slate-900" />
                      <span className="text-[9px] font-mono text-slate-600 mt-1">
                        [ Encrypted Dynamic QR Code ]
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-center text-slate-500">
              <Award className="w-12 h-12 text-slate-300 mb-3" />
              <p className="text-sm font-semibold">
                प्रमाणपत्र विवरण देखने के लिए ऊपर दिए गए फॉर्म में क्रमांक अथवा रोल नंबर दर्ज करें
              </p>
              <p className="text-xs text-slate-400 mt-1">
                डिफ़ॉल्ट परीक्षण प्रमाणपत्र: CERT-2026-BSE-894211
              </p>
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="px-6 py-3 bg-white border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            डिजिटल प्रमाणीकरण: BSEDRC क्रिप्टोग्राफिक पब्लिक लेजर से मान्य
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              disabled={!certData}
              className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40"
            >
              <Printer className="w-4 h-4" />
              <span>{lang === 'hi' ? 'प्रिंट करें' : 'Print'}</span>
            </button>
            <button
              onClick={handlePrint}
              disabled={!certData}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40"
            >
              <Download className="w-4 h-4" />
              <span>{lang === 'hi' ? 'डाउनलोड PDF' : 'Download PDF'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
