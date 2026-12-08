import React, { useState } from 'react';
import { AuthRole, PortalRole } from '../types';
import { 
  Building2, 
  ShieldCheck, 
  UserCheck, 
  School, 
  GraduationCap, 
  MapPin, 
  Clock, 
  ChevronDown, 
  LogIn, 
  LogOut,
  ExternalLink,
  CheckCircle2
  ,Menu, X
} from 'lucide-react';
import { BSEDRCLogo } from './BSEDRCLogo';

interface Props {
  currentRole: PortalRole;
  onSelectRole: (role: PortalRole) => void;
  authenticatedRole: PortalRole | null;
  canManageAttendance: boolean;
  onLogout: () => void;
  lang: 'hi' | 'en';
  onToggleLang: () => void;
  onOpenResultModal: () => void;
  onOpenAttendanceModal: () => void;
  onOpenGallery: () => void;
  onOpenStudentCorner: () => void;
  isStudentCornerPage?: boolean;
}

export const HeaderNavbar: React.FC<Props> = ({
  currentRole,
  onSelectRole,
  authenticatedRole,
  canManageAttendance,
  onLogout,
  lang,
  onToggleLang,
  onOpenResultModal,
  onOpenAttendanceModal,
  onOpenGallery,
  onOpenStudentCorner,
  isStudentCornerPage = false,
}) => {
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const closeMobile = () => setMobileMenuOpen(false);
  const mobileAction = (action: () => void) => { action(); closeMobile(); };

  const roleLabels: Record<AuthRole, { hi: string; en: string; icon: any; desc: string }> = {
    admin: { 
      hi: 'सुपर एडमिन कंट्रोल पैनल', 
      en: 'Super Admin Control Panel', 
      icon: ShieldCheck,
      desc: 'लाइव डेटा उपलब्ध होने पर जिले, ब्लॉक और छात्र संख्या दिखेगी' 
    },
    district: { 
      hi: 'जिला समन्वयक पोर्टल', 
      en: 'District Coordinator', 
      icon: MapPin,
      desc: 'मधेपुरा / सहरसा - ब्लॉक व आवेदन सत्यापन' 
    },
    block: { 
      hi: 'प्रखंड समन्वयक पोर्टल', 
      en: 'Block Coordinator', 
      icon: Building2,
      desc: 'ग्वालपारा / उदाकिशुनगंज - विद्यालय निरीक्षण' 
    },
    school: { 
      hi: 'विद्यालय प्रशासन', 
      en: 'School Admin Portal', 
      icon: School,
      desc: 'छात्र पंजीकरण, आवेदन व प्रवेश पत्र' 
    },
    teacher: { 
      hi: 'शिक्षक कॉर्नर', 
      en: 'Teacher Portal', 
      icon: GraduationCap,
      desc: 'कक्षा मूल्यांकन व ऑनलाइन मार्क्स प्रविष्टि' 
    },
    student: { 
      hi: 'विद्यार्थी कॉर्नर', 
      en: 'Student Portal', 
      icon: UserCheck,
      desc: '7-चरणीय ट्रैकर, प्रवेश पत्र व डिजिटल अंकपत्र' 
    },
    staff: { 
      hi: 'कर्मचारी जीपीएस उपस्थिति', 
      en: 'Staff Attendance Portal', 
      icon: Clock,
      desc: 'स्मार्ट जीपीएस पंच, जिओ-फेंसिंग व मासिक रिपोर्ट' 
    },
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      {/* Official Top Tricolor Hairline Accent */}
      <div className="h-1 w-full bg-gradient-to-r from-amber-500 via-white to-emerald-600" />

      {/* Main Top Bar: brand, centered navigation, and account actions */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark with Authoritative Official BSEDRC Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <button 
            onClick={() => onSelectRole('public')} 
            className="flex items-center gap-3 text-left group cursor-pointer focus:outline-hidden"
          >
            <BSEDRCLogo className="w-12 h-12" />
            <div className="flex flex-col">
              <span className="font-extrabold text-slate-900 text-sm sm:text-base md:text-lg tracking-tight leading-tight group-hover:text-amber-700 transition-colors">
                {lang === 'hi' ? 'बिहार राज्य शैक्षिक विकास एवं अनुसंधान परिषद्' : 'Bihar Rajya Shaikshanik Vikas Evam Anusandhan Parishad'}
              </span>
              <span className="text-[11px] font-semibold text-slate-500 tracking-wider uppercase mt-0.5">
                BSEDRC · Madhepura (Bihar) · bsedrc.in
              </span>
            </div>
          </button>
        </div>

        {/* Zone 2: Concise Nav Links */}
        <nav className="hidden min-w-0 flex-1 items-center justify-end gap-1 text-sm font-semibold text-slate-700 lg:flex">
          <button 
            onClick={() => onSelectRole('public')}
            className={`inline-flex h-10 items-center justify-center whitespace-nowrap rounded-xl border px-2.5 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:bg-amber-50 cursor-pointer ${currentRole === 'public' ? 'border-amber-300 bg-amber-50 text-amber-700 font-bold' : 'border-slate-200 bg-white text-slate-700'}`}
          >
            {lang === 'hi' ? 'होम' : 'Home'}
          </button>
          <button 
            onClick={onOpenResultModal}
            className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-xl border border-slate-200 bg-white px-2.5 text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:bg-amber-50 cursor-pointer"
          >
            {lang === 'hi' ? 'परीक्षा परिणाम' : 'Exam Results'}
          </button>
          <button
            onClick={onOpenGallery}
            className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-xl border border-slate-200 bg-white px-2.5 text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:bg-amber-50 cursor-pointer"
          >
            {lang === 'hi' ? 'गैलरी' : 'Gallery'}
          </button>
          {canManageAttendance && (
            <button 
              onClick={onOpenAttendanceModal}
              className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-xl border border-slate-200 bg-white px-2.5 text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:bg-amber-50 cursor-pointer gap-1.5"
            >
              <Clock className="w-4 h-4 text-blue-600" />
              {lang === 'hi' ? 'स्मार्ट उपस्थिति' : 'GPS Attendance'}
            </button>
          )}
          <button 
            onClick={onOpenStudentCorner}
            className={`inline-flex h-10 items-center justify-center whitespace-nowrap rounded-xl border px-2.5 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:bg-amber-50 cursor-pointer ${currentRole === 'student' || isStudentCornerPage ? 'border-amber-300 bg-amber-50 text-amber-700 font-bold' : 'border-slate-200 bg-white text-slate-700'}`}
          >
            {lang === 'hi' ? 'विद्यार्थी कॉर्नर' : 'Student Corner'}
          </button>
        </nav>

        {/* Zone 3: Primary Action & Role Switcher */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button type="button" onClick={() => setMobileMenuOpen(true)} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 text-slate-700 lg:hidden" aria-label="Open navigation"><Menu className="h-5 w-5" /></button>
          {/* Language Toggle */}
          <button
            onClick={onToggleLang}
            className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-lg border border-slate-300 px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 cursor-pointer"
            title="भाषा बदलें (Change Language)"
          >
            {lang === 'hi' ? 'English' : 'हिंदी'}
          </button>

          {/* Role Portal Selector Dropdown */}
          {authenticatedRole && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-bold text-red-700 shadow-sm transition-colors hover:bg-red-100 md:text-sm"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{lang === 'hi' ? 'लॉग आउट' : 'Logout'}</span>
            </button>
          )}
          <div className="relative">
            <button
              onClick={() => onSelectRole(authenticatedRole && authenticatedRole !== 'public' ? authenticatedRole : 'admin')}
              className="flex h-10 items-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white shadow-xs transition-all hover:bg-slate-800 cursor-pointer md:text-sm"
            >
              <LogIn className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {authenticatedRole && authenticatedRole !== 'public'
                  ? (lang === 'hi' ? roleLabels[authenticatedRole].hi : roleLabels[authenticatedRole].en)
                  : (lang === 'hi' ? 'लॉगिन' : 'Login')}
              </span>
              <span className="hidden" aria-hidden="true"><ChevronDown className="w-3.5 h-3.5 opacity-80" /></span>
            </button>

            {false && roleMenuOpen && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setRoleMenuOpen(false)} 
                />
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 z-50 p-2 py-3 divide-y divide-slate-100">
                  <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {lang === 'hi' ? 'भूमिका चुनकर लॉगिन करें' : 'Sign in to your position'}
                  </div>
                  <div className="pt-2 space-y-1">
                    {(Object.keys(roleLabels) as AuthRole[]).map((r) => {
                      const item = roleLabels[r];
                      const Icon = item.icon;
                      const isActive = currentRole === r;
                      return (
                        <button
                          key={r}
                          onClick={() => {
                            onSelectRole(r);
                            setRoleMenuOpen(false);
                          }}
                          className={`w-full text-left flex items-start gap-3 p-2.5 rounded-lg text-xs transition-colors cursor-pointer ${
                            isActive ? 'bg-amber-50 text-amber-900 font-bold' : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div className={`p-1.5 rounded-md mt-0.5 ${isActive ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="truncate">{lang === 'hi' ? item.hi : item.en}</span>
                              {isActive && <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 shrink-0 ml-1" />}
                            </div>
                            <p className="text-[11px] text-slate-500 font-normal truncate mt-0.5">
                              {item.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {authenticatedRole && (
                    <button
                      onClick={() => {
                        onLogout();
                        setRoleMenuOpen(false);
                      }}
                      className="mt-2 inline-flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100"
                      title={lang === 'hi' ? 'लॉग आउट' : 'Log out'}
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>{lang === 'hi' ? 'लॉग आउट' : 'Log out'}</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      {mobileMenuOpen && <>
        <div className="fixed inset-0 z-50 bg-slate-950/50 lg:hidden" onClick={closeMobile} />
        <aside className="fixed inset-y-0 right-0 z-[60] flex min-h-screen w-[min(88vw,360px)] flex-col overflow-y-auto bg-white p-5 shadow-2xl lg:hidden" aria-label="Mobile navigation">
          <div className="mb-6 flex items-center justify-between border-b border-slate-200 pb-4"><span className="text-lg font-black text-slate-900">Navigation</span><button type="button" onClick={closeMobile} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label="Close navigation"><X className="h-5 w-5" /></button></div>
          <div className="space-y-2">
            <button onClick={() => mobileAction(() => onSelectRole('public'))} className="mobile-nav-item">{lang === 'hi' ? 'होम' : 'Home'}</button>
            <button onClick={() => mobileAction(onOpenResultModal)} className="mobile-nav-item">{lang === 'hi' ? 'परीक्षा परिणाम' : 'Exam Results'}</button>
            <button onClick={() => mobileAction(onOpenGallery)} className="mobile-nav-item">{lang === 'hi' ? 'गैलरी' : 'Gallery'}</button>
            <button onClick={() => mobileAction(onOpenStudentCorner)} className="mobile-nav-item">{lang === 'hi' ? 'विद्यार्थी कॉर्नर' : 'Student Corner'}</button>
            {canManageAttendance && <button onClick={() => mobileAction(onOpenAttendanceModal)} className="mobile-nav-item">{lang === 'hi' ? 'स्मार्ट उपस्थिति' : 'GPS Attendance'}</button>}
            <button onClick={() => mobileAction(onToggleLang)} className="mobile-nav-item">{lang === 'hi' ? 'English' : 'हिंदी'}</button>
            {authenticatedRole ? <button onClick={() => mobileAction(onLogout)} className="mobile-nav-item text-red-700">{lang === 'hi' ? 'लॉग आउट' : 'Logout'}</button> : <button onClick={() => mobileAction(() => onSelectRole('admin'))} className="mobile-nav-item bg-slate-900 text-white">{lang === 'hi' ? 'लॉगिन' : 'Login'}</button>}
          </div>
        </aside>
      </>}
    </header>
  );
};
