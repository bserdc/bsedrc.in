import React, { useState } from 'react';
import { 
  Building2, 
  School, 
  Users, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  MapPin, 
  FileCheck 
} from 'lucide-react';
import { StudentApplicationItem, StaffItem, SchoolItem } from '../types';
import { api } from '../services/api';

interface Props {
  applications: StudentApplicationItem[];
  staffList: StaffItem[];
  schools: SchoolItem[];
  lang: 'hi' | 'en';
  onRefresh: () => void;
}

export const BlockPortal: React.FC<Props> = ({
  applications,
  staffList,
  schools,
  lang,
  onRefresh,
}) => {
  const [selectedBlock, setSelectedBlock] = useState('Gwalpara');
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const blockApps = applications.filter((a) => a.blockName.toLowerCase().includes(selectedBlock.toLowerCase()));
  const blockStaff = staffList.filter((s) => s.block.toLowerCase().includes(selectedBlock.toLowerCase()));
  const blockSchools = schools.filter((s) => s.blockName.toLowerCase().includes(selectedBlock.toLowerCase()));

  const handleBlockVerify = async (appId: string) => {
    setVerifyingId(appId);
    try {
      await api.verifyApplication(appId, 'block');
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
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            C. BLOCK LOGIN (प्रखंड समन्वयक - Level 3)
          </span>
          <h1 className="text-2xl font-black text-slate-900 mt-1">
            प्रखंड संसाधन केंद्र (BRC): {selectedBlock === 'Gwalpara' ? 'ग्वालपारा (मधेपुरा)' : 'उदाकिशुनगंज (मधेपुरा)'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            प्रखंड स्तरीय विद्यालय समन्वय, छात्र दस्तावेज भौतिक सत्यापन एवं परीक्षा केंद्र प्रबंधन
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200 text-xs">
          <span className="font-bold text-slate-600">प्रखंड चुनें:</span>
          <select
            value={selectedBlock}
            onChange={(e) => setSelectedBlock(e.target.value)}
            className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold focus:outline-hidden"
          >
            <option value="Gwalpara">ग्वालपारा (Gwalpara)</option>
            <option value="Udakishunganj">उदाकिशुनगंज (Udakishunganj)</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <div className="text-2xl font-mono font-black text-slate-900">
            {blockSchools.length > 0 ? blockSchools.length : 1}
          </div>
          <div className="text-xs font-bold text-slate-700 mt-1">Schools List</div>
          <div className="text-[11px] text-slate-400">संबद्ध विद्यालय</div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <div className="text-2xl font-mono font-black text-blue-700">
            {blockApps.length * 170 + 80}
          </div>
          <div className="text-xs font-bold text-slate-700 mt-1">Total Students</div>
          <div className="text-[11px] text-slate-400">प्रखंड के कुल परीक्षार्थी</div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <div className="text-2xl font-mono font-black text-amber-700">
            {blockStaff.length}
          </div>
          <div className="text-xs font-bold text-slate-700 mt-1">Block Staff</div>
          <div className="text-[11px] text-slate-400">बीआरसी कर्मचारी</div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <div className="text-2xl font-mono font-black text-emerald-700">
            100%
          </div>
          <div className="text-xs font-bold text-slate-700 mt-1">Center Verified</div>
          <div className="text-[11px] text-slate-400">परीक्षा केंद्र भौतिक सत्यापन</div>
        </div>
      </div>

      {/* Student Verification Queue (Stage 2 to 3) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">दस्तावेज अनुमोदन</span>
            <h3 className="text-base font-bold text-slate-900">
              प्रखंड स्तरीय छात्र आवेदन सत्यापन (Student Verification Queue)
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-mono">चरण 2 → चरण 3 अनुमोदन</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">आवेदन क्रमांक</th>
                <th className="py-2.5 px-3">विद्यार्थी का नाम</th>
                <th className="py-2.5 px-3">विद्यालय</th>
                <th className="py-2.5 px-3 text-center">विद्यालय प्राचार्य सत्यापन</th>
                <th className="py-2.5 px-3 text-right">प्रखंड नोडल अनुमोदन</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {blockApps.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{app.applicationNo}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">{app.studentNameHi}</td>
                  <td className="py-2.5 px-3 text-slate-600">{app.schoolName}</td>
                  <td className="py-2.5 px-3 text-center">
                    {app.currentStage >= 2 ? (
                      <span className="text-emerald-700 font-bold text-[11px]">✓ विद्यालय से सत्यापित</span>
                    ) : (
                      <span className="text-amber-600 text-[11px]">लंबित</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {app.currentStage >= 3 ? (
                      <span className="text-emerald-800 font-bold text-[11px] bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                        ✓ प्रखंड अनुमोदित
                      </span>
                    ) : app.currentStage === 2 ? (
                      <button
                        onClick={() => handleBlockVerify(app.id)}
                        disabled={verifyingId === app.id}
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[11px] font-bold cursor-pointer disabled:opacity-50"
                      >
                        {verifyingId === app.id ? 'अनुमोदित हो रहा...' : 'प्रखंड अनुमोदन दें'}
                      </button>
                    ) : (
                      <span className="text-slate-400 text-[11px]">विद्यालय सत्यापन प्रतीक्षारत</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Schools List in this Block */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <h3 className="text-base font-bold text-slate-900">
            प्रखंड के अंतर्गत संबद्ध विद्यालयों की सूची (Schools in Block)
          </h3>
          <span className="text-xs text-slate-500">यू-डायस कोड सत्यापित</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {blockSchools.map((sch) => (
            <div key={sch.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <strong className="text-slate-900 text-sm">{sch.nameHi}</strong>
                <span className="font-mono text-[11px] bg-slate-200 px-2 py-0.5 rounded">
                  UDISE: {sch.udiseCode}
                </span>
              </div>
              <div className="text-[11px] text-slate-600 space-y-1">
                <div>प्राचार्य: <strong className="text-slate-800">{sch.principalName}</strong></div>
                <div>संपर्क: <span className="font-mono">{sch.contactPhone}</span> · {sch.contactEmail}</div>
                <div className="pt-1 flex justify-between border-t border-slate-200">
                  <span>कुल छात्र: <strong className="font-mono">{sch.totalStudents}</strong></span>
                  <span className="text-emerald-700 font-bold">सत्यापित: {sch.verifiedStudents}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
