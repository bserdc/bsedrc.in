import React, { useEffect, useState } from 'react';
import { X, Search, FileText, Printer, Download, Award, CheckCircle2 } from 'lucide-react';
import { StudentResultItem } from '../types';
import { api } from '../services/api';
import { BSEDRCLogo } from './BSEDRCLogo';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  lang: 'hi' | 'en';
  onOpenCert?: (certNo: string) => void;
  initialRegistrationNo?: string;
  initialRollNo?: string;
}

export const ResultModal: React.FC<Props> = ({
  isOpen,
  onClose,
  lang,
  onOpenCert,
  initialRegistrationNo,
  initialRollNo,
}) => {
  const [registrationNo, setRegistrationNo] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<StudentResultItem | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setRegistrationNo(initialRegistrationNo || '');
    setRollNo(initialRollNo || '');
    setResult(null);
    setError(null);
  }, [isOpen, initialRegistrationNo, initialRollNo]);

  if (!isOpen) return null;

  const handleSearch = async (
    e?: React.FormEvent,
    searchRegistrationNo = registrationNo,
    searchRollNo = rollNo,
  ) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await api.searchResult(searchRegistrationNo.trim(), searchRollNo.trim());
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'परिणाम नहीं मिला। कृपया रोल कोड और रोल नंबर जांचें।');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gradient-to-br from-slate-950/90 via-blue-950/85 to-indigo-900/90 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-[794px] w-full shadow-[0_25px_80px_rgba(15,23,42,0.22)] border border-blue-100 overflow-hidden flex flex-col max-h-[95vh] ring-1 ring-white/70 print:max-w-none print:rounded-none print:shadow-none">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-base font-bold">
                {lang === 'hi' ? 'परीक्षा परिणाम एवं ऑनलाइन अंक-तालिका (Marksheet)' : 'Online Examination Result & Marksheet'}
              </h2>
              <p className="text-xs text-slate-300">
                बिहार राज्य शैक्षिक विकास एवं अनुसंधान परिषद् (BSEDRC)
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

        {/* Search Bar */}
        <div className="p-6 bg-slate-50 border-b border-slate-200">
          <form onSubmit={handleSearch} className="flex flex-wrap items-end gap-3">
            <div className="w-40">
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                {lang === 'hi' ? 'पंजीकरण संख्या (Registration No.)' : 'Registration No.'}
              </label>
              <input
                type="text"
                value={registrationNo}
                onChange={(e) => setRegistrationNo(e.target.value)}
                placeholder="BSE-2026-APP-894211"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-mono"
                required
              />
            </div>
            <div className="w-48">
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                {lang === 'hi' ? 'रोल नंबर (Roll Number)' : 'Roll Number'}
              </label>
              <input
                type="text"
                value={rollNo}
                onChange={(e) => setRollNo(e.target.value)}
                placeholder="260012"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-mono"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Search className="w-4 h-4" />
              <span>{loading ? (lang === 'hi' ? 'खोज रहे हैं...' : 'Searching...') : (lang === 'hi' ? 'परिणाम देखें' : 'View Result')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const sampleRegistrationNo = 'BSE-2026-APP-894211';
                const sampleRollNo = '260012';
                setRegistrationNo(sampleRegistrationNo);
                setRollNo(sampleRollNo);
                void handleSearch(undefined, sampleRegistrationNo, sampleRollNo);
              }}
              className="px-3 py-2 text-xs text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg border border-amber-200 cursor-pointer font-medium"
            >
              Load sample result (Registration: BSE-2026-APP-894211)
            </button>
          </form>

          {error && (
            <div className="mt-3 p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
              {error}
            </div>
          )}
        </div>

        {/* Result Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-white">
          {result ? (
            <div className="mx-auto w-full max-w-[560px] space-y-4 bg-white p-3">
              {/* Marksheet Header */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="text-center pb-3 border-b border-slate-200">
                  <div className="flex justify-center mb-2">
                    <BSEDRCLogo className="w-12 h-12" />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 uppercase">
                    BIHAR RAJYA SHAIKSHANIK VIKAS EVAM ANUSANDHAN PARISHAD (BSEDRC)
                  </h3>
                  <p className="text-xs font-bold text-amber-900">
                    बिहार राज्य शैक्षिक विकास एवं अनुसंधान परिषद् · ऑनलाइन अंकपत्र
                  </p>
                  <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
                    कार्यालय: नेहा भवन, सहरसा रोड, मधेपुरा, बिहार – 852113 · {result.examTitle}
                  </p>
                </div>

                {/* Candidate & Institution Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2 gap-x-6 text-xs text-slate-700 pt-3">
                  <div>
                    <span className="text-slate-400">विद्यार्थी का नाम:</span>{' '}
                    <strong className="text-slate-900">{result.studentNameHi}{result.studentNameEn && result.studentNameEn !== result.studentNameHi ? ` (${result.studentNameEn})` : ''}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">पंजीकरण संख्या:</span>{' '}
                    <span className="font-mono font-bold text-slate-900">{result.applicationNo || '-'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">क्रमांक संख्या:</span>{' '}
                    <span className="font-mono font-bold text-slate-900">{result.rollNo || '-'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">पिता का नाम:</span>{' '}
                    <span className="font-semibold text-slate-800">{result.fatherName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">माता का नाम:</span>{' '}
                    <span className="font-semibold text-slate-800">{result.motherName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">विद्यालय:</span>{' '}
                    <span className="font-semibold text-slate-800">{result.schoolName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">प्रखंड / जिला:</span>{' '}
                    <span className="font-semibold text-slate-800">{result.blockName}, {result.districtName}</span>
                  </div>
                </div>
              </div>

              {/* Subject-Wise Marks Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200"><tr><th className="py-2.5 px-3">कुल प्राप्तांक</th><th className="py-2.5 px-3 text-right">पूर्णांक</th><th className="py-2.5 px-3 text-right">प्रतिशत</th></tr></thead>
                  <tbody><tr><td className="py-3 px-3 font-bold">{result.totalObtained}</td><td className="py-3 px-3 text-right">{result.totalMax}</td><td className="py-3 px-3 text-right font-bold text-emerald-700">{result.percentage}%</td></tr></tbody>
                </table>
              </div>
              <div className="hidden border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">कोड</th>
                      <th className="py-2.5 px-3">विषय का नाम (Subject Name)</th>
                      <th className="py-2.5 px-3 text-right">सैद्धांतिक (Theory)</th>
                      <th className="py-2.5 px-3 text-right">प्रायोगिक (Practical)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {result.subjects.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-4 px-3 text-center text-slate-500">
                          विषयवार अंक उपलब्ध नहीं हैं।
                        </td>
                      </tr>
                    )}
                    {result.subjects.map((sub) => (
                      <tr key={sub.code} className="hover:bg-slate-50">
                        <td className="py-2 px-3 font-mono text-slate-500">{sub.code}</td>
                        <td className="py-2 px-3 font-semibold text-slate-900">{sub.nameHi}</td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">{sub.theory}/{sub.theoryMax}</td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">
                          {sub.practicalMax > 0 ? `${sub.practical}/${sub.practicalMax}` : '-'}
                        </td>
                        <td className="hidden py-2 px-3 text-right font-mono font-bold text-slate-900 tabular-nums">
                          {sub.total}
                        </td>
                        <td className="hidden py-2 px-3 text-right font-mono text-slate-500 tabular-nums">
                          {sub.totalMax}
                        </td>
                        <td className="hidden py-2 px-3 text-center font-bold text-emerald-700">
                          {sub.grade}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="hidden bg-slate-50 font-bold border-t border-slate-200">
                    <tr>
                      <td colSpan={4} className="hidden py-2.5 px-3 text-slate-700">
                        महायोग (Grand Total):
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-900 text-sm">
                        {result.totalObtained}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-600">
                        {result.totalMax}
                      </td>
                      <td className="py-2.5 px-3 text-center text-emerald-700">
                        {result.percentage}%
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Performance Indicator and Merit Rank Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                    परिणाम स्थिति (Result Status)
                  </div>
                  <div className="text-base font-bold text-emerald-900 mt-0.5 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>{result.division}</span>
                  </div>
                </div>

                {(result.rankState > 0 || result.rankDistrict > 0) && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-blue-800">
                      मेधा श्रेणी (Merit Rank)
                    </div>
                    <div className="text-sm font-bold text-blue-950 mt-0.5">
                      राज्य स्तर: <span className="text-blue-700 font-mono">#{result.rankState}</span> · जिला: <span className="text-blue-700 font-mono">#{result.rankDistrict}</span>
                    </div>
                  </div>
                )}

                {result.certificateNo && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                        डिजिटल प्रमाणपत्र
                      </div>
                      <div className="text-xs font-mono font-bold text-amber-900 mt-0.5 truncate max-w-[150px]">
                        {result.certificateNo}
                      </div>
                    </div>
                    {onOpenCert && (
                      <button
                        onClick={() => onOpenCert(result.certificateNo)}
                        className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                      >
                        सत्यापित करें
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div className="mt-5 flex items-end justify-between border-t border-slate-200 pt-5 text-xs text-slate-600">
                <div><span className="font-semibold">परिणाम प्रकाशन तिथि:</span> {new Date().toLocaleDateString('hi-IN')}</div>
                <div className="text-center"><img src="/assets/secretary-bibhishan-kumar.svg" alt="Secretary signature" className="mx-auto mb-1 h-12 w-32 object-contain" /><div className="border-t border-slate-400 pt-1 font-bold">सचिव / परीक्षा नियंत्रक</div></div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-center text-slate-500">
              <FileText className="w-12 h-12 text-slate-300 mb-3" />
              <p className="text-sm font-semibold">
                अंक-तालिका देखने के लिए कृपया पंजीकरण संख्या और रोल नंबर दर्ज करें
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            परिणाम प्रकाशन तिथि: 05 अक्टूबर 2026 · सचिव / परीक्षा नियंत्रक द्वारा अधिकृत
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              disabled={!result}
              className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
            >
              <Printer className="w-4 h-4" />
              <span>प्रिंट अंकतालिका</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
