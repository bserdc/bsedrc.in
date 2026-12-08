import React, { useState } from 'react';
import { 
  Users, 
  School, 
  MapPin, 
  Building2, 
  FileCheck, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  Filter, 
  Search, 
  ShieldCheck, 
  Activity,
  Layers,
  ArrowUpRight,
  TrendingUp,
  RefreshCw
  , Plus, Trash2, Upload, Image as ImageIcon
} from 'lucide-react';
import { DashboardMetrics, StaffItem, AuditLogItem } from '../types';
import { api } from '../services/api';

interface Props {
  metrics: DashboardMetrics;
  staffList: StaffItem[];
  auditLogs: AuditLogItem[];
  auditLogsError: string;
  lang: 'hi' | 'en';
  onRefresh: () => void;
}

export const AdminDashboard: React.FC<Props> = ({
  metrics,
  staffList,
  auditLogs,
  auditLogsError,
  lang,
  onRefresh,
}) => {
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All');
  const [selectedBlock, setSelectedBlock] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [newProgress, setNewProgress] = useState<number>(0);
  const [gallery, setGallery] = useState({ title: '', category: 'General', url: '' });
  const [newStaff, setNewStaff] = useState({ staffCode: '', nameEn: '', designation: '', district: '', block: '' });
  const [adminMessage, setAdminMessage] = useState('');

  const runAdmin = async (work: () => Promise<unknown>) => { try { await work(); setAdminMessage('Action completed successfully'); onRefresh(); } catch (e: any) { setAdminMessage(e.message || 'Action failed'); } };

  // Drilldown filtering
  const filteredStaff = staffList.filter((s) => {
    if (selectedDistrict !== 'All' && !s.district.toLowerCase().includes(selectedDistrict.toLowerCase())) {
      return false;
    }
    if (selectedBlock !== 'All' && !s.block.toLowerCase().includes(selectedBlock.toLowerCase())) {
      return false;
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        s.staffCode.toLowerCase().includes(q) ||
        s.nameHi.toLowerCase().includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.designation.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleUpdateProgress = async (staffId: string) => {
    try {
      await api.updateStaffDutyProgress(staffId, newProgress);
      setEditingStaffId(null);
      onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Banner with Real-Time sync status */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              लाइव डेटाबेस सिंक (Real-Time Supabase & PostgreSQL Engine)
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 mt-1">
            {lang === 'hi' ? 'एडमिन एग्जीक्यूटिव डैशबोर्ड (Super Admin Panel)' : 'Executive Admin Dashboard'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            बिहार राज्य शैक्षिक विकास एवं अनुसंधान परिषद् (BSEDRC) - सर्वोच्च नियंत्रण एवं निगरानी कक्ष
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onRefresh}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>रिफ्रेश मेट्रिक्स</span>
          </button>
        </div>
      </div>

      {/* 3. Real-Time Admin Dashboard Metrics (Exact figures from Document 1 Page 2) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            3. वास्तविक डेटाबेस से स्वतः अपडेट होने वाले लाइव आँकड़े (Real-Time KPI Metrics)
          </h2>
          <span className="text-xs font-mono text-slate-400">सिस्टम मॉड्यूल 4.0</span>
        </div>

        {/* Row 1: Primary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
            <div className="text-2xl sm:text-3xl font-mono font-black text-blue-700 tabular-nums">
              {metrics.totalStudents.toLocaleString()}
            </div>
            <div className="text-xs font-bold text-slate-700 mt-1">Total Students</div>
            <div className="text-[11px] text-slate-400">कुल पंजीकृत विद्यार्थी</div>
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
            <div className="text-2xl sm:text-3xl font-mono font-black text-indigo-700 tabular-nums">
              {metrics.registeredSchools}
            </div>
            <div className="text-xs font-bold text-slate-700 mt-1">Registered Schools</div>
            <div className="text-[11px] text-slate-400">संबद्ध शिक्षण संस्थान</div>
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
            <div className="text-2xl sm:text-3xl font-mono font-black text-amber-700 tabular-nums">
              {metrics.totalStaff}
            </div>
            <div className="text-xs font-bold text-slate-700 mt-1">Total Staff</div>
            <div className="text-[11px] text-slate-400">कार्यरत कुल कर्मचारी</div>
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
            <div className="text-2xl sm:text-3xl font-mono font-black text-slate-900 tabular-nums">
              {metrics.districtsCovered}
            </div>
            <div className="text-xs font-bold text-slate-700 mt-1">Districts Covered</div>
            <div className="text-[11px] text-slate-400">शामिल समस्त जिले (बिहार)</div>
          </div>
        </div>

        {/* Row 2: Secondary Process Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
            <div className="text-2xl sm:text-3xl font-mono font-black text-slate-800 tabular-nums">
              {metrics.totalBlocks}
            </div>
            <div className="text-xs font-bold text-slate-700 mt-1">Total Blocks</div>
            <div className="text-[11px] text-slate-400">प्रखंड संसाधन केंद्र (BRC)</div>
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
            <div className="text-2xl sm:text-3xl font-mono font-black text-emerald-700 tabular-nums">
              {metrics.totalApplications.toLocaleString()}
            </div>
            <div className="text-xs font-bold text-slate-700 mt-1">Total Applications</div>
            <div className="text-[11px] text-slate-400">प्राप्त कुल परीक्षा आवेदन</div>
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
            <div className="text-2xl sm:text-3xl font-mono font-black text-amber-600 tabular-nums">
              {metrics.pendingVerification}
            </div>
            <div className="text-xs font-bold text-slate-700 mt-1">Pending Verification</div>
            <div className="text-[11px] text-slate-400">सत्यापन हेतु लंबित आवेदन</div>
          </div>

          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
            <div className="text-2xl sm:text-3xl font-mono font-black text-teal-700 tabular-nums">
              0{metrics.activeExaminations}
            </div>
            <div className="text-xs font-bold text-slate-700 mt-1">Active Examinations</div>
            <div className="text-[11px] text-slate-400">सक्रिय परीक्षा चक्र</div>
          </div>
        </div>

        {/* Row 3: Operational Attendance & Complaints */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl">
            <div className="flex items-center justify-between">
              <span className="text-2xl sm:text-3xl font-mono font-black text-emerald-800 tabular-nums">
                {metrics.presentStaffToday}
              </span>
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="text-xs font-bold text-emerald-950 mt-1">Present Staff Today</div>
            <div className="text-[11px] text-emerald-700">आज उपस्थित कर्मचारी (जीपीएस सत्यापित)</div>
          </div>

          <div className="p-4 bg-red-50/70 border border-red-200 rounded-xl">
            <div className="flex items-center justify-between">
              <span className="text-2xl sm:text-3xl font-mono font-black text-red-700 tabular-nums">
                {metrics.absentStaffToday}
              </span>
              <AlertCircle className="w-5 h-5 text-red-500" />
            </div>
            <div className="text-xs font-bold text-red-950 mt-1">Absent Staff Today</div>
            <div className="text-[11px] text-red-700">आज अनुपस्थित कर्मचारी</div>
          </div>

          <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl">
            <div className="flex items-center justify-between">
              <span className="text-2xl sm:text-3xl font-mono font-black text-amber-800 tabular-nums">
                0{metrics.pendingComplaints} New Complaints
              </span>
              <Activity className="w-5 h-5 text-amber-600" />
            </div>
            <div className="text-xs font-bold text-amber-950 mt-1">Pending Helpdesk Tickets</div>
            <div className="text-[11px] text-amber-700">निस्तारण हेतु लंबित जन-शिकायतें</div>
          </div>
        </div>
      </div>

      {/* 4. Integrated Staff, Attendance & Exam Monitoring (Document 1, Page 2) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                ड्रिल-डाउन फ़िल्टर: District → Block → Staff
              </span>
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                4. स्टाफ, उपस्थिति एवं परीक्षा का एकीकृत मैट्रिक्स (Integrated Monitoring)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                एक ही स्क्रीन से किसी भी प्रखंड (जैसे Madhepura → Gwalpara) का चयन करके staff की उपस्थिति, उनकी सेवा स्थिति एवं उन्हें सौंपे गए परीक्षा संचालन कार्यों की प्रगति को एक साथ ट्रैक करें।
              </p>
            </div>

            {/* Filter Controls */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-semibold text-slate-600">जिला:</span>
                <select
                  value={selectedDistrict}
                  onChange={(e) => {
                    setSelectedDistrict(e.target.value);
                    setSelectedBlock('All');
                  }}
                  className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                >
                  <option value="All">समस्त जिले (All)</option>
                  <option value="Madhepura">मधेपुरा (Madhepura)</option>
                  <option value="Saharsa">सहरसा (Saharsa)</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-semibold text-slate-600">प्रखंड:</span>
                <select
                  value={selectedBlock}
                  onChange={(e) => setSelectedBlock(e.target.value)}
                  className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                >
                  <option value="All">समस्त प्रखंड (All)</option>
                  {selectedDistrict === 'Madhepura' || selectedDistrict === 'All' ? (
                    <>
                      <option value="Gwalpara">ग्वालपारा (Gwalpara)</option>
                      <option value="Udakishunganj">उदाकिशुनगंज (Udakishunganj)</option>
                    </>
                  ) : null}
                  {selectedDistrict === 'Saharsa' || selectedDistrict === 'All' ? (
                    <>
                      <option value="Simri Bakhtiyarpur">सिमरी बख्तियारपुर</option>
                    </>
                  ) : null}
                </select>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="स्टाफ खोजें..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Matrix Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">जिला / प्रखंड</th>
                <th className="py-3 px-4">कर्मचारी नाम व पद</th>
                <th className="py-3 px-4">योगदान तिथि</th>
                <th className="py-3 px-4">आज की स्थिति</th>
                <th className="py-3 px-4">मासिक उपस्थिति</th>
                <th className="py-3 px-4">आवंटित परीक्षा कार्य</th>
                <th className="py-3 px-4">परीक्षा कार्य प्रगति</th>
                <th className="py-3 px-4 text-right">कार्यवाही</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStaff.map((st) => (
                <tr key={st.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{st.district}</div>
                    <div className="text-slate-500 text-[11px]">{st.block}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{st.nameHi}</div>
                    <div className="text-slate-500 text-[11px] font-mono">{st.staffCode} • {st.designation}</div>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-600">
                    {st.joiningDate}
                  </td>
                  <td className="py-3 px-4">
                    {st.todayStatus === 'Present' && (
                      <span className="font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-[11px]">
                        Present ({st.todayInTime})
                      </span>
                    )}
                    {st.todayStatus === 'Late Entry' && (
                      <span className="font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded text-[11px]">
                        Present ({st.todayInTime} Late)
                      </span>
                    )}
                    {st.todayStatus === 'Absent' && (
                      <span className="font-semibold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded text-[11px]">
                        Absent
                      </span>
                    )}
                    {st.todayStatus === 'Half Day' && (
                      <span className="font-semibold text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded text-[11px]">
                        Half Day ({st.todayWorkingHours})
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono font-medium text-slate-700">
                    {st.monthlyAttendance}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-800 max-w-xs">
                    {st.assignedExamDuty}
                  </td>
                  <td className="py-3 px-4">
                    <div className="w-36 space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono font-bold text-slate-900">{st.examDutyProgress}%</span>
                        <span className="text-[10px] text-slate-500">
                          {st.examDutyProgress === 100 ? 'सत्यापित' : 'प्रगति पर'}
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            st.examDutyProgress === 100
                              ? 'bg-emerald-600'
                              : st.examDutyProgress >= 70
                              ? 'bg-blue-600'
                              : 'bg-amber-600'
                          }`}
                          style={{ width: `${st.examDutyProgress}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button onClick={() => { if (window.confirm(`Delete ${st.nameEn}?`)) runAdmin(() => api.deleteStaff(st.id)); }} className="text-red-600 mr-3 cursor-pointer" title="Delete employee"><Trash2 className="w-4 h-4 inline" /></button>
                    {editingStaffId === st.id ? (
                      <div className="flex items-center justify-end gap-1.5">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={newProgress}
                          onChange={(e) => setNewProgress(Number(e.target.value))}
                          className="w-16 px-1.5 py-0.5 border border-slate-300 rounded text-xs font-mono"
                        />
                        <button
                          onClick={() => handleUpdateProgress(st.id)}
                          className="px-2 py-0.5 bg-emerald-600 text-white rounded text-[11px] font-bold cursor-pointer"
                        >
                          सेव
                        </button>
                        <button
                          onClick={() => setEditingStaffId(null)}
                          className="px-2 py-0.5 bg-slate-200 text-slate-700 rounded text-[11px] cursor-pointer"
                        >
                          रद्द
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingStaffId(st.id);
                          setNewProgress(st.examDutyProgress);
                        }}
                        className="text-xs text-amber-700 font-bold hover:underline cursor-pointer"
                      >
                        प्रगति अपडेट
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Data Security & Audit Trail Section (Document 1, Page 2) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900">
              5. डेटा सुरक्षा व गोपनीयता नीतियाँ (Security & Audit Trail)
            </h3>
          </div>
          <span className="text-xs text-slate-400">सिस्टम सुरक्षा व क्रिप्टोग्राफिक लॉग</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs text-slate-600">
            <h4 className="font-bold text-slate-900 text-sm">
              1. Role-Based Data Isolation (क्षेत्राधिकार अलगाव)
            </h4>
            <p>
              जिला और प्रखंड समन्वयकों को केवल उनके क्षेत्राधिकार (District/Block Boundary) का डेटा दिखेगा। अन्य जिलों के रिकॉर्ड्स स्वचालित रूप से रो-लेवल सिक्योरिटी (RLS) द्वारा प्रतिबंधित हैं।
            </p>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs text-slate-600">
            <h4 className="font-bold text-slate-900 text-sm">
              2. Audit Trail Logging (ऑडिट ट्रेल रिकॉर्ड्स)
            </h4>
            <p>
              अंकों की प्रविष्टि, आवेदन स्वीकृति और परिवर्तन का आईपी एड्रेस, यूजर आईडी व सटीक टाइमस्टैम्प अपरिवर्तनीय लेजर में लॉग रहता है।
            </p>
          </div>
        </div>

        {/* Audit Log Table */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">समय (Timestamp)</th>
                <th className="py-2.5 px-3">कर्ता (Actor & Role)</th>
                <th className="py-2.5 px-3">कार्यवाही (Action)</th>
                <th className="py-2.5 px-3">संबद्ध इकाई (Entity)</th>
                <th className="py-2.5 px-3 font-mono">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="py-2 px-3 text-slate-600">{log.timestamp}</td>
                  <td className="py-2 px-3 font-sans font-bold text-slate-900">{log.actor} ({log.role})</td>
                  <td className="py-2 px-3 text-emerald-800 font-bold">{log.action}</td>
                  <td className="py-2 px-3 font-sans text-slate-700">{log.entity}</td>
                  <td className="py-2 px-3 text-slate-500">{log.ip}</td>
                </tr>
              ))}
              {auditLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 px-3 text-center font-sans text-slate-500">
                    {auditLogsError || 'अभी कोई ऑडिट रिकॉर्ड उपलब्ध नहीं है।'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
