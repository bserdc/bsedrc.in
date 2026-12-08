import React, { useState } from 'react';
import { 
  GraduationCap, 
  School, 
  BookOpen, 
  FileCheck, 
  CheckCircle2, 
  Save, 
  Award,
  Clock,
  Send
} from 'lucide-react';
import { SchoolItem } from '../types';

interface Props {
  schools: SchoolItem[];
  lang: 'hi' | 'en';
}

export const TeacherPortal: React.FC<Props> = ({ schools, lang }) => {
  const [activeTab, setActiveTab] = useState<'evaluation' | 'students' | 'training'>('evaluation');
  const [subject, setSubject] = useState('गणित (Mathematics)');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [studentMarks, setStudentMarks] = useState([
    { rollNo: '260012', name: 'प्रिया शर्मा', theory: 96, practical: 0, maxTheory: 100, maxPractical: 0, status: 'सत्यापित' },
    { rollNo: '260013', name: 'राहुल कुमार', theory: 84, practical: 0, maxTheory: 100, maxPractical: 0, status: 'सत्यापित' },
    { rollNo: '260014', name: 'विकास आनंद', theory: 78, practical: 0, maxTheory: 100, maxPractical: 0, status: 'ड्राफ्ट' },
    { rollNo: '260015', name: 'सुमन कुमारी', theory: 88, practical: 0, maxTheory: 100, maxPractical: 0, status: 'ड्राफ्ट' },
  ]);

  const handleMarksChange = (rollNo: string, val: number) => {
    setStudentMarks((prev) =>
      prev.map((s) => (s.rollNo === rollNo ? { ...s, theory: Math.min(100, Math.max(0, val)) } : s))
    );
  };

  const handleSaveMarks = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-700">
            E. TEACHER LOGIN (शिक्षक कॉर्नर - Level 5)
          </span>
          <h1 className="text-2xl font-black text-slate-900 mt-1">
            शिक्षक मूल्यांकन एवं शैक्षणिक पोर्टल
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            प्रभारी शिक्षक: श्री राकेश रंजन (वरिष्ठ शिक्षक, गणित) · संबद्ध विद्यालय: {schools[0]?.nameHi || 'उच्च माध्यमिक विद्यालय, ग्वालपारा'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-bold">
            ✓ मूल्यांकन केंद्र परीक्षक आईडी: EX-MDH-992
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl overflow-x-auto text-xs font-semibold">
        <button
          onClick={() => setActiveTab('evaluation')}
          className={`px-4 py-2 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'evaluation' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          1. ऑनलाइन मार्क्स एंट्री (Exam Evaluation)
        </button>
        <button
          onClick={() => setActiveTab('students')}
          className={`px-4 py-2 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'students' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          2. आवंटित छात्र सूची (Student List)
        </button>
        <button
          onClick={() => setActiveTab('training')}
          className={`px-4 py-2 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'training' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          3. शिक्षक प्रशिक्षण (Teacher Training)
        </button>
      </div>

      {/* Tab 1: Marks Entry */}
      {activeTab === 'evaluation' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700">वार्षिक परीक्षा 2026</span>
              <h3 className="text-base font-bold text-slate-900">
                सैद्धांतिक एवं प्रायोगिक अंक प्रविष्टि (Online Marks Entry Portal)
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600 font-semibold">विषय:</span>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold bg-white"
              >
                <option value="गणित (Mathematics)">गणित (103 - Mathematics)</option>
                <option value="विज्ञान (Science)">विज्ञान (104 - Science)</option>
                <option value="हिंदी (Hindi)">हिंदी (101 - Hindi)</option>
              </select>
            </div>
          </div>

          {savedSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>अंक प्रविष्टि सफलतापूर्वक काउंसिल सर्वर पर सहेजी गई व ऑडिट लॉग दर्ज हुआ।</span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">रोल नंबर</th>
                  <th className="py-2.5 px-3">परीक्षार्थी का नाम</th>
                  <th className="py-2.5 px-3">पूर्णांक</th>
                  <th className="py-2.5 px-3">प्राप्तांक (Theory Marks)</th>
                  <th className="py-2.5 px-3 text-center">स्थिति</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {studentMarks.map((sm) => (
                  <tr key={sm.rollNo} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-900">53001 - {sm.rollNo}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">{sm.name}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-600">100</td>
                    <td className="py-2.5 px-3">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={sm.theory}
                        onChange={(e) => handleMarksChange(sm.rollNo, Number(e.target.value))}
                        className="w-20 px-2 py-1 border border-slate-300 rounded text-xs font-mono font-bold text-slate-900"
                      />
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        sm.status === 'सत्यापित' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {sm.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-200">
            <button
              onClick={handleSaveMarks}
              className="px-5 py-2.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>अंक सुरक्षित व सत्यापित करें (Submit & Sign)</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Student List */}
      {activeTab === 'students' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-900">
            कक्षा 10वीं - गणित वर्ग नामांकित छात्र (Class 10th Student List)
          </h3>
          <p className="text-xs text-slate-500">
            संबद्ध विद्यालय: {schools[0]?.nameHi || 'उच्च माध्यमिक विद्यालय, ग्वालपारा'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {studentMarks.map((s) => (
              <div key={s.rollNo} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div>
                  <strong className="text-slate-900 block">{s.name}</strong>
                  <span className="font-mono text-slate-500 text-[11px]">Roll: 53001-{s.rollNo}</span>
                </div>
                <span className="text-emerald-700 font-bold text-xs">उपस्थिति: 94%</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Teacher Training */}
      {activeTab === 'training' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-900">
            शिक्षक क्षमता संवर्धन व डिजिटल मूल्यांकन प्रशिक्षण 2026
          </h3>
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 space-y-2">
            <h4 className="font-bold text-slate-900 text-sm">प्रशिक्षण मॉड्यूल 1: ओएमआर एवं डिजिटल मार्किंग तकनीक</h4>
            <p>
              काउंसिल द्वारा निर्देशित मानकों के तहत त्रुटिहीन उत्तरपुस्तिका जांच एवं समयबद्ध पोर्टल प्रविष्टि हेतु 4 घंटे का ई-लर्निंग मॉड्यूल।
            </p>
            <div className="pt-2 text-emerald-700 font-bold">
              स्थिति: 100% पूर्ण (सर्टिफिकेट जारी) ✓
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
