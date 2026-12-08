import React, { useState } from 'react';
import { 
  Building2, 
  School, 
  Users, 
  FileCheck, 
  CheckCircle2, 
  MapPin, 
  Clock, 
  Search,
  Filter,
  ShieldCheck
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

export const DistrictPortal: React.FC<Props> = ({
  applications,
  staffList,
  schools,
  lang,
  onRefresh,
}) => {
  const [selectedDistrict, setSelectedDistrict] = useState('Madhepura');
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const districtApps = applications.filter((a) => a.districtName.toLowerCase().includes(selectedDistrict.toLowerCase()));
  const districtStaff = staffList.filter((s) => s.district.toLowerCase().includes(selectedDistrict.toLowerCase()));
  const districtSchools = schools.filter((s) => s.districtName.toLowerCase().includes(selectedDistrict.toLowerCase()));

  const handleVerify = async (appId: string) => {
    setVerifyingId(appId);
    try {
      await api.verifyApplication(appId, 'district');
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
          <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
            B. DISTRICT LOGIN (जिला समन्वयक - Level 2)
          </span>
          <h1 className="text-2xl font-black text-slate-900 mt-1">
            जिला समन्वयक पोर्टल: {selectedDistrict === 'Madhepura' ? 'मधेपुरा (Madhepura)' : 'सहरसा (Saharsa)'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            प्रखंड नियंत्रण, विद्यालय अनुमोदन, छात्र आवेदन सत्यापन एवं परीक्षा समिति स्वीकृति
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200 text-xs">
          <span className="font-bold text-slate-600">जिला चुनें:</span>
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold focus:outline-hidden"
          >
            <option value="Madhepura">मधेपुरा (Madhepura)</option>
            <option value="Saharsa">सहरसा (Saharsa)</option>
          </select>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <div className="text-2xl font-mono font-black text-slate-900">
            {selectedDistrict === 'Madhepura' ? '13' : '10'}
          </div>
          <div className="text-xs font-bold text-slate-700 mt-1">Total Blocks</div>
          <div className="text-[11px] text-slate-400">कुल प्रखंड संसाधन केंद्र</div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <div className="text-2xl font-mono font-black text-blue-700">
            {districtSchools.length * 12 + 10}
          </div>
          <div className="text-xs font-bold text-slate-700 mt-1">Total Schools</div>
          <div className="text-[11px] text-slate-400">संबद्ध शिक्षण संस्थान</div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <div className="text-2xl font-mono font-black text-emerald-700">
            {districtApps.length * 350 + 400}
          </div>
          <div className="text-xs font-bold text-slate-700 mt-1">Total Students</div>
          <div className="text-[11px] text-slate-400">पंजीकृत परीक्षार्थी</div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <div className="text-2xl font-mono font-black text-amber-700">
            {districtStaff.length * 6}
          </div>
          <div className="text-xs font-bold text-slate-700 mt-1">District Staff</div>
          <div className="text-[11px] text-slate-400">क्षेत्रीय समन्वयक दल</div>
        </div>
      </div>

      {/* Applications Verification Queue (Stage 3 to 4) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">सत्यापन कतार</span>
            <h3 className="text-base font-bold text-slate-900">
              जिला स्तरीय आवेदन सत्यापन एवं परीक्षा समिति स्वीकृति (Applications Verification)
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-mono">चरण 3 → चरण 4 अनुमोदन</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">आवेदन क्रमांक</th>
                <th className="py-2.5 px-3">विद्यार्थी का नाम</th>
                <th className="py-2.5 px-3">विद्यालय व प्रखंड</th>
                <th className="py-2.5 px-3">वर्तमान चरण</th>
                <th className="py-2.5 px-3 text-center">ब्लॉक सत्यापन</th>
                <th className="py-2.5 px-3 text-right">जिला अनुमोदन</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {districtApps.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{app.applicationNo}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">{app.studentNameHi}</td>
                  <td className="py-2.5 px-3 text-slate-600">{app.schoolName} ({app.blockName})</td>
                  <td className="py-2.5 px-3">
                    <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px]">
                      स्टेज {app.currentStage}/7 ({app.stageName.split(' ')[0]})
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    {app.currentStage >= 3 ? (
                      <span className="text-emerald-700 font-bold text-[11px]">✓ अनुमोदित</span>
                    ) : (
                      <span className="text-amber-600 text-[11px]">लंबित</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {app.currentStage >= 4 ? (
                      <span className="text-emerald-800 font-bold text-[11px] bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                        ✓ स्वीकृत (Verified)
                      </span>
                    ) : app.currentStage === 3 ? (
                      <button
                        onClick={() => handleVerify(app.id)}
                        disabled={verifyingId === app.id}
                        className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-md text-[11px] font-bold cursor-pointer disabled:opacity-50"
                      >
                        {verifyingId === app.id ? 'स्वीकृत हो रहा...' : 'जिला स्वीकृति दें'}
                      </button>
                    ) : (
                      <span className="text-slate-400 text-[11px]">ब्लॉक सत्यापन प्रतीक्षारत</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* District Staff Attendance List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <h3 className="text-base font-bold text-slate-900">
            जिला स्तरीय स्टाफ उपस्थिति एवं निरीक्षण (District Staff Attendance)
          </h3>
          <span className="text-xs text-slate-500">आज का दैनिक रिकॉर्ड</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {districtStaff.map((st) => (
            <div key={st.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <strong className="text-slate-900 text-sm block">{st.nameHi}</strong>
                  <span className="text-slate-500 font-mono text-[11px]">{st.staffCode} · {st.designation}</span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  st.todayStatus === 'Present' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {st.todayStatus}
                </span>
              </div>
              <div className="text-[11px] text-slate-600 pt-1 border-t border-slate-200 flex justify-between">
                <span>कार्यस्थल: <strong>{st.workplace}</strong></span>
                <span>मासिक उपस्थिति: <strong className="font-mono">{st.monthlyAttendance}</strong></span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
