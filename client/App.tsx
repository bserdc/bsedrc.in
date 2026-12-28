import React, { useState, useEffect } from 'react';
import { HeaderNavbar } from './components/HeaderNavbar';
import { Footer } from './components/Footer';
import { NoticeTicker } from './components/NoticeTicker';
import { ResultModal } from './components/ResultModal';
import { CertificateModal } from './components/CertificateModal';
import { AdmitCardModal } from './components/AdmitCardModal';
import { GpsAttendanceModal } from './components/GpsAttendanceModal';
import { GrievanceModal } from './components/GrievanceModal';
import { PaymentModal } from './components/PaymentModal';
import { RegistrationCardModal } from './components/RegistrationCardModal';
import { ScholarshipRegistration } from './pages/ScholarshipRegistration';
import { NoticeModal } from './components/NoticeModal';

import { PublicPortal } from './pages/PublicPortal';
import { GalleryPage } from './pages/GalleryPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminSectionPage } from './pages/AdminSectionPage';
import { RegistrationDashboard } from './pages/RegistrationDashboard';
import { ExamManagement } from './pages/ExamManagement';
import { AdminContentPage } from './pages/AdminContentPage';
import { AdminDataRecovery } from './pages/AdminDataRecovery';
import { SchoolManagement } from './pages/SchoolManagement';
import { DistrictPortal } from './pages/DistrictPortal';
import { BlockPortal } from './pages/BlockPortal';
import { SchoolPortal } from './pages/SchoolPortal';
import { TeacherPortal } from './pages/TeacherPortal';
import { StudentPortal } from './pages/StudentPortal';
import { StaffAttendancePortal } from './pages/StaffAttendancePortal';
import { LoginPage } from './pages/LoginPage';
import { ScholarshipStudents } from './pages/ScholarshipStudents';
import { HelpdeskAdmin } from './pages/HelpdeskAdmin';

import { api, apiFetch } from './services/api';
import { 
  AuthRole,
  PortalRole, 
  DashboardMetrics, 
  StaffItem, 
  StudentApplicationItem, 
  NoticeItem, 
  SchoolItem, 
  AuditLogItem,
  DigitalCertificateData
} from './types';

const AUTH_TOKEN_KEY = 'bsedrc.authToken';
const LOGIN_ROLE_KEY = 'bsedrc.loginRole';
const REGISTRATION_RETURN_STATE_KEY = 'bsedrcRegistrationReturn';
const authRoles: AuthRole[] = ['admin', 'district', 'block', 'school', 'teacher', 'student', 'staff'];

function isAuthRole(value: unknown): value is AuthRole {
  return typeof value === 'string' && authRoles.some((role) => role === value);
}

interface AuthenticatedUser {
  id: string;
  email: string | null;
  full_name: string | null;
  role: AuthRole;
}

type AppNavigation =
  | { page: 'public' }
  | { page: 'gallery' }
  | { page: 'student' }
  | { page: 'registration' }
  | { page: 'login'; role: AuthRole }
  | { page: 'portal'; role: AuthRole };

const NAVIGATION_STATE_KEY = 'bsedrcNavigation';

function isAppNavigation(value: unknown): value is AppNavigation {
  if (!value || typeof value !== 'object') return false;
  const navigation = value as Partial<AppNavigation>;
  return navigation.page === 'public' ||
    navigation.page === 'gallery' ||
    navigation.page === 'student' ||
    navigation.page === 'registration' ||
    ((navigation.page === 'login' || navigation.page === 'portal') &&
      isAuthRole(navigation.role));
}

function slugForNavigation(navigation: AppNavigation) {
  if (navigation.page === 'public') return '/';
  if (navigation.page === 'gallery') return '/gallery';
  if (navigation.page === 'student') return '/student-dashboard';
  if (navigation.page === 'registration') return '/student-registration';
  if (navigation.page === 'login') return `/login/${navigation.role}`;
  return navigation.role === 'student' ? '/student-portal' : `/${navigation.role}-dashboard`;
}

