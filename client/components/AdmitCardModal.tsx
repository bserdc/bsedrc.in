import React from 'react';
import { X, Printer, Download, QrCode, CheckCircle2, ShieldCheck, MapPin, Calendar, Clock } from 'lucide-react';
import { BSEDRCLogo } from './BSEDRCLogo';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  lang: 'hi' | 'en';
  studentData?: {
    rollCode: string;
    rollNo: string;
    studentNameHi: string;
    studentNameEn: string;
    fatherName: string;
    motherName: string;
    dob: string;
    schoolName: string;
    examCentreName: string;
    admitCardNo: string;
    examTitle: string;
  };
}

export const AdmitCardModal: React.FC<Props> = ({
  isOpen,
  onClose,
  lang,
  studentData = {
    rollCode: '53001',
    rollNo: '260012',
    studentNameHi: 'प्रिया शर्मा',
    studentNameEn: 'Priya Sharma',
    fatherName: 'श्री रमेश शर्मा',
    motherName: 'श्रीमती सुनीता देवी',
    dob: '12-08-2009',
    schoolName: 'उच्च माध्यमिक विद्यालय, ग्वालपारा (कोड: 100412001)',
    examCentreName: 'राजकीय इंटर कॉलेज, मधेपुरा (केंद्र कोड: 30101)',
    admitCardNo: 'ADM-2026-10-53001-12',
    examTitle: 'वार्षिक माध्यमिक परीक्षा (Class 10th) - 2026'
  }
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold">
              {lang === 'hi' ? 'डिजिटल प्रवेश पत्र (Official Admit Card)' : 'Digital Admit Card'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Admit Card Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-100 flex justify-center">
          <div className="w-full bg-white p-6 rounded-xl border-2 border-slate-300 shadow-xs text-xs">
            {/* Top Emblem & Council Name */}
            <div className="text-center pb-4 border-b-2 border-slate-900">
              <div className="flex justify-center mb-2">
                <BSEDRCLogo className="w-14 h-14" />
              </div>
              <h1 className="text-base sm:text-lg font-black text-slate-900 uppercase tracking-tight">
                BIHAR RAJYA SHAIKSHANIK VIKAS EVAM ANUSANDHAN PARISHAD (BSEDRC)
              </h1>
              <p className="text-sm font-bold text-slate-800">
                बिहार राज्य शैक्षिक विकास एवं अनुसंधान परिषद् · प्रवेश पत्र (ADMIT CARD)
              </p>
              <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
                कार्यालय: नेहा भवन, सहरसा रोड, मधेपुरा, बिहार – 852113 · {studentData.examTitle}
              </p>
            </div>

            {/* Candidate Info Grid with Photo Box */}
            <div className="grid grid-cols-4 gap-4 py-4 border-b border-slate-200 items-start">
              <div className="col-span-3 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-slate-500 text-[11px]">प्रवेश पत्र क्रमांक:</span>
                    <div className="font-mono font-bold text-slate-900">{studentData.admitCardNo}</div>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px]">अनुक्रमांक (Roll Code - No):</span>
                    <div className="font-mono font-bold text-slate-900">{studentData.rollCode} - {studentData.rollNo}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-slate-500 text-[11px]">परीक्षार्थी का नाम:</span>
                    <div className="font-bold text-slate-900">{studentData.studentNameHi} ({studentData.studentNameEn})</div>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px]">जन्म तिथि (DOB):</span>
                    <div className="font-semibold text-slate-800">{studentData.dob}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-slate-500 text-[11px]">पिता का नाम:</span>
                    <div className="font-semibold text-slate-800">{studentData.fatherName}</div>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px]">माता का नाम:</span>
                    <div className="font-semibold text-slate-800">{studentData.motherName}</div>
                  </div>
                </div>

                <div>
                  <span className="text-slate-500 text-[11px]">विद्यार्थी का विद्यालय:</span>
                  <div className="font-semibold text-slate-800">{studentData.schoolName}</div>
                </div>
              </div>

              {/* Student Photo and Barcode Box */}
              <div className="col-span-1 flex flex-col items-center">
                <div className="w-24 h-28 border border-slate-400 bg-slate-100 flex flex-col items-center justify-center rounded-sm overflow-hidden text-center p-1">
                  <div className="w-12 h-12 rounded-full bg-slate-300 flex items-center justify-center font-bold text-slate-600 mb-1">
                    PS
                  </div>
                  <span className="text-[9px] text-slate-600 font-bold leading-tight">परीक्षार्थी फोटो (Verified)</span>
                </div>
                <div className="mt-2 text-center">
                  <QrCode className="w-10 h-10 text-slate-900" />
                  <span className="text-[8px] font-mono text-slate-500">DIGITAL QR</span>
                </div>
              </div>
            </div>

            {/* Exam Centre Box */}
            <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-lg my-3 flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-amber-900 text-[11px] uppercase tracking-wide">
                  आवंटित परीक्षा केंद्र का नाम एवं पता (ALLOTTED EXAMINATION CENTRE):
                </span>
                <div className="text-xs font-bold text-slate-900 mt-0.5">
                  {studentData.examCentreName}
                </div>
              </div>
            </div>

            {/* Examination Schedule Table */}
            <div className="my-3 border border-slate-200 rounded-lg overflow-hidden">
              <div className="bg-slate-100 px-3 py-1.5 font-bold text-slate-800 text-[11px]">
                परीक्षा कार्यक्रम (Examination Time-Table)
              </div>
              <table className="w-full text-left text-[11px]">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <tr>
                    <th className="py-1.5 px-3">दिनांक</th>
                    <th className="py-1.5 px-3">समय (पाली)</th>
                    <th className="py-1.5 px-3">विषय कोड</th>
                    <th className="py-1.5 px-3">विषय का नाम</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-1.5 px-3 font-semibold">15-11-2026</td>
                    <td className="py-1.5 px-3">09:30 AM - 12:45 PM (प्रथम पाली)</td>
                    <td className="py-1.5 px-3 font-mono">101</td>
                    <td className="py-1.5 px-3">हिंदी (Hindi)</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-semibold">17-11-2026</td>
                    <td className="py-1.5 px-3">09:30 AM - 12:45 PM (प्रथम पाली)</td>
                    <td className="py-1.5 px-3 font-mono">103</td>
                    <td className="py-1.5 px-3">गणित (Mathematics)</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-semibold">19-11-2026</td>
                    <td className="py-1.5 px-3">09:30 AM - 12:45 PM (प्रथम पाली)</td>
                    <td className="py-1.5 px-3 font-mono">104</td>
                    <td className="py-1.5 px-3">विज्ञान (Science)</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 px-3 font-semibold">21-11-2026</td>
                    <td className="py-1.5 px-3">09:30 AM - 12:45 PM (प्रथम पाली)</td>
                    <td className="py-1.5 px-3 font-mono">105</td>
                    <td className="py-1.5 px-3">सामाजिक विज्ञान (Social Science)</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Important Instructions */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[10px] text-slate-600 space-y-1">
              <span className="font-bold text-slate-800">परीक्षार्थियों के लिए महत्वपूर्ण निर्देश:</span>
              <p>1. परीक्षा प्रारंभ होने से 30 मिनट पूर्व केंद्र में प्रवेश अनिवार्य है। विलंब होने पर प्रवेश नहीं मिलेगा।</p>
              <p>2. इलेक्ट्रॉनिक उपकरण, मोबाइल, स्मार्टवॉच, कैलकुलेटर पूर्णतः वर्जित हैं।</p>
              <p>3. इस प्रवेश पत्र के साथ मूल आधार कार्ड अथवा विद्यालय पहचान पत्र साथ लाना अनिवार्य है।</p>
            </div>

            {/* Signature Area */}
            <div className="grid grid-cols-2 pt-6 mt-4 border-t border-slate-300 text-center text-[11px]">
              <div>
                <div className="h-8 flex items-end justify-center font-handwriting text-slate-700 italic">
                  Priya Sharma
                </div>
                <div className="border-t border-slate-400 pt-1 font-semibold text-slate-700">
                  परीक्षार्थी का हस्ताक्षर
                </div>
              </div>
              <div>
                <div className="h-8 flex items-end justify-center font-bold text-slate-900">
                  बिभीषण कुमार (Bibhishan Kumar)
                </div>
                <div className="border-t border-slate-400 pt-1 font-semibold text-slate-700">
                  सचिव (Secretary), BSEDRC
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-6 py-3 bg-white border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            QR कोड आधारित सुरक्षा व सत्यापन प्रणाली युक्त
          </span>
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>प्रिंट / सेव प्रवेश पत्र (Admit Card)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
