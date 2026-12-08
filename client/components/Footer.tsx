import React from 'react';
import { Phone, Mail, Clock, ShieldCheck, ExternalLink } from 'lucide-react';
import { PortalRole } from '../types';

interface Props {
  lang: 'hi' | 'en';
  onSelectRole: (role: PortalRole) => void;
  canManageAttendance: boolean;
  onOpenAttendanceModal: () => void;
  onOpenGrievance?: () => void;
}

export const Footer: React.FC<Props> = ({
  lang,
  onSelectRole,
  canManageAttendance,
  onOpenAttendanceModal,
  onOpenGrievance,
}) => {
  return (
    <footer className="bg-slate-950 text-slate-300 text-xs border-t border-slate-800">
      {/* 4 Columns matching Document 3 Page 2 Specification */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: त्वरित लिंक (Quick Links) */}
          <div>
            <h3 className="text-white font-bold text-sm tracking-wide mb-4 pb-2 border-b border-slate-800 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-500" />
              <span>{lang === 'hi' ? 'त्वरित लिंक (Quick Links)' : 'Quick Links'}</span>
            </h3>
            <ul className="space-y-2.5 text-slate-400">
              <li>
                <a href="#privacy" className="hover:text-amber-400 transition-colors">
                  गोपनीयता नीति (Privacy Policy)
                </a>
              </li>
              <li>
                <a href="#terms" className="hover:text-amber-400 transition-colors">
                  नियम एवं शर्तें (Terms & Conditions)
                </a>
              </li>
              <li>
                <a href="#disclaimer" className="hover:text-amber-400 transition-colors">
                  डिस्क्लेमर (Disclaimer)
                </a>
              </li>
              <li>
                <a href="#sitemap" className="hover:text-amber-400 transition-colors">
                  साइटमैप (Sitemap)
                </a>
              </li>
              <li>
                <a href="#copyright" className="hover:text-amber-400 transition-colors">
                  कॉपीराइट नीति (Copyright Policy)
                </a>
              </li>
              <li>
                <a href="#hyperlink" className="hover:text-amber-400 transition-colors">
                  हाइपरलिंकिंग नीति (Hyperlinking Policy)
                </a>
              </li>
            </ul>
          </div>

          {/* Column 2: संबद्ध पोर्टल (Portals) */}
          <div>
            <h3 className="text-white font-bold text-sm tracking-wide mb-4 pb-2 border-b border-slate-800">
              {lang === 'hi' ? 'संबद्ध पोर्टल (Portals)' : 'Affiliated Portals'}
            </h3>
            <ul className="space-y-2.5 text-slate-400">
              <li>
                <button
                  onClick={() => onSelectRole('student')}
                  className="hover:text-amber-400 transition-colors cursor-pointer text-left"
                >
                  विद्यार्थी पोर्टल (Student Portal)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectRole('teacher')}
                  className="hover:text-amber-400 transition-colors cursor-pointer text-left"
                >
                  शिक्षक पोर्टल (Teacher Portal)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectRole('school')}
                  className="hover:text-amber-400 transition-colors cursor-pointer text-left"
                >
                  विद्यालय संबद्धता पोर्टल (School Affiliation)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectRole('district')}
                  className="hover:text-amber-400 transition-colors cursor-pointer text-left"
                >
                  जिला समन्वयक मॉड्यूल (District Portal)
                </button>
              </li>
              {canManageAttendance && (
                <li>
                  <button
                    onClick={onOpenAttendanceModal}
                    className="hover:text-amber-400 transition-colors cursor-pointer text-left"
                  >
                    कर्मचारी जीपीएस उपस्थिति (Staff GPS)
                  </button>
                </li>
              )}
              <li>
                <button
                  onClick={onOpenGrievance}
                  className="text-amber-400 hover:text-amber-300 transition-colors cursor-pointer font-medium"
                >
                  शिकायत निवारण प्रणाली (Grievance Portal)
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: हेल्पलाइन व संपर्क (Helpline & Contact) */}
          <div>
            <h3 className="text-white font-bold text-sm tracking-wide mb-4 pb-2 border-b border-slate-800">
              {lang === 'hi' ? 'हेल्पलाइन व संपर्क' : 'Helpline & Support'}
            </h3>
            <div className="space-y-3 text-slate-400">
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[11px] text-slate-500">आधिकारिक मोबाइल नंबर:</span>
                  <a href="tel:7070530080" className="text-white font-mono text-sm hover:text-amber-400 font-bold">
                    7070530080
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[11px] text-slate-500">आधिकारिक ई-मेल:</span>
                  <a href="mailto:info@bsedrc.in" className="hover:text-amber-400 font-mono text-xs">
                    info@bsedrc.in
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[11px] text-slate-500">कार्यालय समय (Office Hours):</span>
                  <span>सोमवार से शनिवार: 10:00 AM - 05:00 PM</span>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800 leading-relaxed">
                <span className="text-slate-500 block font-semibold">कार्यालय पता:</span>
                नेहा भवन, सहरसा रोड, कॉमर्स कॉलेज के पास, वार्ड नं. 22, मधेपुरा, बिहार – 852113
              </div>

              <div className="text-[11px] text-slate-400 pt-1">
                <span className="text-slate-500">सचिव (Sachiv):</span> <span className="text-white font-medium">बिभीषण कुमार (Bibhishan Kumar)</span>
              </div>
            </div>
          </div>

          {/* Column 4: कॉपीराइट व स्वामित्व (Copyright & Technical Details) */}
          <div>
            <h3 className="text-white font-bold text-sm tracking-wide mb-4 pb-2 border-b border-slate-800">
              {lang === 'hi' ? 'कॉपीराइट व संगठन' : 'Copyright & Organization'}
            </h3>
            <p className="text-slate-300 text-xs leading-relaxed mb-3 font-semibold">
              © 2026 बिहार राज्य शैक्षिक विकास एवं अनुसंधान परिषद् (BSEDRC).
            </p>
            <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
              आधिकारिक वेबसाइट: <a href="https://bsedrc.in" target="_blank" rel="noreferrer" className="text-amber-400 hover:underline">https://bsedrc.in</a>
            </p>
            <p className="text-[11px] text-slate-500 leading-relaxed mb-3">
              इस वेबसाइट की विषय-वस्तु का प्रबंधन एवं संचालन बिहार राज्य शैक्षिक विकास एवं अनुसंधान परिषद् द्वारा किया जाता है।
            </p>
            <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800 text-[11px] text-slate-400 space-y-1">
              <div><span className="text-slate-500">सिस्टम संस्करण:</span> <span className="font-mono text-amber-400">v4.0 Enterprise</span></div>
              <div><span className="text-slate-500">वेबसाइट:</span> <span className="font-mono text-white">bsedrc.in</span></div>
              <div><span className="text-slate-500">डेटाबेस आर्किटेक्चर:</span> <span>PostgreSQL / Supabase Tier</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Sub-bar */}
      <div className="bg-slate-900 py-3 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-2">
          <span>बिहार राज्य शैक्षिक विकास एवं अनुसंधान परिषद् (BSEDRC) · मधेपुरा, बिहार</span>
          <div className="flex items-center gap-4 text-slate-400">
            <span>आधिकारिक पोर्टल</span>
            <span>·</span>
            <a href="https://bsedrc.in" className="hover:text-amber-400">bsedrc.in</a>
            <span>·</span>
            <a href="tel:7070530080" className="hover:text-amber-400">मो. 7070530080</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
