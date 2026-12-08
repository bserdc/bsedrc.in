import React, { useState } from 'react';
import { X, MapPin, Clock, ShieldCheck, CheckCircle2, AlertTriangle, Smartphone } from 'lucide-react';
import { api } from '../services/api';
import { StaffItem } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  lang: 'hi' | 'en';
  staffList: StaffItem[];
  onAttendanceSuccess?: () => void;
}

export const GpsAttendanceModal: React.FC<Props> = ({
  isOpen,
  onClose,
  lang,
  staffList,
  onAttendanceSuccess,
}) => {
  const [selectedStaffId, setSelectedStaffId] = useState(staffList[0]?.id || 'stf-1');
  const [simulatedLat, setSimulatedLat] = useState('25.9234');
  const [simulatedLng, setSimulatedLng] = useState('86.8921');
  const [deviceUuid] = useState('IMEI-8639201847190');
  const [loading, setLoading] = useState(false);
  const [resultMsg, setResultMsg] = useState<{ type: 'success' | 'error'; text: string; details?: any } | null>(null);

  if (!isOpen) return null;

  const currentStaff = staffList.find((s) => s.id === selectedStaffId) || staffList[0];

  const handlePunch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResultMsg(null);

    try {
      const res = await api.punchAttendance({
        staffId: selectedStaffId,
        lat: parseFloat(simulatedLat),
        lng: parseFloat(simulatedLng),
        deviceUuid,
      });

      setResultMsg({
        type: 'success',
        text: res.message,
        details: res.data,
      });

      if (onAttendanceSuccess) {
        onAttendanceSuccess();
      }
    } catch (err: any) {
      setResultMsg({
        type: 'error',
        text: err.message || 'उपस्थिति दर्ज करने में त्रुटि हुई।',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-base font-bold">
                {lang === 'hi' ? 'GPS-आधारित स्मार्ट उपस्थिति व्यवस्था' : 'Smart GPS Geo-Fenced Attendance'}
              </h2>
              <p className="text-xs text-slate-300">
                सुरक्षित ऑटो-सत्यापन · NTP Time Server Sync · Biometric / Geofence Logic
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
        <div className="p-6 space-y-4">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <strong>सत्यापन मानक (NTP Protocol):</strong> जीपीएस निर्देशांक, वास्तविक समय एवं डिवाइस आईडी का स्वतः मिलान निर्धारित कार्यस्थल (BRC Center) की 50 मीटर जिओ-फेंस परिधि से किया जाता है।
            </div>
          </div>

          <form onSubmit={handlePunch} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                कर्मचारी चुनें (Select Staff Member)
              </label>
              <select
                value={selectedStaffId}
                onChange={(e) => setSelectedStaffId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-amber-500"
              >
                {staffList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.staffCode} - {s.nameHi} ({s.designation})
                  </option>
                ))}
              </select>
            </div>

            {currentStaff && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
                <div><span className="text-slate-500">पदनाम:</span> <strong className="text-slate-800">{currentStaff.designation}</strong></div>
                <div><span className="text-slate-500">कार्यस्थल (Geofenced Workplace):</span> <strong className="text-slate-800">{currentStaff.workplace}</strong></div>
                <div><span className="text-slate-500">वर्तमान स्थिति:</span> <span className="font-bold text-emerald-700">{currentStaff.todayStatus} ({currentStaff.todayWorkingHours || 'आज पंच लंबित'})</span></div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-red-500" />
                  <span>GPS Latitude (°N)</span>
                </label>
                <input
                  type="text"
                  value={simulatedLat}
                  onChange={(e) => setSimulatedLat(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-100 border border-slate-300 rounded-md font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-blue-500" />
                  <span>GPS Longitude (°E)</span>
                </label>
                <input
                  type="text"
                  value={simulatedLng}
                  onChange={(e) => setSimulatedLng(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-100 border border-slate-300 rounded-md font-mono text-xs"
                />
              </div>
            </div>

            <div className="p-2.5 bg-slate-100 rounded-lg text-[11px] text-slate-600 flex items-center justify-between font-mono">
              <span className="flex items-center gap-1">
                <Smartphone className="w-3.5 h-3.5 text-slate-500" />
                <span>Device UUID:</span>
              </span>
              <span>{deviceUuid}</span>
            </div>

            {resultMsg && (
              <div
                className={`p-3 rounded-lg text-xs flex items-start gap-2 ${
                  resultMsg.type === 'success'
                    ? 'bg-emerald-50 border border-emerald-300 text-emerald-800'
                    : 'bg-red-50 border border-red-300 text-red-800'
                }`}
              >
                {resultMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-semibold">{resultMsg.text}</div>
                  {resultMsg.details && (
                    <div className="mt-1 font-mono text-[11px] text-emerald-700">
                      पंच समय: {resultMsg.details.inTime} | स्थिति: {resultMsg.details.status} | जिओ-फेंस: मान्य
                    </div>
                  )}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Clock className="w-4 h-4" />
              <span>{loading ? 'जीपीएस सत्यापित हो रहा है...' : 'पंच इन / पंच आउट दर्ज करें (Mark Attendance)'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
