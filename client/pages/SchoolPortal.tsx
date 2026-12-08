import React, { useState } from 'react';
import { 
  School, 
  Users, 
  FileCheck, 
  Printer, 
  CheckCircle2, 
  PlusCircle, 
  FileText, 
  Award,
  AlertCircle
} from 'lucide-react';
import { StudentApplicationItem, SchoolItem } from '../types';
import { api } from '../services/api';

interface Props {
  applications: StudentApplicationItem[];
  schools: SchoolItem[];
  lang: 'hi' | 'en';
  onRefresh: () => void;
  onOpenAdmitCard: (app: StudentApplicationItem) => void;
}

export const SchoolPortal: React.FC<Props> = ({
  applications,
  schools,
  lang,
  onRefresh,
  onOpenAdmitCard,
}) => {
  const [selectedSchoolId, setSelectedSchoolId] = useState(schools[0]?.id || 'sch-1');
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const currentSchool = schools.find((s) => s.id === selectedSchoolId) || schools[0];
  const schoolApps = applications.filter((a) => a.schoolName.toLowerCase().includes(currentSchool.nameHi.toLowerCase()) || a.schoolName.toLowerCase().includes(currentSchool.nameEn.toLowerCase()));

  const handleSchoolVerify = async (appId: string) => {
    setVerifyingId(appId);
    try {
      await api.verifyApplication(appId, 'school');
      onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setVerifyingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
            D. SCHOOL LOGIN (विद्यालय प्रशासन - Level 4)
          </span>
          <h1 className="text-2xl font-black text-slate-900 mt-1">
            {currentSchool.nameHi}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            यू-डायस कोड: <span className="font-mono font-bold text-slate-800">{currentSchool.udiseCode}</span> · प्रखंड: {currentSchool.blockName} ({currentSchool.districtName})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Admit Card Bulk Print</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <div className="text-2xl font-mono font-black text-slate-900">
            {currentSchool.totalStudents}
          </div>
          <div className="text-xs font-bold text-slate-700 mt-1">Student Reg.</div>
          <div className="text-[11px] text-slate-400">कुल नामांकित छात्र</div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <div className="text-2xl font-mono font-black text-emerald-700">
            {currentSchool.verifiedStudents}
          </div>
          <div className="text-xs font-bold text-slate-700 mt-1">Verified Students</div>
          <div className="text-[11px] text-slate-400">दस्तावेज सत्यापित</div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <div className="text-2xl font-mono font-black text-blue-700">
            {currentSchool.totalStudents - currentSchool.verifiedStudents}
          </div>
          <div className="text-xs font-bold text-slate-700 mt-1">Pending Verification</div>
          <div className="text-[11px] text-slate-400">सत्यापन हेतु शेष</div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <div className="text-2xl font-mono font-black text-amber-700">
            100%
          </div>
          <div className="text-xs font-bold text-slate-700 mt-1">Affiliation Status</div>
          <div className="text-[11px] text-slate-400">संबद्धता वैध</div>
        </div>
      </div>

      {/* Verification Queue (Stage 1 to 2) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">प्राचार्य सत्यापन</span>
            <h3 className="text-base font-bold text-slate-900">
              छात्र आवेदन एवं मूल दस्तावेज सत्यापन (Document Verification Queue)
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-mono">चरण 1 → चरण 2 अनुमोदन</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">आवेदन क्रमांक</th>
                <th className="py-2.5 px-3">छात्र का नाम</th>
                <th className="py-2.5 px-3">पिता का नाम</th>
                <th className="py-2.5 px-3">वर्ग / परीक्षा</th>
                <th className="py-2.5 px-3 text-center">वर्तमान स्थिति</th>
                <th className="py-2.5 px-3 text-right">सत्यापन कार्यवाही</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {schoolApps.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{app.applicationNo}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">{app.studentNameHi}</td>
                  <td className="py-2.5 px-3 text-slate-600">{app.fatherName}</td>
                  <td className="py-2.5 px-3 text-slate-600">{app.examClass} ({app.academicYear})</td>
                  <td className="py-2.5 px-3 text-center">
                    {app.currentStage >= 2 ? (
                      <span className="text-emerald-700 font-bold text-[11px] bg-emerald-50 px-2 py-0.5 rounded">
                        ✓ विद्यालय सत्यापित
                      </span>
                    ) : (
                      <span className="text-amber-700 font-bold text-[11px] bg-amber-50 px-2 py-0.5 rounded">
                        सत्यापन लंबित
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {app.currentStage === 1 ? (
                      <button
                        onClick={() => handleSchoolVerify(app.id)}
                        disabled={verifyingId === app.id}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-[11px] font-bold cursor-pointer disabled:opacity-50"
                      >
                        {verifyingId === app.id ? 'सत्यापित हो रहा...' : 'दस्तावेज सत्यापित करें'}
                      </button>
                    ) : (
                      <button
                        onClick={() => onOpenAdmitCard(app)}
                        className="text-xs text-amber-700 font-bold hover:underline cursor-pointer"
                      >
                        प्रवेश पत्र देखें →
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