function navigationForPath(pathname: string): AppNavigation {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/gallery') return { page: 'gallery' };
  if (path === '/student-dashboard') return { page: 'student' };
  if (path === '/student-registration') return { page: 'registration' };
  const loginMatch = path.match(/^\/login\/(admin|district|block|school|teacher|student|staff)$/);
  if (loginMatch) return { page: 'login', role: loginMatch[1] as AuthRole };
  const portalMatch = path.match(/^\/(admin|district|block|school|teacher|student|staff)-dashboard$/);
  if (portalMatch) return { page: 'portal', role: portalMatch[1] as AuthRole };
  if (path === '/student-portal') return { page: 'portal', role: 'student' };
  if (path === '/admin' || path.startsWith('/admin/')) return { page: 'portal', role: 'admin' };
  return { page: 'public' };
}

export default function App() {
  const [currentRole, setCurrentRole] = useState<PortalRole>('public');
  const [currentPage, setCurrentPage] = useState<'public' | 'gallery' | 'student' | 'registration'>('public');
  const [pendingLoginRole, setPendingLoginRole] = useState<AuthRole | null>(null);
  const [authenticatedUser, setAuthenticatedUser] = useState<AuthenticatedUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [lang, setLang] = useState<'hi' | 'en'>('hi');

  // Modals
  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [resultSearchInputs, setResultSearchInputs] = useState({ registrationNo: '', rollNo: '' });
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [isAdmitCardModalOpen, setIsAdmitCardModalOpen] = useState(false);
  const [isGrievanceModalOpen, setIsGrievanceModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState<NoticeItem | null>(null);
  const [isRegistrationModalOpen, setIsRegistrationModalOpen] = useState(() => localStorage.getItem('bsedrc.registrationPage') === 'open');
  const [isScholarshipModalOpen, setIsScholarshipModalOpen] = useState(false);
  const [isEmployeeRegistrationOpen, setIsEmployeeRegistrationOpen] = useState(false);
  useEffect(() => {
    localStorage.setItem('bsedrc.registrationPage', isRegistrationModalOpen ? 'open' : 'home');
  }, [isRegistrationModalOpen]);

  useEffect(() => {
    const addPasswordToggle = () => {
      document.querySelectorAll<HTMLInputElement>('input[type="password"][placeholder*="current password"]').forEach((input) => {
        if (input.dataset.passwordToggleReady) return;
        input.dataset.passwordToggleReady = 'true';
        const parent = input.parentElement;
        if (!parent) return;
        const wrapper = document.createElement('div');
        wrapper.style.cssText = 'position:relative;width:100%;';
        parent.insertBefore(wrapper, input);
        wrapper.appendChild(input);
        input.style.paddingRight = '42px';
        const button = document.createElement('button');
        button.type = 'button'; button.title = 'Show password';
        button.setAttribute('aria-label', 'Show password');
        button.style.cssText = 'position:absolute;right:10px;top:50%;transform:translateY(-50%);background:transparent;border:0;padding:6px;cursor:pointer;color:#94a3b8;display:flex;align-items:center;';
        const eye = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>';
        const eyeOff = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-4.184 5.017m-6.31 1.41a10.75 10.75 0 0 1-9.29-6.427 1 1 0 0 1 0-.696A10.75 10.75 0 0 1 4.63 6.27m.843-.843L18.364 18.364"/><path d="M12 9a3 3 0 0 1 3 3"/></svg>';
        button.innerHTML = eye;
        button.onclick = () => { const visible = input.type === 'text'; input.type = visible ? 'password' : 'text'; button.innerHTML = visible ? eye : eyeOff; button.title = visible ? 'Show password' : 'Hide password'; button.setAttribute('aria-label', button.title); };
        wrapper.appendChild(button);
      });
    };
    addPasswordToggle();
    const observer = new MutationObserver(addPasswordToggle);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  const [selectedAdmitCardApp, setSelectedAdmitCardApp] = useState<StudentApplicationItem | undefined>(undefined);
  const [selectedCertData, setSelectedCertData] = useState<DigitalCertificateData | null>(null);

  // Live Data State
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalStudents: 0,
    registeredSchools: 0,
    totalStaff: 0,
    districtsCovered: 0,
    totalBlocks: 0,
    totalApplications: 0,
    pendingVerification: 0,
    activeExaminations: 0,
    presentStaffToday: 0,
    absentStaffToday: 0,
    pendingComplaints: 0,
  });
  const [staffList, setStaffList] = useState<StaffItem[]>([]);
  const [myStaff, setMyStaff] = useState<StaffItem | null>(null);
  const [applications, setApplications] = useState<StudentApplicationItem[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [schools, setSchools] = useState<SchoolItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [auditLogsError, setAuditLogsError] = useState('');
  const [loading, setLoading] = useState(true);
  const adminViews = ['dashboard', 'employees', 'gallery', 'registrations', 'scholarships', 'schools', 'notices', 'exams', 'recovery'] as const;
  type AdminView = typeof adminViews[number];
  const [adminView, setAdminView] = useState<AdminView>(() => {
    const saved = sessionStorage.getItem('bsedrc.adminView');
    return adminViews.includes(saved as AdminView) ? saved as AdminView : 'dashboard';
  });
  useEffect(() => { sessionStorage.setItem('bsedrc.adminView', adminView); }, [adminView]);
  useEffect(() => {
    if (currentRole !== 'admin' || pendingLoginRole) return;
    const adminPath = adminView === 'dashboard' ? '/admin' : `/admin/${adminView}`;
    if (window.location.pathname !== adminPath) window.history.replaceState(window.history.state, '', adminPath);
  }, [adminView, currentRole, pendingLoginRole]);
  const canManageAttendance =
    authenticatedUser?.role === 'district' || authenticatedUser?.role === 'block';
  const openAttendanceModal = () => {
    if (canManageAttendance) {
      setIsScholarshipModalOpen(false);
      setIsRegistrationModalOpen(false);
      setIsAttendanceModalOpen(true);
    }
  };

  const applyNavigation = (
    navigation: AppNavigation,
    user: AuthenticatedUser | null = authenticatedUser,
  ) => {
    setCurrentPage(
      navigation.page === 'gallery'
        ? 'gallery'
        : navigation.page === 'student'
          ? 'student'
          : navigation.page === 'registration'
            ? 'registration'
          : 'public',
    );

    if (navigation.page === 'login') {
      sessionStorage.setItem(LOGIN_ROLE_KEY, navigation.role);
    } else {
      sessionStorage.removeItem(LOGIN_ROLE_KEY);
    }

    if (navigation.page === 'public' || navigation.page === 'gallery' || navigation.page === 'student' || navigation.page === 'registration') {
      setCurrentRole('public');
      setPendingLoginRole(null);
      return;
    }

    if (navigation.page === 'login') {
      setCurrentRole('public');
      setPendingLoginRole(navigation.role);
      return;
    }

    if (user?.role === navigation.role) {
      setCurrentRole(navigation.role);
      setPendingLoginRole(null);
    } else {
      setCurrentRole('public');
      setPendingLoginRole(navigation.role);
    }
  };

  const navigateTo = (
    navigation: AppNavigation,
    replace = false,
    user: AuthenticatedUser | null = authenticatedUser,
  ) => {
    setIsScholarshipModalOpen(false);
    if (navigation.page === 'registration') setIsRegistrationModalOpen(true);
    else setIsRegistrationModalOpen(false);
    const currentNavigation = window.history.state?.[NAVIGATION_STATE_KEY];
    if (
      isAppNavigation(currentNavigation) &&
      JSON.stringify(currentNavigation) === JSON.stringify(navigation)
    ) {
      applyNavigation(navigation, user);
      return;
    }

    const nextHistoryState = {
      ...(window.history.state ?? {}),
      [NAVIGATION_STATE_KEY]: navigation,
    };
    if (navigation.page === 'registration' && isAppNavigation(currentNavigation)) {
      nextHistoryState[REGISTRATION_RETURN_STATE_KEY] = currentNavigation;
    } else {
      delete nextHistoryState[REGISTRATION_RETURN_STATE_KEY];
    }
    const nextPath = slugForNavigation(navigation);
    if (replace) {
      window.history.replaceState(nextHistoryState, '', nextPath);
    } else {
      window.history.pushState(nextHistoryState, '', nextPath);
    }
    applyNavigation(navigation, user);
  };

  const loadData = async () => {
    try {
      const [m, s, a, n, sch, aud, mine] = await Promise.all([
        api.getMetrics().catch(() => metrics),
        api.getStaff().catch(() => []),
        api.getApplications().catch(() => []),
        api.getNotices().catch(() => []),
        api.getSchools().catch(() => []),
        api.getAuditLogs()
          .then((logs) => ({ logs, error: '' }))
          .catch((error: unknown) => {
            console.error('[BSEDRC] Unable to load audit logs:', error);
            return { logs: [], error: 'ऑडिट लॉग लोड नहीं हो सका।' };
          }),
        authenticatedUser?.role === 'staff' ? api.getMyStaff().catch(() => null) : Promise.resolve(null),
      ]);
      if (m) setMetrics(m);
      if (s) setStaffList(s);
      if (mine) setMyStaff({ ...(staffList[0] as any), ...(mine as any) } as StaffItem);
      if (a) setApplications(a);
      if (n) setNotices(n);
      if (sch) setSchools(sch);
      setAuditLogs(aud.logs);
      setAuditLogsError(aud.error);
    } catch (e) {
      console.error('[BSEDRC] Error loading state:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authenticatedUser) loadData();
  }, [authenticatedUser]);

  useEffect(() => {
    api.getNotices()
      .then(setNotices)
      .catch((error) => console.error('[BSEDRC] Unable to load public notices:', error));
  }, []);

  useEffect(() => {
    const existingNavigation = window.history.state?.[NAVIGATION_STATE_KEY];
    if (!isAppNavigation(existingNavigation)) {
      const savedLoginRole = sessionStorage.getItem(LOGIN_ROLE_KEY);
        const initialNavigation: AppNavigation = isAuthRole(savedLoginRole)
        ? { page: 'login', role: savedLoginRole }
        : navigationForPath(window.location.pathname);
      window.history.replaceState(
        {
          ...(window.history.state ?? {}),
          [NAVIGATION_STATE_KEY]: initialNavigation,
        },
        '',
      );
      const adminPathMatch = window.location.pathname.match(/^\/admin\/(dashboard|employees|gallery|registrations|schools|notices|exams)$/);
      if (adminPathMatch) setAdminView(adminPathMatch[1] as AdminView);
      applyNavigation(initialNavigation);
      if (initialNavigation.page === 'registration') setIsRegistrationModalOpen(true);
    }

    const handlePopState = (event: PopStateEvent) => {
      const navigation = event.state?.[NAVIGATION_STATE_KEY];
      setIsScholarshipModalOpen(false);
      setIsRegistrationModalOpen(false);
      applyNavigation(isAppNavigation(navigation) ? navigation : { page: 'public' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [authenticatedUser]);

  useEffect(() => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) {
      setAuthChecking(false);
      return;
    }

    let active = true;
    apiFetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (response) => {
        const result = await response.json();
        const user = result.data;
        if (
          !response.ok ||
          !result.success ||
          typeof user?.id !== 'string' ||
          !isAuthRole(user?.role) ||
          typeof user?.is_active !== 'boolean' ||
          !user.is_active
        ) {
          throw new Error(result.message || 'Unable to restore login session');
        }
        if (!active) return;
        const restoredUser: AuthenticatedUser = {
          id: user.id,
          email: typeof user.email === 'string' ? user.email : null,
          full_name: typeof user.full_name === 'string' ? user.full_name : null,
          role: user.role,
        };
        setAuthenticatedUser(restoredUser);
        const currentNavigation = window.history.state?.[NAVIGATION_STATE_KEY];
        if (!isAppNavigation(currentNavigation)) {
          navigateTo({ page: 'portal', role: user.role }, true, restoredUser);
        } else {
          applyNavigation(currentNavigation, restoredUser);
        }
      })
      .catch(() => {
        if (active) localStorage.removeItem(AUTH_TOKEN_KEY);
      })
      .finally(() => {
        if (active) setAuthChecking(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSelectRole = (role: PortalRole) => {
    if (role === 'public') {
      navigateTo({ page: 'public' });
      return;
    }

    if (authenticatedUser?.role === role) {
      navigateTo({ page: 'portal', role });
      return;
    }

    if (authenticatedUser) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      setAuthenticatedUser(null);
    }
    navigateTo({ page: 'login', role });
  };

  const handleLoginSuccess = (user: AuthenticatedUser, accessToken: string) => {
    localStorage.setItem(AUTH_TOKEN_KEY, accessToken);
    setAuthenticatedUser(user);
    navigateTo({ page: 'portal', role: user.role }, true, user);
  };

  const handleLogout = () => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    setAuthenticatedUser(null);
    navigateTo({ page: 'public' });
  };

  const handleOpenAdmitCard = (app: StudentApplicationItem) => {
    setSelectedAdmitCardApp(app);
    setIsAdmitCardModalOpen(true);
  };

  const handleOpenCertWithNo = async (certNo: string) => {
    try {
      const data = await api.verifyCertificate(certNo);
      setSelectedCertData(data);
      setIsCertModalOpen(true);
    } catch {
      setIsCertModalOpen(true);
    }
  };

  return (
    <div className={`${pendingLoginRole ? 'min-h-screen bg-[#020617]' : 'min-h-screen flex flex-col bg-slate-100'} font-sans text-slate-900`}>
      {/* 1. Header Navbar adhering to Top Bar Contract */}
      {!pendingLoginRole && <HeaderNavbar
        currentRole={currentRole}
        onSelectRole={handleSelectRole}
        authenticatedRole={authenticatedUser?.role ?? null}
        canManageAttendance={canManageAttendance}
        onLogout={handleLogout}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'hi' ? 'en' : 'hi'))}
        onOpenResultModal={() => {
          setIsScholarshipModalOpen(false);
          setIsRegistrationModalOpen(false);
          setIsResultModalOpen(true);
        }}
        onOpenAttendanceModal={openAttendanceModal}
        onOpenGallery={() => navigateTo({ page: 'gallery' })}
        onOpenStudentCorner={() => navigateTo({ page: 'student' })}
        isStudentCornerPage={currentPage === 'student'}
      />}

      {/* 2. Notice Ticker */}
      {!pendingLoginRole && <NoticeTicker
        notices={notices}
        lang={lang}
        onNoticeClick={(notice) => {
          setIsScholarshipModalOpen(false);
          setSelectedNotice(notice);
        }}
      />}

      {isRegistrationModalOpen && (
        <RegistrationCardModal
          isOpen={true}
          onClose={() => {
            setIsRegistrationModalOpen(false);
            const returnNavigation = window.history.state?.[REGISTRATION_RETURN_STATE_KEY];
            if (isAppNavigation(returnNavigation)) {
              window.history.back();
            } else if (window.location.pathname === '/student-registration') {
              navigateTo({ page: 'public' }, true);
            }
          }}
          lang={lang}
        />
      )}

      {/* 3. Main View Portals */}
      {!isRegistrationModalOpen && <main className="flex-1">
        {isScholarshipModalOpen ? (
          <ScholarshipRegistration isOpen onClose={() => setIsScholarshipModalOpen(false)} />
        ) : (
          <>
        {authChecking && (
          <div className="flex min-h-[40vh] items-center justify-center text-sm font-semibold text-slate-500">
            {lang === 'hi' ? 'लॉगिन सत्र जाँचा जा रहा है...' : 'Checking login session...'}
          </div>
        )}

        {!authChecking && pendingLoginRole && (
          <LoginPage
            role={pendingLoginRole}
            lang={lang}
            onRoleChange={(role) => navigateTo({ page: 'login', role }, true)}
            onSuccess={handleLoginSuccess}
            onCancel={() => {
              if (window.history.state?.[NAVIGATION_STATE_KEY]?.page === 'login') {
                window.history.back();
              } else {
                navigateTo({ page: 'public' }, true);
              }
            }}
          />
        )}

        {!authChecking && !pendingLoginRole && currentRole === 'public' && currentPage === 'gallery' && (
          <GalleryPage
            lang={lang}
            onBack={() => navigateTo({ page: 'public' })}
          />
        )}

        {!authChecking && !pendingLoginRole && currentRole === 'public' && currentPage === 'public' && (
          <PublicPortal
            lang={lang}
            notices={notices}
            onNoticeClick={(notice) => setSelectedNotice(notice)}
            onSelectRole={handleSelectRole}
            onOpenResultModal={(registrationNo, rollNo) => {
              setResultSearchInputs({ registrationNo: registrationNo || '', rollNo: rollNo || '' });
              setIsResultModalOpen(true);
            }}
            onOpenCertModal={() => {
              setSelectedCertData(null);
              setIsCertModalOpen(true);
            }}
            onOpenRegistrationModal={() => navigateTo({ page: 'registration' })}
            onOpenScholarshipModal={() => setIsScholarshipModalOpen(true)}
            canManageAttendance={canManageAttendance}
            onOpenAttendanceModal={openAttendanceModal}
            onOpenGrievance={() => {
              setIsScholarshipModalOpen(false);
              setIsGrievanceModalOpen(true);
            }}
            onOpenPaymentModal={() => setIsPaymentModalOpen(true)}
            onOpenGallery={() => navigateTo({ page: 'gallery' })}
          />
        )}

        {!authChecking && !pendingLoginRole && currentRole === 'public' && currentPage === 'student' && (
          <PublicPortal
            lang={lang}
            notices={notices}
            onNoticeClick={(notice) => setSelectedNotice(notice)}
            onSelectRole={handleSelectRole}
            onOpenResultModal={(registrationNo, rollNo) => {
              setResultSearchInputs({ registrationNo: registrationNo || '', rollNo: rollNo || '' });
              setIsResultModalOpen(true);
            }}
            onOpenCertModal={() => {
              setSelectedCertData(null);
              setIsCertModalOpen(true);
            }}
            onOpenRegistrationModal={() => navigateTo({ page: 'registration' })}
            onOpenScholarshipModal={() => setIsScholarshipModalOpen(true)}
            canManageAttendance={canManageAttendance}
            onOpenAttendanceModal={openAttendanceModal}
            onOpenGrievance={() => setIsGrievanceModalOpen(true)}
            onOpenPaymentModal={() => setIsPaymentModalOpen(true)}
            onOpenGallery={() => navigateTo({ page: 'gallery' })}
            studentCornerPage
          />
        )}

        {!authChecking && !pendingLoginRole && authenticatedUser && currentRole !== 'public' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {currentRole === 'admin' && authenticatedUser.role === 'admin' && (
              <nav aria-label="Admin navigation" className="mb-6 flex flex-wrap items-center justify-end gap-2">
                {([
                  ['dashboard', 'Overview'],
                  ['employees', 'Employees'],
                  ['gallery', 'Gallery'],
                  ['registrations', 'Students'],
                  ['scholarships', 'Scholarship Students'],
                  ['schools', 'Schools'],
                  ['notices', 'Notices'],
                  ['exams', 'Exams'],
                  ['helpdesk', 'Help Desk'],
                  ['recovery', 'Recycle Bin'],
                ] as const).map(([view, label]) => (
                  <button
                    key={view}
                    type="button"
                    onClick={() => setAdminView(view)}
                    className={`inline-flex h-10 items-center justify-center whitespace-nowrap rounded-xl border px-4 text-sm font-bold shadow-sm transition ${
                      adminView === view
                        ? 'border-slate-950 bg-slate-950 text-white shadow-lg'
                        : 'border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </nav>
            )}
            {currentRole === 'admin' && (
              <>
              {adminView === 'helpdesk' ? <HelpdeskAdmin onBack={() => setAdminView('dashboard')} /> : adminView === 'recovery' ? <AdminDataRecovery onBack={() => setAdminView('dashboard')} /> : adminView === 'exams' ? <ExamManagement onBack={() => setAdminView('dashboard')} /> : adminView === 'notices' ? <AdminContentPage section="notices" onBack={() => setAdminView('dashboard')} /> : adminView === 'employees' || adminView === 'gallery' ? (
                <AdminSectionPage
                  section={adminView}
                  onBack={() => setAdminView('dashboard')}
                />
              ) : adminView === 'scholarships' ? <ScholarshipStudents onBack={() => setAdminView('dashboard')} /> : adminView === 'schools' ? <SchoolManagement onBack={() => setAdminView('dashboard')} /> : adminView === 'registrations' ? <RegistrationDashboard onBack={() => setAdminView('dashboard')} /> : <AdminDashboard
                metrics={metrics}
                staffList={staffList}
                auditLogs={auditLogs}
                auditLogsError={auditLogsError}
                lang={lang}
                onRefresh={loadData}
              />}
              </>
            )}

            {currentRole === 'district' && (
              <DistrictPortal
                applications={applications}
                staffList={staffList}
                schools={schools}
                lang={lang}
                onRefresh={loadData}
              />
            )}

            {currentRole === 'block' && (
              <BlockPortal
                applications={applications}
                staffList={staffList}
                schools={schools}
                lang={lang}
                onRefresh={loadData}
              />
            )}

            {currentRole === 'school' && (
              <SchoolPortal
                applications={applications}
                schools={schools}
                lang={lang}
                onRefresh={loadData}
                onOpenAdmitCard={handleOpenAdmitCard}
              />
            )}

            {currentRole === 'teacher' && (
              <TeacherPortal
                schools={schools}
                lang={lang}
              />
            )}

            {currentRole === 'student' && (
              <StudentPortal
                applications={applications}
                lang={lang}
                onOpenRegistrationCard={() => {
                  navigateTo({ page: 'public' });
                  window.setTimeout(() => document.getElementById('student-services')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
                }}
                onOpenAdmitCard={handleOpenAdmitCard}
                onOpenResult={(rollCode, rollNo) => {
                  setIsResultModalOpen(true);
                }}
                onOpenCert={handleOpenCertWithNo}
              />
            )}

            {currentRole === 'staff' && (
              <StaffAttendancePortal
                staffList={staffList}
                currentStaff={myStaff || undefined}
                onOpenRegistration={() => setIsEmployeeRegistrationOpen(true)}
                lang={lang}
                onRefresh={loadData}
              />
            )}
          </div>
        )}
          </>
        )}
      </main>}

      {/* 4. Footer */}
      {!pendingLoginRole && <Footer
        lang={lang}
        onSelectRole={handleSelectRole}
        canManageAttendance={canManageAttendance}
        onOpenAttendanceModal={openAttendanceModal}
        onOpenGrievance={() => {
          setIsScholarshipModalOpen(false);
          setIsGrievanceModalOpen(true);
        }}
      />}

      {/* Interactive Modals */}
      <NoticeModal
        isOpen={selectedNotice !== null}
        notice={selectedNotice}
        lang={lang}
        onClose={() => setSelectedNotice(null)}
      />

      <ResultModal
        isOpen={isResultModalOpen}
        onClose={() => setIsResultModalOpen(false)}
        lang={lang}
        onOpenCert={handleOpenCertWithNo}
        initialRegistrationNo={resultSearchInputs.registrationNo}
        initialRollNo={resultSearchInputs.rollNo}
      />

      <CertificateModal
        isOpen={isCertModalOpen}
        onClose={() => setIsCertModalOpen(false)}
        lang={lang}
        initialCertData={selectedCertData}
      />


      <AdmitCardModal
        isOpen={isAdmitCardModalOpen}
        onClose={() => setIsAdmitCardModalOpen(false)}
        lang={lang}
        studentData={
          selectedAdmitCardApp
            ? {
                rollCode: selectedAdmitCardApp.rollCode,
                rollNo: selectedAdmitCardApp.rollNo,
                studentNameHi: selectedAdmitCardApp.studentNameHi,
                studentNameEn: selectedAdmitCardApp.studentNameEn,
                fatherName: selectedAdmitCardApp.fatherName,
                motherName: selectedAdmitCardApp.motherName,
                dob: selectedAdmitCardApp.dob,
                schoolName: selectedAdmitCardApp.schoolName,
                examCentreName: selectedAdmitCardApp.examCentreName || 'राजकीय इंटर कॉलेज, मधेपुरा (केंद्र कोड: 30101)',
                admitCardNo: selectedAdmitCardApp.admitCardNo || `ADM-2026-${selectedAdmitCardApp.rollCode}-${selectedAdmitCardApp.rollNo}`,
                examTitle: selectedAdmitCardApp.examTitle,
              }
            : undefined
        }
      />

      <GpsAttendanceModal
        isOpen={isAttendanceModalOpen && canManageAttendance}
        onClose={() => setIsAttendanceModalOpen(false)}
        lang={lang}
        staffList={staffList}
        onAttendanceSuccess={loadData}
      />

      <GrievanceModal
        isOpen={isGrievanceModalOpen}
        onClose={() => setIsGrievanceModalOpen(false)}
        lang={lang}
      />

      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        lang={lang}
      />
      <RegistrationCardModal
        isOpen={isEmployeeRegistrationOpen}
        onClose={() => setIsEmployeeRegistrationOpen(false)}
        lang={lang}
        employeeMode
      />
    </div>
  );
}
