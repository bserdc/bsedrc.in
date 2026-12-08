import React, { useState } from 'react';
import { 
  User, 
  FileCheck, 
  Award, 
  FileText, 
  Download, 
  Printer, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  QrCode, 
  Search,
  BookOpen,
  HelpCircle,
  ShieldCheck,
  Send,
  Calendar
} from 'lucide-react';
import { StudentApplicationItem } from '../types';

interface Props {
  applications: StudentApplicationItem[];
  lang: 'hi' | 'en';
  onOpenAdmitCard: (app: StudentApplicationItem) => void;
  onOpenResult: (rollCode: string, rollNo: string) => void;
  onOpenCert: (certNo: string) => void;
  onOpenRegistrationCard: () => void;
}

export const StudentPortal: React.FC<Props> = ({
  applications,
  lang,
  onOpenAdmitCard,
  onOpenResult,
  onOpenCert,
  onOpenRegistrationCard,
}) => {
  const [selectedAppId, setSelectedAppId] = useState<string>(applications[0]?.id || 'app-1');
  const [activeTab, setActiveTab] = useState<'status' | 'profile' | 'apply' | 'merit' | 'downloads'>('status');

  // Examination application form state
  const [newStream, setNewStream] = useState('Science');
  const [newSubjects, setNewSubjects] = useState('भौतिकी, रसायन, गणित, हिंदी, अंग्रेजी');
  const [appliedSuccess, setAppliedSuccess] = useState(false);

  const selectedApp = applications.find((a) => a.id === selectedAppId) || applications[0];

  const lifecycleStages = [
    { stage: 1, title: 'Application Submitted', desc: 'विद्यार्थी द्वारा सफलतापूर्वक आवेदन सबमिट किया गया' },
    { stage: 2, title: 'School Verified', desc: 'संबंधित विद्यालय/प्राचार्य द्वारा दस्तावेजों का सत्यापन' },
    { stage: 3, title: 'Block Verified', desc: 'प्रखंड शिक्षा अधिकारी / नोडल द्वारा अनुमोदन' },
    { stage: 4, title: 'District Verified', desc: 'जिला शिक्षा अधिकारी / परीक्षा समिति स्वीकृति' },
    { stage: 5, title: 'Approved & Admit Card Generated', desc: 'अंतिम स्वीकृति व एडमिट कार्ड जारी किया गया' },
    { stage: 6, title: 'Examination Appeared & Result Published', desc: 'परीक्षा संपन्न व परिणाम घोषित' },
    { stage: 7, title: 'Certificate Generated', desc: 'सत्यापित डिजिटल प्रमाण-पत्र तैयार व उपलब्ध' },
  ];

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
            सिस्टम मॉड्यूल 2.0 · विद्यार्थी कॉर्नर (Student Dashboard)
          </span>
          <h1 className="text-2xl font-black text-slate-900 mt-1">
            विद्यार्थी परीक्षा पोर्टल (11 सुविधाएं एवं 7-चरणीय ट्रैकर)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            बिहार राज्य शैक्षिक विकास एवं अनुसंधान परिषद् (BSEDRC) - पारदर्शी छात्र सेवा केंद्र
          </p>
        </div>

        {/* Student Switcher for evaluating multiple stages */}
        <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200 text-xs">
          <span className="font-bold text-slate-600">विद्यार्थी आवेदन:</span>
          <select
            value={selectedAppId}
            onChange={(e) => setSelectedAppId(e.target.value)}
            className="px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold focus:outline-hidden"
          >
            {applications.map((app) => (
              <option key={app.id} value={app.id}>
                {app.studentNameHi} ({app.rollCode}-{app.rollNo}) · स्टेज {app.currentStage}/7
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={onOpenRegistrationCard} className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:-translate-y-0.5 hover:shadow-xl">
          <FileCheck className="h-4 w-4" /> पंजीकरण कार्ड देखें / डाउनलोड करें
        </button>
      </div>

      {/* Navigation Tabs (Document 4 Section 2 Modules) */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl overflow-x-auto text-xs font-semibold">
        <button
          onClick={() => setActiveTab('status')}
          className={`px-4 py-2 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'status' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          1. आवेदन स्थिति ट्रैकिंग (7 Stages)
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'profile' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          2. मेरी प्रोफाइल (My Profile)
        </button>
        <button
          onClick={() => setActiveTab('apply')}
          className={`px-4 py-2 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'apply' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          3. परीक्षा आवेदन (Apply for Exam)
        </button>
        <button
          onClick={() => setActiveTab('merit')}
          className={`px-4 py-2 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'merit' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          4. मेधा सूची (Merit List)
        </button>
        <button
          onClick={() => setActiveTab('downloads')}
          className={`px-4 py-2 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'downloads' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          5. डाउनलोड्स व मॉडल पेपर्स
        </button>
      </div>

      {/* Tab 1: Application Status Lifecycle (Document 4 Section 3) */}
      {activeTab === 'status' && selectedApp && (
        <div className="space-y-6">
          {/* Quick Action Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase text-slate-400">प्रवेश पत्र स्थिति</span>
                <div className="text-sm font-bold text-slate-900 mt-0.5">
                  {selectedApp.currentStage >= 5 ? 'जारी (उपलब्ध)' : 'सत्यापन प्रक्रियाधीन'}
                </div>
              </div>
              <button
                disabled={selectedApp.currentStage < 5}
                onClick={() => onOpenAdmitCard(selectedApp)}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
              >
                प्रवेश पत्र देखें
              </button>
            </div>

            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase text-slate-400">परीक्षा परिणाम</span>
                <div className="text-sm font-bold text-slate-900 mt-0.5">
                  {selectedApp.currentStage >= 6 ? 'घोषित (First Div Distinction)' : 'परीक्षा लंबित'}
                </div>
              </div>
              <button
                disabled={selectedApp.currentStage < 6}
                onClick={() => onOpenResult(selectedApp.rollCode, selectedApp.rollNo)}
                className="px-3 py-1.5 bg-blue-700 hover:bg-blue-800 disabled:opacity-40 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
              >
                अंकतालिका देखें
              </button>
            </div>

            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase text-slate-400">डिजिटल प्रमाण-पत्र</span>
                <div className="text-sm font-bold text-slate-900 mt-0.5">
                  {selectedApp.currentStage === 7 ? 'सत्यापित व उपलब्ध' : 'प्रक्रियाधीन'}
                </div>
              </div>
              <button
                disabled={selectedApp.currentStage < 7}
                onClick={() => onOpenCert(selectedApp.certificateNo || 'CERT-2026-BSE-894211')}
                className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
              >
                सत्यापित प्रमाणपत्र
              </button>
            </div>
          </div>

          {/* 7-Stage Tracker (Document 4 Section 3) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
            <div className="pb-4 border-b border-slate-200 mb-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">रियल-टाइम स्टेटस अपडेट</span>
              <h3 className="text-lg font-extrabold text-slate-900">
                3. आवेदन स्थिति ट्रैकिंग फ़्लो (Application Status Lifecycle)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                आवेदन क्रमांक: <strong className="font-mono text-slate-800">{selectedApp.applicationNo}</strong> · परीक्षार्थी: <strong className="text-slate-800">{selectedApp.studentNameHi}</strong>
              </p>
            </div>

            <div className="relative pl-6 sm:pl-8 space-y-8 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
              {lifecycleStages.map((st) => {
                const isPassed = selectedApp.currentStage >= st.stage;
                const isCurrent = selectedApp.currentStage === st.stage;

                return (
                  <div key={st.stage} className="relative flex items-start gap-4">
                    <div
                      className={`absolute -left-6 sm:-left-8 top-0.5 w-6 sm:w-8 h-6 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-xs transition-colors ${
                        isPassed
                          ? 'bg-emerald-600 text-white ring-4 ring-emerald-50'
                          : 'bg-slate-100 text-slate-400 border border-slate-300'
                      }`}
                    >
                      {isPassed ? <CheckCircle2 className="w-4 h-4" /> : st.stage}
                    </div>

                    <div className="flex-1 bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <span className="font-bold text-slate-900 text-xs sm:text-sm">
                          चरण {st.stage}: {st.title}
                        </span>
                        {isCurrent && (
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full w-fit">
                            वर्तमान चरण (Active Stage)
                          </span>
                        )}
                        {isPassed && !isCurrent && (
                          <span className="text-[10px] font-bold text-emerald-700 w-fit">
                            ✓ सत्यापित (Completed)
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        {st.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: My Profile */}
      {activeTab === 'profile' && selectedApp && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
          <div className="pb-3 border-b border-slate-200">
            <h3 className="text-base font-bold text-slate-900">
              विद्यार्थी मास्टर प्रोफाइल (My Profile)
            </h3>
            <p className="text-xs text-slate-500">
              आधार, अभिभावक व शैक्षणिक संस्थान का आधिकारिक अभिलेख
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-slate-400 block text-[10px] font-bold uppercase">विद्यार्थी का नाम</span>
              <strong className="text-slate-900 text-sm mt-0.5 block">{selectedApp.studentNameHi} ({selectedApp.studentNameEn})</strong>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-slate-400 block text-[10px] font-bold uppercase">पिता का नाम</span>
              <strong className="text-slate-800 text-sm mt-0.5 block">{selectedApp.fatherName}</strong>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-slate-400 block text-[10px] font-bold uppercase">माता का नाम</span>
              <strong className="text-slate-800 text-sm mt-0.5 block">{selectedApp.motherName}</strong>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-slate-400 block text-[10px] font-bold uppercase">जन्म तिथि (DOB)</span>
              <span className="font-mono font-bold text-slate-800 mt-0.5 block">{selectedApp.dob}</span>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-slate-400 block text-[10px] font-bold uppercase">जेंडर व श्रेणी</span>
              <span className="font-semibold text-slate-800 mt-0.5 block">{selectedApp.gender} · {selectedApp.category}</span>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-slate-400 block text-[10px] font-bold uppercase">अनुक्रमांक (Roll Code - No)</span>
              <span className="font-mono font-bold text-slate-900 mt-0.5 block">{selectedApp.rollCode} - {selectedApp.rollNo}</span>
            </div>

            <div className="col-span-full p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-slate-400 block text-[10px] font-bold uppercase">संबद्ध विद्यालय एवं प्रखंड</span>
              <strong className="text-slate-900 text-sm mt-0.5 block">{selectedApp.schoolName} ({selectedApp.blockName}, {selectedApp.districtName})</strong>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Apply for Exam */}
      {activeTab === 'apply' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 max-w-xl mx-auto space-y-4">
          <div className="pb-3 border-b border-slate-200">
            <h3 className="text-base font-bold text-slate-900">
              नवीन परीक्षा हेतु ऑनलाइन आवेदन (Apply for Exam)
            </h3>
            <p className="text-xs text-slate-500">
              वर्तमान शैक्षणिक सत्र परीक्षा हेतु विषय चयन एवं पंजीकरण
            </p>
          </div>

          {appliedSuccess ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <div className="font-bold text-emerald-900 text-sm">परीक्षा आवेदन सफलता पूर्वक दर्ज!</div>
              <p className="text-xs text-emerald-700">आवेदन क्रमांक BSE-2026-APP-90812 विद्यालय सत्यापन हेतु प्रेषित किया गया है।</p>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); setAppliedSuccess(true); }} className="space-y-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">संकाय / वर्ग (Class & Stream)</label>
                <select
                  value={newStream}
                  onChange={(e) => setNewStream(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="10th">Class 10th (वार्षिक माध्यमिक परीक्षा 2026)</option>
                  <option value="Science">Class 12th - Science (विज्ञान संकाय)</option>
                  <option value="Arts">Class 12th - Arts (कला संकाय)</option>
                  <option value="Commerce">Class 12th - Commerce (वाणिज्य संकाय)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">चयनित अनिवार्य एवं ऐच्छिक विषय</label>
                <input
                  type="text"
                  value={newSubjects}
                  onChange={(e) => setNewSubjects(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-[11px]">
                आवेदन जमा करने के उपरांत संबंधित विद्यालय प्राचार्य द्वारा दस्तावेजों का भौतिक सत्यापन अनिवार्य होगा।
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                परीक्षा आवेदन सबमिट करें
              </button>
            </form>
          )}
        </div>
      )}

      {/* Tab 4: Merit List */}
      {activeTab === 'merit' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
          <div className="pb-3 border-b border-slate-200">
            <h3 className="text-base font-bold text-slate-900">
              राज्य, जिला एवं प्रखंड मेधा सूची (Merit List Overview)
            </h3>
            <p className="text-xs text-slate-500">
              वार्षिक माध्यमिक परीक्षा 2026 के शीर्ष मेधावी विद्यार्थियों का विवरण
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">मेधा क्रमांक (State Rank)</th>
                  <th className="py-2.5 px-3">विद्यार्थी का नाम</th>
                  <th className="py-2.5 px-3">रोल कोड / नंबर</th>
                  <th className="py-2.5 px-3">विद्यालय</th>
                  <th className="py-2.5 px-3">जिला / प्रखंड</th>
                  <th className="py-2.5 px-3 text-right">कुल अंक</th>
                  <th className="py-2.5 px-3 text-right">प्रतिशत</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                <tr className="hover:bg-amber-50/40 bg-amber-50/20 font-bold">
                  <td className="py-2.5 px-3 font-mono text-amber-800">State #12 · Dist #1</td>
                  <td className="py-2.5 px-3 text-slate-900">प्रिया शर्मा (Priya Sharma)</td>
                  <td className="py-2.5 px-3 font-mono">53001 - 260012</td>
                  <td className="py-2.5 px-3 text-slate-700">उच्च माध्यमिक विद्यालय, ग्वालपारा</td>
                  <td className="py-2.5 px-3 text-slate-700">Madhepura / Gwalpara</td>
                  <td className="py-2.5 px-3 text-right font-mono text-emerald-800">461/500</td>
                  <td className="py-2.5 px-3 text-right font-mono text-emerald-800">92.20%</td>
                </tr>
                <tr className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono text-slate-700">State #148 · Dist #14</td>
                  <td className="py-2.5 px-3 text-slate-900">राहुल कुमार (Rahul Kumar)</td>
                  <td className="py-2.5 px-3 font-mono">53001 - 260013</td>
                  <td className="py-2.5 px-3 text-slate-700">उच्च माध्यमिक विद्यालय, ग्वालपारा</td>
                  <td className="py-2.5 px-3 text-slate-700">Madhepura / Gwalpara</td>
                  <td className="py-2.5 px-3 text-right font-mono">407/500</td>
                  <td className="py-2.5 px-3 text-right font-mono">81.40%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 5: Downloads & Help */}
      {activeTab === 'downloads' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="pb-3 border-b border-slate-200">
            <h3 className="text-base font-bold text-slate-900">
              पाठ्यक्रम, मॉडल प्रश्नपत्र एवं डाउनलोड केंद्र
            </h3>
            <p className="text-xs text-slate-500">
              वार्षिक परीक्षा 2026 तैयारी हेतु आधिकारिक शिक्षण सामग्री
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
              <div>
                <strong className="text-slate-900 block">कक्षा 10वीं मॉडल प्रश्नपत्र सेट - गणित व विज्ञान</strong>
                <span className="text-slate-500 text-[11px]">PDF · 3.4 MB</span>
              </div>
              <button
                onClick={() => window.print()}
                className="p-2 text-amber-700 hover:bg-white rounded-lg border border-slate-200 cursor-pointer"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
              <div>
                <strong className="text-slate-900 block">परीक्षा दिशानिर्देश एवं ओएमआर शीट भरने के नियम</strong>
                <span className="text-slate-500 text-[11px]">PDF · 1.8 MB</span>
              </div>
              <button
                onClick={() => window.print()}
                className="p-2 text-amber-700 hover:bg-white rounded-lg border border-slate-200 cursor-pointer"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
