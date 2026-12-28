import React, { useEffect, useState } from 'react';
import aboutUsImage from '../../assets/images/about us.png';
const heroImage = '/assets/bsedrc-logo.svg';
const galleryImage = '/assets/bsedrc-logo.svg';
import { 
  Award, 
  FileText, 
  FileCheck,
  CheckCircle, 
  Search, 
  ArrowRight, 
  Clock, 
  BookOpen, 
  GraduationCap, 
  PhoneCall, 
  ShieldCheck, 
  Calendar, 
  Download, 
  ExternalLink,
  ChevronRight,
  Users,
  Building,
  Eye,
  Target,
  Compass,
  Sparkles,
    MessageSquare,
  MessageCircle,
    CreditCard,
    User
  } from 'lucide-react';
  import { NoticeItem, GalleryItem, PortalRole, AdmitCardSearchResult, DistrictItem, BlockItem } from '../types';
  import { api, apiFetch } from '../services/api';
  import { HelpdeskChatModal } from '../components/HelpdeskChatModal';

  interface Employee {
    id?: string;
    employeeCode?: string;
    name: string;
    designation: string;
    district?: string;
    block?: string;
    photoUrl?: string;
    bio?: string;
    displayOrder?: number;
    isActive?: boolean;
  }

  interface ScholarshipReceipt {
    registration_no: string;
    student_name: string;
    scholarship_session: string;
    receipt_no: string;
    fee_amount_paise: number;
    payment_method: string;
    paid_at: string;
    block_name?: string;
  }

  interface ComplaintStatus {
    ticket_no: string;
    status: string;
    category: string;
    created_at: string;
    resolution_message: string | null;
  }

  const printScholarshipReceipt = (receipt: ScholarshipReceipt) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return false;
    const htmlEntities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    const escapeHtml = (value: string) => value.replace(/[&<>"']/g, character => htmlEntities[character] || character);
    const paidDate = new Date(receipt.paid_at).toLocaleDateString('hi-IN'); /*
    printWindow.document.write(`<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>छात्रवृत्ति शुल्क रसीद</title><style>
      @page{size:A4;margin:18mm}*{box-sizing:border-box}body{font-family:Arial,"Noto Sans Devanagari",sans-serif;margin:0;color:#172554;background:#f1f5f9}.receipt{max-width:720px;margin:0 auto;background:#fff;border:1px solid #cbd5e1;border-radius:18px;overflow:hidden;box-shadow:0 10px 30px #0f172a18}.topbar{height:8px;background:linear-gradient(90deg,#0f172a,#1d4ed8,#d97706)}.header{padding:24px 30px 20px;display:flex;align-items:center;gap:18px;border-bottom:1px solid #e2e8f0}.logo{width:64px;height:64px;border-radius:50%;border:2px solid #d4af37;object-fit:contain;padding:4px}.brand{flex:1}.brand h2{margin:0;color:#0f172a;font-size:20px}.brand p{margin:5px 0 0;color:#64748b;font-size:11px;letter-spacing:.04em}.stamp{border:1px solid #bfdbfe;border-radius:10px;padding:8px 11px;text-align:center;color:#1d4ed8;font-size:10px;font-weight:700}.content{padding:26px 30px}.title{text-align:center;margin:0;color:#0f172a;font-size:27px}.subtitle{text-align:center;margin:6px 0 22px;color:#64748b;font-size:12px}.meta{display:flex;justify-content:space-between;gap:16px;background:#eff6ff;border:1px solid #dbeafe;border-radius:10px;padding:11px 14px;font-size:12px}.meta b{color:#1d4ed8}.details{margin-top:18px;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden}.row{display:flex;justify-content:space-between;gap:20px;padding:13px 16px;border-bottom:1px solid #e2e8f0;font-size:14px}.row:last-child{border-bottom:0}.row strong{color:#334155}.row span{text-align:right;color:#0f172a;font-weight:600}.amount{background:#fffbeb}.amount span{color:#b45309;font-size:18px}.footer{display:flex;justify-content:space-between;align-items:end;gap:30px;margin-top:34px}.note{margin:0;color:#64748b;font-size:11px;line-height:1.6}.sign{text-align:center;min-width:150px;color:#334155;font-size:11px}.sign .line{border-top:1px solid #334155;margin-bottom:6px}.seal{margin-top:20px;padding:12px;background:#f8fafc;border-top:1px dashed #cbd5e1;text-align:center;color:#64748b;font-size:10px}@media print{body{background:#fff}.receipt{box-shadow:none;border-color:#cbd5e1}}
    */ printWindow.document.write(`<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>छात्रवृत्ति शुल्क रसीद</title><style>
      @page{size:A4;margin:18mm}*{box-sizing:border-box}body{font-family:Arial,"Noto Sans Devanagari",sans-serif;margin:0;color:#172554;background:#f1f5f9}.receipt{position:relative;max-width:720px;margin:0 auto;background:#fff;border:1px solid #cbd5e1;border-radius:18px;overflow:hidden;box-shadow:0 10px 30px #0f172a18}.receipt:before{content:"";position:absolute;inset:180px 0 100px;background:url('/assets/receipt-logo.png') center/250px no-repeat;opacity:.035;pointer-events:none}.topbar{height:8px;background:linear-gradient(90deg,#0f172a,#1d4ed8,#d97706)}.header{position:relative;padding:24px 30px 20px;display:flex;align-items:center;gap:18px;border-bottom:1px solid #e2e8f0}.logo{width:64px;height:64px;border-radius:50%;border:2px solid #d4af37;object-fit:contain;padding:4px}.brand{flex:1}.brand h2{margin:0;color:#0f172a;font-size:20px}.brand p{margin:5px 0 0;color:#64748b;font-size:11px;letter-spacing:.04em}.stamp{border:1px solid #bfdbfe;border-radius:10px;padding:8px 11px;text-align:center;color:#1d4ed8;font-size:10px;font-weight:700}.content{position:relative;padding:26px 30px}.title{text-align:center;margin:0;color:#0f172a;font-size:27px}.subtitle{text-align:center;margin:6px 0 22px;color:#64748b;font-size:12px}.meta{display:flex;justify-content:space-between;gap:16px;background:#eff6ff;border:1px solid #dbeafe;border-radius:10px;padding:11px 14px;font-size:12px}.meta b{color:#1d4ed8}.details{margin-top:18px;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden}.row{display:flex;justify-content:space-between;gap:20px;padding:13px 16px;border-bottom:1px solid #e2e8f0;font-size:14px}.row:last-child{border-bottom:0}.row strong{color:#334155}.row span{text-align:right;color:#0f172a;font-weight:600}.amount{background:#fffbeb}.amount span{color:#b45309;font-size:18px}.footer{display:flex;justify-content:space-between;align-items:end;gap:30px;margin-top:34px}.note{margin:0;color:#64748b;font-size:11px;line-height:1.6}.sign{text-align:center;min-width:150px;color:#334155;font-size:11px}.sign img{display:block;width:140px;height:42px;object-fit:contain;margin:0 auto 3px}.sign .line{border-top:1px solid #334155;margin-bottom:6px}.seal{position:relative;margin-top:20px;padding:12px;background:#f8fafc;border-top:1px dashed #cbd5e1;text-align:center;color:#64748b;font-size:10px}@media print{body{background:#fff}.receipt{box-shadow:none;border-color:#cbd5e1}}
    </style></head><body><main class="receipt"><div class="topbar"></div><header class="header"><img class="logo" src="/assets/receipt-logo.png" alt="BSEDRC logo"/><div class="brand"><h2>बिहार राज्य शैक्षणिक विकास एवं अनुसंधान परिषद</h2><p>BIHAR STATE EDUCATIONAL DEVELOPMENT &amp; RESEARCH COUNCIL</p></div><div class="stamp">OFFICIAL<br/>RECEIPT</div></header><section class="content"><h1 class="title">छात्रवृत्ति शुल्क रसीद</h1><p class="subtitle">Scholarship Fee Payment Receipt</p><div class="meta"><span>रसीद संख्या</span><b>${escapeHtml(receipt.receipt_no)}</b></div><div class="details"><div class="row"><strong>विद्यार्थी का नाम</strong><span>${escapeHtml(receipt.student_name)}</span></div><div class="row"><strong>पंजीकरण संख्या</strong><span>${escapeHtml(receipt.registration_no)}</span></div><div class="row"><strong>प्रखंड / Block</strong><span>${escapeHtml(receipt.block_name || '—')}</span></div><div class="row"><strong>शैक्षणिक सत्र</strong><span>${escapeHtml(receipt.scholarship_session)}</span></div><div class="row amount"><strong>जमा राशि</strong><span>₹${(receipt.fee_amount_paise / 100).toFixed(2)}</span></div><div class="row"><strong>भुगतान का माध्यम</strong><span>${receipt.payment_method === 'CASH' ? 'नकद (Cash)' : 'ऑनलाइन (Online)'}</span></div><div class="row"><strong>भुगतान की तिथि</strong><span>${escapeHtml(paidDate)}</span></div></div><div class="footer"><p class="note">यह रसीद शुल्क भुगतान की पुष्टि के रूप में जारी की गई है।<br/>यह कंप्यूटर द्वारा जनित रसीद है, हस्ताक्षर आवश्यक नहीं।</p><div class="sign"><img src="/assets/receipt-signature.png" alt="Authorized signature"/><div class="line"></div>अधिकृत हस्ताक्षर</div></div></section><div class="seal">BSEDRC • Madhepura, Bihar • सुरक्षित डिजिटल रसीद</div></main><script>window.onload=()=>window.print()</script></body></html>`);
    printWindow.document.close();
    return true;
  };

  const complaintStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: 'लंबित',
      'in progress': 'कार्यवाही जारी',
      in_progress: 'कार्यवाही जारी',
      resolved: 'समाधान हो गया',
    };
    return labels[status.toLowerCase()] || status;
  };

  const complaintCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      'Registration Card': 'पंजीकरण कार्ड',
      'Scholarship Form': 'छात्रवृत्ति फॉर्म',
      'Admit Card': 'प्रवेश पत्र',
      Exam: 'परीक्षा',
      Result: 'परिणाम',
    };
    return labels[category] || category;
  };

interface Props {
  lang: 'hi' | 'en';
  notices: NoticeItem[];
  onNoticeClick: (notice: NoticeItem) => void;
  onSelectRole: (role: PortalRole) => void;
  onOpenResultModal: (registrationNo?: string, rollNo?: string) => void;
  onOpenCertModal: () => void;
  onOpenRegistrationModal: () => void;
  onOpenScholarshipModal: () => void;
  canManageAttendance: boolean;
  onOpenAttendanceModal: () => void;
  onOpenGrievance: () => void;
  onOpenPaymentModal?: () => void;
  onOpenGallery: () => void;
  studentCornerPage?: boolean;
}

export const PublicPortal: React.FC<Props> = ({
  lang,
  notices,
  onNoticeClick,
  onSelectRole,
  onOpenResultModal,
  onOpenCertModal,
  onOpenRegistrationModal,
  onOpenScholarshipModal,
  canManageAttendance,
  onOpenAttendanceModal,
  onOpenGrievance,
  onOpenPaymentModal,
  onOpenGallery,
  studentCornerPage = false,
}) => {
  const [currentExams, setCurrentExams] = useState<any[]>([]);
  const [selectedCurrentExam, setSelectedCurrentExam] = useState<any | null>(null);
  const [examPage, setExamPage] = useState(0);
  const [noticePage, setNoticePage] = useState(0);
  const [helpChatOpen, setHelpChatOpen] = useState(false);
  useEffect(() => { api.getExams().then(setCurrentExams).catch(() => setCurrentExams([])); }, []);
  const [quickRegistrationNo, setQuickRegistrationNo] = useState('');
  const [quickRollNo, setQuickRollNo] = useState('');
  const [quickCertNo, setQuickCertNo] = useState('');
  const [admitRegNo, setAdmitRegNo] = useState('');
  const [admitYear, setAdmitYear] = useState('2026');
  const [admitSearching, setAdmitSearching] = useState(false);
  const [admitResult, setAdmitResult] = useState<AdmitCardSearchResult | null>(null);
  const [admitError, setAdmitError] = useState('');
  const [cardLookupMode, setCardLookupMode] = useState<'registration' | 'scholarship' | 'admit' | 'complaint'>('registration');
  const [registrationNo, setRegistrationNo] = useState('');
  const [registrationDistrict, setRegistrationDistrict] = useState('');
  const [registrationBlock, setRegistrationBlock] = useState('');
  const [registrationDistricts, setRegistrationDistricts] = useState<DistrictItem[]>([]);
  const [registrationBlocks, setRegistrationBlocks] = useState<BlockItem[]>([]);
  const [registrationSearching, setRegistrationSearching] = useState(false);
  const [registrationError, setRegistrationError] = useState('');
  const [registrationCardStatus, setRegistrationCardStatus] = useState<{
    registration_no: string;
    student_name: string;
    school_name: string | null;
    registration_status: string;
    payment_status: string;
    payment_method: string | null;
    card_available: boolean;
    card_message: string | null;
  } | null>(null);
  const [registrationCardAction, setRegistrationCardAction] = useState<'view' | 'download' | null>(null);
  const [registrationCardPreviewUrl, setRegistrationCardPreviewUrl] = useState<string | null>(null);
  const [scholarshipReceiptRegNo, setScholarshipReceiptRegNo] = useState('');
  const [scholarshipReceiptSearching, setScholarshipReceiptSearching] = useState(false);
  const [scholarshipReceiptError, setScholarshipReceiptError] = useState('');
  const [scholarshipReceipt, setScholarshipReceipt] = useState<ScholarshipReceipt | null>(null);
  const [complaintTicketNo, setComplaintTicketNo] = useState('');
  const [complaintSearching, setComplaintSearching] = useState(false);
  const [complaintError, setComplaintError] = useState('');
  const [complaintStatus, setComplaintStatus] = useState<ComplaintStatus | null>(null);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const [lightboxImage, setLightboxImage] = useState<GalleryItem | null>(null);

  React.useEffect(() => { api.getDistricts().then(setRegistrationDistricts).catch(() => {}); }, []);
  React.useEffect(() => {
    setRegistrationBlock('');
    if (registrationDistrict) api.getBlocks(registrationDistrict).then(setRegistrationBlocks).catch(() => {});
    else setRegistrationBlocks([]);
  }, [registrationDistrict]);

  React.useEffect(() => {
    return () => {
      if (registrationCardPreviewUrl) URL.revokeObjectURL(registrationCardPreviewUrl);
    };
  }, [registrationCardPreviewUrl]);

  React.useEffect(() => {
    let cancelled = false;
    apiFetch('/api/admin-dashboard/gallery')
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((j) => {
        if (!cancelled) setGalleryItems(Array.isArray(j?.data) ? j.data : []);
      })
      .catch(() => {});
    apiFetch('/api/admin-dashboard/staff')
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((j) => {
        if (!cancelled) setEmployees(Array.isArray(j?.data) ? j.data : []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  React.useEffect(() => {
    if (galleryItems.length < 2 || lightboxImage) return;

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setActiveGalleryIndex((current) => (current + 1) % galleryItems.length);
      }
    }, 4000);

    return () => window.clearInterval(intervalId);
  }, [galleryItems.length, lightboxImage]);

  const activeGalleryItem = galleryItems[activeGalleryIndex] || galleryItems[0];

  const searchAdmitCard = async () => {
    setAdmitError('');
    setAdmitResult(null);
    if (!admitRegNo.trim() || !admitYear.trim()) {
      setAdmitError('कृपया पंजीकरण संख्या और वर्ष दर्ज करें।');
      return;
    }
    setAdmitSearching(true);
    try {
      const params = new URLSearchParams({ regNo: admitRegNo.trim(), year: admitYear.trim() });
      const res = await apiFetch(`/api/admit-card/search?${params.toString()}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        setAdmitError(json.message || 'प्रवेश पत्र खोज असफल रही।');
      } else {
        setAdmitResult(json.data as AdmitCardSearchResult);
      }
    } catch {
      setAdmitError('प्रवेश पत्र खोजते समय त्रुटि हुई। कृपया पुनः प्रयास करें।');
    } finally {
      setAdmitSearching(false);
    }
  };

  const searchRegistrationCard = async () => {
    setRegistrationError('');
    setRegistrationCardStatus(null);
    if (!registrationNo.trim() || !registrationDistrict || !registrationBlock) {
      setRegistrationError(lang === 'hi'
        ? 'कृपया पंजीकरण संख्या और पंजीकृत मोबाइल नंबर दर्ज करें।'
        : 'Enter your registration number and registered mobile number.');
      return;
    }

    setRegistrationSearching(true);
    try {
      const response = await apiFetch('/api/student-registration/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          registration_no: registrationNo.trim(),
          district_id: registrationDistrict,
          block_id: registrationBlock,
        }),
      });
      const result = await response.json() as {
        success?: boolean;
        message?: string;
        data?: {
          registration_no: string;
          student_name: string;
          school_name: string | null;
          registration_status: string;
          payment_status: string;
          payment_method: string | null;
          card_available: boolean;
          card_message: string | null;
        };
      };
      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || (lang === 'hi' ? 'पंजीकरण नहीं मिला।' : 'Registration not found.'));
      }
      setRegistrationCardStatus(result.data);
    } catch (error) {
      setRegistrationError(error instanceof Error
        ? error.message
        : (lang === 'hi' ? 'पंजीकरण कार्ड की स्थिति नहीं मिल सकी।' : 'Unable to check registration card status.'));
    } finally {
      setRegistrationSearching(false);
    }
  };

  const searchScholarshipReceipt = async () => {
    setScholarshipReceiptError('');
    setScholarshipReceipt(null);
    if (!scholarshipReceiptRegNo.trim()) {
      setScholarshipReceiptError('कृपया पंजीकरण संख्या दर्ज करें।');
      return;
    }

    setScholarshipReceiptSearching(true);
    try {
      const params = new URLSearchParams({ registration_no: scholarshipReceiptRegNo.trim() });
      const response = await apiFetch(`/api/scholarship/receipt?${params.toString()}`);
      const result = await response.json() as { success?: boolean; message?: string; data?: ScholarshipReceipt };
      if (!response.ok || !result.success || !result.data) {
        throw new Error(response.status === 404
          ? 'इस पंजीकरण संख्या के लिए भुगतान की गई छात्रवृत्ति रसीद नहीं मिली।'
          : response.status === 429
            ? 'बहुत अधिक प्रयास हुए हैं। कुछ समय बाद पुनः प्रयास करें।'
            : 'छात्रवृत्ति रसीद खोजने में असमर्थ। कृपया बाद में पुनः प्रयास करें।');
      }
      setScholarshipReceipt(result.data);
    } catch (error) {
      setScholarshipReceiptError(error instanceof Error ? error.message : 'रसीद खोजते समय त्रुटि हुई।');
    } finally {
      setScholarshipReceiptSearching(false);
    }
  };

  const searchComplaintStatus = async () => {
    setComplaintError('');
    setComplaintStatus(null);
    if (!complaintTicketNo.trim()) {
      setComplaintError('कृपया शिकायत क्रमांक दर्ज करें।');
      return;
    }

    setComplaintSearching(true);
    try {
      const response = await apiFetch('/api/complaints/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket_no: complaintTicketNo.trim() }),
      });
      const result = await response.json() as { success?: boolean; message?: string; data?: ComplaintStatus };
      if (!response.ok || !result.success || !result.data) {
        throw new Error(response.status === 404
          ? 'यह शिकायत क्रमांक नहीं मिला। कृपया क्रमांक जाँचकर पुनः प्रयास करें।'
          : response.status === 429
            ? 'बहुत अधिक प्रयास हुए हैं। कुछ समय बाद पुनः प्रयास करें।'
            : 'शिकायत की स्थिति खोजने में असमर्थ। कृपया बाद में पुनः प्रयास करें।');
      }
      setComplaintStatus(result.data);
    } catch (error) {
      setComplaintError(error instanceof Error ? error.message : 'शिकायत की स्थिति खोजते समय त्रुटि हुई।');
    } finally {
      setComplaintSearching(false);
    }
  };

  const accessRegistrationCard = async (action: 'view' | 'download') => {
    setRegistrationError('');
    setRegistrationCardAction(action);
    try {
      const response = await apiFetch('/api/student-registration/card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          registration_no: registrationNo.trim(),
          district_id: registrationDistrict,
          block_id: registrationBlock,
        }),
      });
      if (!response.ok) {
        const result = await response.json() as { message?: string };
        throw new Error(result.message || (lang === 'hi' ? 'कार्ड प्राप्त नहीं हो सका।' : 'Unable to retrieve the card.'));
      }

      const cardUrl = URL.createObjectURL(await response.blob());
      if (action === 'view') {
        setRegistrationCardPreviewUrl(cardUrl);
        return;
      }

      const link = document.createElement('a');
      link.href = cardUrl;
      link.download = `${registrationCardStatus?.registration_no || registrationNo}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(cardUrl), 60_000);
    } catch (error) {
      setRegistrationError(error instanceof Error
        ? error.message
        : (lang === 'hi' ? 'कार्ड डाउनलोड नहीं हो सका।' : 'Unable to download the card.'));
    } finally {
      setRegistrationCardAction(null);
    }
  };

  return (
    <div className="space-y-16 pb-16">
      {/* 01. Hero Banner Slider Section */}
      {!studentCornerPage && <>
      <section className="relative bg-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="BSEDRC Academic Campus"
            className="w-full h-full object-cover opacity-25"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>सत्र 2026: पारदर्शी, डिजिटल एवं विश्वसनीय परीक्षा प्रणाली</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              {lang === 'hi' ? (
                <>
                  बिहार राज्य शैक्षिक विकास एवं <br />
                  <span className="text-amber-400">अनुसंधान परिषद् (BSEDRC)</span>
                </>
              ) : (
                <>
                  Bihar Rajya Shaikshanik Vikas Evam <br />
                  <span className="text-amber-400">Anusandhan Parishad (BSEDRC)</span>
                </>
              )}
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {lang === 'hi'
                ? 'राज्य के सभी जिलों एवं प्रखंडों में गुणवत्तापूर्ण शैक्षणिक मूल्यांकन, पारदर्शी परीक्षा संचालन, डिजिटल प्रमाण-पत्र सत्यापन एवं सुदृढ़ प्रशासनिक प्रबंधन की एकीकृत व्यवस्था।'
                : 'Centralized platform across Bihar for academic excellence, examination conduct, verified digital credentials, and transparent institutional management.'}
            </p>

          </div>
        </div>
      </section>
      {/* Current exams and notices */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">सत्र 2026</span>
                <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                  वर्तमान परीक्षा कार्यक्रम (Current Exams)
                </h3>
              </div>
              <span className="text-[0px] px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md font-semibold">
                <span className="text-xs">{String(currentExams.length).padStart(2, '0')} active exams</span>
                02 सक्रिय परीक्षाएं
              </span>
            </div>

            {currentExams.length > 0 && <><div className="space-y-4 text-xs">{currentExams.slice(examPage * 4, examPage * 4 + 4).map((exam) => <button type="button" key={exam.id} onClick={() => setSelectedCurrentExam(exam)} className="block w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-left hover:border-amber-400"><div className="flex items-center justify-between gap-2"><span className="font-bold text-slate-900 text-sm">{exam.name}</span><span className="font-mono text-[11px] text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded">{exam.code}</span></div><div className="grid grid-cols-2 gap-x-3 gap-y-1 text-slate-600"><span>Exam Date: <strong className="text-slate-800">{exam.exam_date || 'Not announced'}</strong></span><span>Registration: <strong className="text-slate-800">{exam.registration_last_date || 'Not announced'}</strong></span></div><div className="grid grid-cols-2 gap-x-3 gap-y-1 text-slate-600"><span>Block: <strong className="text-slate-800">{exam.block_name || 'All blocks'}</strong></span><span className="border-t border-slate-200 pt-1 text-[11px] font-bold text-amber-700">View details and form &#10132;</span></div></button>)}</div><div className="mt-4 flex items-center justify-between"><button type="button" disabled={examPage===0} onClick={() => setExamPage(page => page-1)} className="rounded-lg border px-3 py-2 text-xs font-bold disabled:opacity-40">Previous</button><span className="text-xs text-slate-500">Page {examPage+1} / {Math.max(1, Math.ceil(currentExams.length/4))}</span><button type="button" disabled={(examPage+1)*4>=currentExams.length} onClick={() => setExamPage(page => page+1)} className="rounded-lg border px-3 py-2 text-xs font-bold disabled:opacity-40">Next</button></div></>}
            <div className="hidden">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-sm">
                    वार्षिक माध्यमिक परीक्षा (Class 10th) - 2026
                  </span>
                  <span className="font-mono text-[11px] text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded">
                    ANNUAL-2026-X
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-slate-600 pt-1">
                  <div>प्रवेश पत्र जारी: <strong className="text-slate-800">01 अक्टूबर 2026</strong></div>
                  <div>परीक्षा अवधि: <strong className="text-slate-800">15 - 28 नवंबर 2026</strong></div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-[11px]">
                  <span className="text-emerald-700 font-semibold">✓ केंद्र सत्यापन पूर्ण (100%)</span>
                  <button
                    onClick={() => document.getElementById('admit-card-search')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                    className="text-amber-700 font-bold hover:underline cursor-pointer"
                  >
                    प्रवेश पत्र प्राप्त करें →
                  </button>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-sm">
                    उच्च माध्यमिक परीक्षा (Class 12th) - 2026
                  </span>
                  <span className="font-mono text-[11px] text-blue-800 bg-blue-100/70 px-2 py-0.5 rounded">
                    ANNUAL-2026-XII
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-slate-600 pt-1">
                  <div>प्रवेश पत्र जारी: <strong className="text-slate-800">05 अक्टूबर 2026</strong></div>
                  <div>परीक्षा अवधि: <strong className="text-slate-800">01 - 14 दिसंबर 2026</strong></div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-[11px]">
                  <span className="text-blue-700 font-semibold">✓ प्रायोगिक केंद्र आवंटित</span>
                  <button
                    onClick={() => document.getElementById('admit-card-search')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                    className="text-amber-700 font-bold hover:underline cursor-pointer"
                  >
                    विवरण देखें →
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">आधिकारिक परिपत्र</span>
                <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                  सूचना पट्ट (Notice Board & Orders)
                </h3>
              </div>
              <span className="text-xs text-slate-500">नवीनतम शासनादेश</span>
            </div>

            <div className="space-y-3">
              {notices.slice(noticePage * 4, noticePage * 4 + 4).map((n) => (
                <div
                  key={n.id}
                  onClick={() => onNoticeClick(n)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') onNoticeClick(n);
                  }}
                  role="button"
                  tabIndex={0}
                  className="w-full p-3.5 bg-slate-50 hover:bg-amber-50/50 rounded-xl border border-slate-200 transition-colors flex items-start justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-500">{n.noticeNo}</span>
                      {n.isUrgent && (
                        <span className="text-[10px] font-bold text-red-700 bg-red-100 px-1.5 py-0.2 rounded">
                          अति आवश्यक
                        </span>
                      )}
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 leading-snug">
                      {lang === 'hi' ? n.titleHi : n.titleEn}
                    </h4>
                    <span className="text-[11px] text-slate-500">
                      प्रकाशन: {n.publishDate}
                    </span>
                  </div>

                  {n.pdfAttachment && (
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        window.open(n.pdfAttachment, '_blank', 'noopener,noreferrer');
                      }}
                      className="p-2 text-slate-500 hover:text-amber-700 hover:bg-white rounded-lg transition-colors cursor-pointer shrink-0"
                      title="डाउनलोड परिपत्र"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      </>}

      {selectedCurrentExam && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/70 p-4"
          onClick={() => setSelectedCurrentExam(null)}
        >
          <div
            className="w-full max-w-xl rounded-3xl bg-white p-7 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-amber-600">Current Examination</p>
                <h2 className="mt-2 text-2xl font-black text-slate-950">{selectedCurrentExam.name}</h2>
                <p className="mt-1 font-mono text-xs text-slate-500">{selectedCurrentExam.code}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCurrentExam(null)}
                className="rounded-full bg-slate-100 px-3 py-1 text-xl text-slate-500"
              >
                ×
              </button>
            </div>
            <p className="mt-5 text-sm leading-6 text-slate-600">
              {selectedCurrentExam.description || 'इस परीक्षा से संबंधित पंजीकरण और आवश्यक विवरण नीचे उपलब्ध हैं।'}
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-blue-50 p-4">
                <p className="text-xs font-bold text-blue-700">Exam Date</p>
                <p className="mt-1 font-black text-slate-900">{selectedCurrentExam.exam_date || '-'}</p>
              </div>
              <div className="rounded-2xl bg-amber-50 p-4">
                <p className="text-xs font-bold text-amber-700">Registration Last Date</p>
                <p className="mt-1 font-black text-slate-900">{selectedCurrentExam.registration_last_date || '-'}</p>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-4">
                <p className="text-xs font-bold text-emerald-700">प्रखंड</p>
                <p className="mt-1 font-black text-slate-900">{selectedCurrentExam.block_name || 'सभी प्रखंड'}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedCurrentExam(null);
                onOpenRegistrationModal();
              }}
              className="mt-6 w-full rounded-2xl bg-slate-950 px-5 py-4 font-black text-white shadow-lg hover:bg-blue-900"
            >
              Registration Card Form भरें →
            </button>
          </div>
        </div>
      )}

      {studentCornerPage && <>
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <button type="button" onClick={() => onSelectRole('public')} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm">← Home</button>
        <h1 className="mt-5 text-3xl font-black text-slate-950">{lang === 'hi' ? 'विद्यार्थी डैशबोर्ड' : 'Student Dashboard'}</h1>
        <p className="mt-2 text-sm text-slate-500">{lang === 'hi' ? 'विद्यार्थी सेवाएँ, प्रवेश-पत्र और पंजीकरण कार्ड यहाँ देखें।' : 'Access student services, admit cards and registration cards here.'}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            onClick={() => onOpenResultModal()}
            className="flex cursor-pointer items-center gap-2 rounded-xl bg-amber-600 px-6 py-3 text-xs font-bold text-white shadow-lg transition-colors hover:bg-amber-500 sm:text-sm"
          >
            <FileText className="h-4 w-4" />
            <span>{lang === 'hi' ? 'परीक्षा परिणाम देखें' : 'View Exam Results'}</span>
          </button>
          <button
            onClick={onOpenCertModal}
            className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-6 py-3 text-xs font-bold text-white shadow-md transition-colors hover:bg-slate-700 sm:text-sm"
          >
            <Award className="h-4 w-4 text-emerald-400" />
            <span>{lang === 'hi' ? 'प्रमाण-पत्र सत्यापन' : 'Verify Certificate'}</span>
          </button>
          {onOpenPaymentModal && (
            <button
              onClick={onOpenPaymentModal}
              className="flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white shadow-md transition-colors hover:bg-emerald-500 sm:text-sm"
            >
              <CreditCard className="h-4 w-4 text-emerald-100" />
                      <span>{lang === 'hi' ? 'ऑनलाइन शुल्क भुगतान' : 'Pay Fees Online'}</span>
            </button>
          )}
          <button
            onClick={() => document.getElementById('student-services')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="flex cursor-pointer items-center gap-2 rounded-xl bg-slate-700 px-5 py-3 text-xs font-bold text-white shadow-md transition-colors hover:bg-slate-600 sm:text-sm"
          >
            <GraduationCap className="h-4 w-4" />
            <span>{lang === 'hi' ? 'विद्यार्थी कॉर्नर' : 'Student Corner'}</span>
          </button>
          <button
            onClick={() => { setCardLookupMode('registration'); window.setTimeout(() => document.getElementById('admit-card-search')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); }}
            className="flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-orange-200 transition hover:-translate-y-0.5 hover:shadow-xl sm:text-sm"
          >
            <FileCheck className="h-4 w-4" />
            <span>{lang === 'hi' ? 'Registration Card देखें' : 'Registration Card'}</span>
          </button>
        </div>
      </div>
      {/* 03. Online Services */}
      <section id="student-services" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-3 border-b border-slate-200">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">त्वरित डिजिटल सुविधाएँ</span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              {lang === 'hi' ? 'ऑनलाइन सेवा केंद्र (Online Services)' : 'Online Digital Services'}
            </h2>
          </div>
          <span className="text-xs text-slate-500 mt-2 sm:mt-0">छात्रों एवं विद्यालयों के लिए त्वरित सेवाएं</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div onClick={onOpenGrievance} role="button" tabIndex={0} className="order-5 p-6 bg-white rounded-2xl border border-emerald-200 shadow-xs hover:shadow-md hover:border-emerald-500 transition-all cursor-pointer group">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4 group-hover:bg-emerald-600 group-hover:text-white transition-colors"><MessageSquare className="w-6 h-6" /></div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-800">Help Desk / सहायता केंद्र</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">Registration, exam, admit card, result या किसी भी समस्या के लिए सहायता संदेश भेजें।</p>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-emerald-700"><span>सहायता संदेश भेजें</span><ArrowRight className="w-3.5 h-3.5" /></div>
          </div>
          <div
            onClick={() => setHelpChatOpen(true)}
            onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                setHelpChatOpen(true);
              }
            }}
            role="button"
            tabIndex={0}
            className="order-6 cursor-pointer rounded-2xl border border-blue-200 bg-white p-6 shadow-xs transition-all group hover:border-blue-500 hover:shadow-md"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition-colors group-hover:bg-blue-600 group-hover:text-white">
              <MessageCircle className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 transition-colors group-hover:text-blue-800">स्वचालित सहायता चैट</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              परीक्षा, पंजीकरण, छात्रवृत्ति और अन्य सेवाओं से जुड़े सवाल पूछें और तुरंत जवाब पाएँ।
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-blue-700">
              <span>चैट शुरू करें</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
          {/* Card 1: Admit Card */}
          <div
            onClick={() => {
              setCardLookupMode('admit');
              const el = document.getElementById('admit-card-search');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
            className="order-3 p-6 bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md hover:border-amber-400 transition-all cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4 group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
              प्रवेश पत्र (Admit Card 2026)
            </h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              स्वीकृत छात्र-छात्राओं हेतु डिजिटल प्रवेश पत्र डाउनलोड, परीक्षा केंद्र व समय-सारणी विवरण।
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-amber-700">
              <span>डाउनलोड करें</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Scholarship information */}
          <div onClick={onOpenScholarshipModal} role="button" tabIndex={0} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onOpenScholarshipModal(); } }} className="order-2 p-6 bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md hover:border-violet-400 transition-all cursor-pointer group">
            <div className="w-12 h-12 rounded-xl bg-violet-50 text-violet-700 flex items-center justify-center mb-4">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              छात्रवृत्ति ऑनलाइन
            </h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              इस परीक्षा का मुख्य उद्देश्य प्रतिभा परीक्षा में 80 या उससे अधिक अंक प्राप्त करने वाले मेधावी विद्यार्थियों का चयन कर उन्हें छात्रवृत्ति एवं आर्थिक प्रोत्साहन प्रदान करना।
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-violet-700">
              <span>सत्यापन करें</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Card 2: Result Portal */}
          <div
            onClick={() => onOpenResultModal()}
            className="order-4 p-6 bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md hover:border-blue-400 transition-all cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-800 transition-colors">
              ऑनलाइन अंकपत्र व परिणाम
            </h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              अनुक्रमांक व जन्म तिथि दर्ज कर विषयवार अंक, प्रतिशत एवं राज्य व जिला मेधा सूची देखें।
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-blue-700">
              <span>परिणाम खोजें</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Card 3: Registration Certificate */}
          <div
            onClick={onOpenRegistrationModal}
            className="order-1 p-6 bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md hover:border-emerald-400 transition-all cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-800 transition-colors [font-size:0]">
              <span className="text-base">पंजीकरण प्रमाण-पत्र</span>
              डिजिटल प्रमाण-पत्र सत्यापन
            </h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              आधिकारिक क्यूआर कोड एवं प्रमाणपत्र संख्या से नियोक्ता या संस्थान द्वारा त्वरित प्रामाणिकता जांच।
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <span>सत्यापन करें</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {canManageAttendance && (
            <div
              onClick={onOpenAttendanceModal}
              className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md hover:border-indigo-400 transition-all cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-800 transition-colors">
                कर्मचारी जीपीएस उपस्थिति
              </h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                बीआरसी एवं परीक्षा केंद्रों पर नियुक्त समन्वयक एवं शिक्षकों हेतु जिओ-फेंस स्मार्ट उपस्थिति।
              </p>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-indigo-700">
                <span>पंच इन / पंच आउट</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          )}

        </div>

        {/* Admit Card Search Section (Card 1) */}
        {currentExams.length > 0 && <button type="button" onClick={() => setSelectedCurrentExam(currentExams[0])} className="fixed bottom-6 right-6 z-[110] rounded-full bg-amber-600 px-5 py-3 font-black text-white shadow-xl">Current Exam Details →</button>}
        <section id="admit-card-search" className="mt-12">
          <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/60 p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-amber-200">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900">स्थिति एवं डाउनलोड केंद्र</h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    {cardLookupMode === 'registration'
                      ? 'पंजीकरण संख्या, जिला और प्रखंड दर्ज करके पंजीकरण कार्ड की स्थिति देखें।'
                      : cardLookupMode === 'scholarship'
                        ? 'छात्रवृत्ति शुल्क की रसीद देखने और डाउनलोड करने के लिए पंजीकरण संख्या दर्ज करें।'
                        : cardLookupMode === 'admit'
                          ? 'पंजीकरण संख्या और वर्ष दर्ज करके प्रवेश पत्र की स्थिति देखें।'
                          : 'शिकायत की स्थिति देखने के लिए शिकायत क्रमांक दर्ज करें।'}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-white p-1 shadow-inner sm:grid-cols-4" role="group" aria-label="सेवा चुनें">
                <button
                  type="button"
                  aria-pressed={cardLookupMode === 'registration'}
                  onClick={() => {
                    setCardLookupMode('registration');
                    setRegistrationError('');
                    setRegistrationCardStatus(null);
                  }}
                  className={`rounded-lg px-2 py-2 text-[11px] font-bold transition-colors sm:px-1 ${cardLookupMode === 'registration' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
                >
                  पंजीकरण कार्ड
                </button>
                <button
                  type="button"
                  aria-pressed={cardLookupMode === 'scholarship'}
                  onClick={() => {
                    setCardLookupMode('scholarship');
                    setScholarshipReceiptError('');
                    setScholarshipReceipt(null);
                  }}
                  className={`rounded-lg px-2 py-2 text-[11px] font-bold transition-colors sm:px-1 ${cardLookupMode === 'scholarship' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
                >
                  छात्रवृत्ति रसीद
                </button>
                <button
                  type="button"
                  aria-pressed={cardLookupMode === 'admit'}
                  onClick={() => {
                    setCardLookupMode('admit');
                    setAdmitError('');
                    setAdmitResult(null);
                  }}
                  className={`rounded-lg px-2 py-2 text-[11px] font-bold transition-colors sm:px-1 ${cardLookupMode === 'admit' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
                >
                  प्रवेश पत्र
                </button>
                <button
                  type="button"
                  aria-pressed={cardLookupMode === 'complaint'}
                  onClick={() => {
                    setCardLookupMode('complaint');
                    setComplaintError('');
                    setComplaintStatus(null);
                  }}
                  className={`rounded-lg px-2 py-2 text-[11px] font-bold transition-colors sm:px-1 ${cardLookupMode === 'complaint' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
                >
                  शिकायत की स्थिति
                </button>
              </div>
            </div>

            {cardLookupMode === 'admit' ? (
            <>
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_150px_auto] gap-3 mt-5">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  पंजीकरण संख्या (Registration No.)
                </label>
                <input
                  type="text"
                  placeholder="उदा. BSE-2026-APP-894211"
                  value={admitRegNo}
                  onChange={(e) => setAdmitRegNo(e.target.value)}
                  className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  वर्ष (Year)
                </label>
                <select
                  value={admitYear}
                  onChange={(e) => setAdmitYear(e.target.value)}
                  className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                >
                  {['2026', '2025', '2024'].map((y) => <option key={y}>{y}</option>)}
                </select>
              </div>
              <button
                onClick={searchAdmitCard}
                disabled={admitSearching}
                className="self-end px-6 py-2.5 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-bold text-sm rounded-lg shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>{admitSearching ? 'खोज रहे हैं…' : 'स्थिति देखें'}</span>
              </button>
            </div>

            {admitError && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                {admitError}
              </div>
            )}

            {admitResult && (
              <div className="mt-4 p-5 bg-white border border-slate-200 rounded-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {admitResult.studentName} ({admitResult.studentNameEn})
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {admitResult.examTitle} · विद्यालय: {admitResult.schoolName} · आवेदन संख्या: <span className="font-mono">{admitResult.applicationNo}</span>
                    </p>
                  </div>
                  {!admitResult.admitCardGenerated ? (
                    admitResult.currentStage <= 4 ? (
                      <span className="text-xs px-3 py-1.5 bg-red-100 text-red-700 border border-red-200 rounded-md font-bold">
                        शुल्क लंबित है (Payment Pending)
                      </span>
                    ) : (
                      <span className="text-xs px-3 py-1.5 bg-blue-100 text-blue-700 border border-blue-200 rounded-md font-bold">
                        प्रवेश पत्र जारी होने वाला है (Coming Soon)
                      </span>
                    )
                  ) : (
                    <span className="text-xs px-3 py-1.5 bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-md font-bold">
                      प्रवेश पत्र उपलब्ध है (Download Now)
                    </span>
                  )}
                </div>

                {admitResult.admitCardGenerated ? (
                  <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => window.open(`/api/admit-card/download?regNo=${encodeURIComponent(admitResult.applicationNo)}&year=${encodeURIComponent(admitYear)}`, '_blank', 'noopener,noreferrer')}
                    className="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>प्रवेश पत्र डाउनलोड करें (Download Admit Card)</span>
                  </button>
                  <a href={`/api/admit-card/download?regNo=${encodeURIComponent(admitResult.applicationNo)}&year=${encodeURIComponent(admitYear)}`} download={`${admitResult.applicationNo}.pdf`} className="inline-flex items-center rounded-xl bg-blue-600 px-6 py-3 text-xs font-bold text-white">Download PDF</a>
                  </div>
                ) : admitResult.currentStage > 4 ? (
                  <p className="text-xs text-slate-500">
                    प्रवेश पत्र तैयार है और जिला/परीक्षा समिति द्वारा अंतिम स्वीकृति हेतु लंबित है। कृपया कुछ दिनों में पुनः जांचें।
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">
                    आवेदन सत्यापन एवं अंतिम स्वीकृति प्रक्रिया जारी है। प्रवेश पत्र तैयार होने पर यहां डाउनलोड विकल्प दिखाई देगा।
                  </p>
                )}
              </div>
            )}
            </>
            ) : cardLookupMode === 'registration' ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto] gap-3 mt-5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      {lang === 'hi' ? 'पंजीकरण संख्या (Registration No.)' : 'Registration Number'}
                    </label>
                    <input
                      type="text"
                      autoComplete="off"
                      value={registrationNo}
                      onChange={(event) => {
                        setRegistrationNo(event.target.value);
                        setRegistrationCardStatus(null);
                        setRegistrationError('');
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-mono text-sm focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      {lang === 'hi' ? 'जिला' : 'District'}
                    </label>
                    <select value={registrationDistrict} onChange={(event) => { setRegistrationDistrict(event.target.value); setRegistrationCardStatus(null); setRegistrationError(''); }} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-amber-500">
                      <option value="">{lang === 'hi' ? 'जिला चुनें' : 'Select district'}</option>
                      {registrationDistricts.map((district) => <option key={district.id} value={district.id}>{lang === 'hi' ? district.nameHi : district.nameEn}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">{lang === 'hi' ? 'प्रखंड' : 'Block'}</label>
                    <select value={registrationBlock} onChange={(event) => { setRegistrationBlock(event.target.value); setRegistrationCardStatus(null); setRegistrationError(''); }} disabled={!registrationDistrict} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-amber-500">
                      <option value="">{lang === 'hi' ? 'प्रखंड चुनें' : 'Select block'}</option>
                      {registrationBlocks.map((block) => <option key={block.id} value={block.id}>{lang === 'hi' ? block.nameHi : block.nameEn}</option>)}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={searchRegistrationCard}
                    disabled={registrationSearching}
                    className="self-end flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-amber-600 px-6 py-2.5 text-sm font-bold text-white shadow-md transition-colors hover:bg-amber-700 disabled:opacity-50"
                  >
                    <Search className="h-4 w-4" />
                    <span>{registrationSearching ? (lang === 'hi' ? 'जाँच रहे हैं…' : 'Checking…') : (lang === 'hi' ? 'स्थिति देखें' : 'Check Status')}</span>
                  </button>
                </div>

                {registrationError && (
                  <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {registrationError}
                  </div>
                )}

                {registrationCardStatus && (
                  <div className="mt-4 space-y-4 rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">{registrationCardStatus.student_name}</h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {lang === 'hi' ? 'पंजीकरण संख्या' : 'Registration No.'}: <span className="font-mono">{registrationCardStatus.registration_no}</span>
                          {registrationCardStatus.school_name && <> · {registrationCardStatus.school_name}</>}
                        </p>
                      </div>
                      <span className={`w-fit rounded-md border px-3 py-1.5 text-xs font-bold ${registrationCardStatus.card_available ? 'border-emerald-200 bg-emerald-100 text-emerald-700' : registrationCardStatus.payment_status === 'PAID' ? 'border-amber-200 bg-amber-100 text-amber-800' : 'border-red-200 bg-red-100 text-red-700'}`}>
                        {registrationCardStatus.card_available
                          ? (lang === 'hi' ? 'कार्ड उपलब्ध है' : 'Card Available')
                          : registrationCardStatus.payment_status === 'PAID'
                            ? (lang === 'hi' ? 'कार्ड तैयार हो रहा है' : 'Card is being prepared')
                            : (lang === 'hi' ? 'भुगतान लंबित' : 'Payment Pending')}
                      </span>
                    </div>
                    {registrationCardStatus.card_available ? (
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => accessRegistrationCard('view')}
                          disabled={registrationCardAction !== null}
                          className="flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white transition-colors hover:bg-slate-800 disabled:opacity-50"
                        >
                          <Eye className="h-4 w-4" />
                          {registrationCardAction === 'view' ? (lang === 'hi' ? 'खोल रहे हैं…' : 'Opening…') : (lang === 'hi' ? 'कार्ड देखें' : 'View Card')}
                        </button>
                        <button
                          type="button"
                          onClick={() => accessRegistrationCard('download')}
                          disabled={registrationCardAction !== null}
                          className="flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <Download className="h-4 w-4" />
                          {registrationCardAction === 'download' ? (lang === 'hi' ? 'डाउनलोड हो रहा है…' : 'Downloading…') : (lang === 'hi' ? 'कार्ड डाउनलोड करें' : 'Download Card')}
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">
                        {registrationCardStatus.card_message || (registrationCardStatus.payment_status === 'PAID'
                          ? (lang === 'hi' ? 'भुगतान मिल गया है, कार्ड तैयार होने के बाद यहां उपलब्ध होगा।' : 'Payment is confirmed. The card will be available here once ready.')
                          : (lang === 'hi' ? 'पंजीकरण कार्ड देखने और डाउनलोड करने के लिए भुगतान पूरा होना चाहिए।' : 'Complete the payment to view and download your registration card.'))}
                      </p>
                    )}
                  </div>
                )}
              </>
            ) : cardLookupMode === 'scholarship' ? (
              <>
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-600">पंजीकरण संख्या</label>
                    <input
                      type="text"
                      autoComplete="off"
                      value={scholarshipReceiptRegNo}
                      onChange={(event) => {
                        setScholarshipReceiptRegNo(event.target.value);
                        setScholarshipReceipt(null);
                        setScholarshipReceiptError('');
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-mono text-sm focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={searchScholarshipReceipt}
                    disabled={scholarshipReceiptSearching}
                    className="flex cursor-pointer items-center justify-center gap-2 self-end rounded-lg bg-amber-600 px-6 py-2.5 text-sm font-bold text-white shadow-md transition-colors hover:bg-amber-700 disabled:opacity-50"
                  >
                    <Search className="h-4 w-4" />
                    {scholarshipReceiptSearching ? 'खोज रहे हैं…' : 'रसीद खोजें'}
                  </button>
                </div>
                {scholarshipReceiptError && (
                  <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{scholarshipReceiptError}</div>
                )}
                {scholarshipReceipt && (
                  <div className="mt-4 space-y-4 rounded-xl border border-slate-200 bg-white p-5">
                    <div className="grid gap-3 text-sm sm:grid-cols-2">
                      <p><strong>विद्यार्थी:</strong> {scholarshipReceipt.student_name}</p>
                      <p><strong>रसीद संख्या:</strong> <span className="font-mono">{scholarshipReceipt.receipt_no}</span></p>
                      <p><strong>पंजीकरण संख्या:</strong> <span className="font-mono">{scholarshipReceipt.registration_no}</span></p>
                      <p><strong>सत्र:</strong> {scholarshipReceipt.scholarship_session}</p>
                      <p><strong>जमा राशि:</strong> ₹{(scholarshipReceipt.fee_amount_paise / 100).toFixed(2)}</p>
                      <p><strong>भुगतान तिथि:</strong> {new Date(scholarshipReceipt.paid_at).toLocaleDateString('hi-IN')}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!printScholarshipReceipt(scholarshipReceipt)) {
                          setScholarshipReceiptError('रसीद खोलने के लिए ब्राउज़र में पॉप-अप की अनुमति दें।');
                        }
                      }}
                      className="flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white transition-colors hover:bg-emerald-700"
                    >
                      <Download className="h-4 w-4" />
                      रसीद डाउनलोड / प्रिंट करें
                    </button>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-slate-600">शिकायत क्रमांक</label>
                    <input
                      type="text"
                      autoComplete="off"
                      value={complaintTicketNo}
                      onChange={(event) => {
                        setComplaintTicketNo(event.target.value);
                        setComplaintStatus(null);
                        setComplaintError('');
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-mono text-sm focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={searchComplaintStatus}
                    disabled={complaintSearching}
                    className="flex cursor-pointer items-center justify-center gap-2 self-end rounded-lg bg-amber-600 px-6 py-2.5 text-sm font-bold text-white shadow-md transition-colors hover:bg-amber-700 disabled:opacity-50"
                  >
                    <Search className="h-4 w-4" />
                    {complaintSearching ? 'खोज रहे हैं…' : 'स्थिति देखें'}
                  </button>
                </div>
                {complaintError && (
                  <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{complaintError}</div>
                )}
                {complaintStatus && (
                  <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5">
                    <h3 className="text-base font-bold text-slate-900">शिकायत की वर्तमान स्थिति</h3>
                    <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                      <p><strong>शिकायत क्रमांक:</strong> <span className="font-mono">{complaintStatus.ticket_no}</span></p>
                      <p><strong>स्थिति:</strong> {complaintStatusLabel(complaintStatus.status)}</p>
                      <p><strong>श्रेणी:</strong> {complaintCategoryLabel(complaintStatus.category)}</p>
                      <p><strong>दर्ज करने की तिथि:</strong> {new Date(complaintStatus.created_at).toLocaleDateString('hi-IN')}</p>
                    </div>
                    {complaintStatus.resolution_message && (
                      <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                        <p className="text-xs font-bold text-emerald-800">कार्यालय का जवाब</p>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{complaintStatus.resolution_message}</p>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </section>
      </>}

      {registrationCardPreviewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 sm:p-6">
          <div className="flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <h2 className="font-bold text-slate-900">{lang === 'hi' ? 'पंजीकरण कार्ड' : 'Registration Card'}</h2>
              <button
                type="button"
                onClick={() => setRegistrationCardPreviewUrl(null)}
                className="cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                {lang === 'hi' ? 'बंद करें' : 'Close'}
              </button>
            </div>
            <iframe title={lang === 'hi' ? 'पंजीकरण कार्ड' : 'Registration Card'} src={registrationCardPreviewUrl} className="min-h-0 flex-1" />
          </div>
        </div>
      )}
      {helpChatOpen && (
        <HelpdeskChatModal
          onClose={() => setHelpChatOpen(false)}
          onOpenGrievance={onOpenGrievance}
        />
      )}

      {/* 04, 05, 06. About Council, Vision, Mission & Objectives */}
      {!studentCornerPage && <>
      <section className="hidden bg-slate-100 py-16 border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-3xl">
            <span className="text-xs font-black uppercase tracking-[0.22em] text-amber-700">BSEDRC · Madhepura</span>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950">हमारा उद्देश्य, दृष्टि और जनकल्याण</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">शिक्षा, स्वास्थ्य, सामाजिक उत्थान और जनकल्याण के माध्यम से एक सशक्त, शिक्षित और आत्मनिर्भर समाज का निर्माण।</p>
          </div>
          <div className="space-y-10">
            <article className="border-l-4 border-amber-500 pl-6 lg:pl-10">
              <div className="hidden" />
              <div className="p-7"><div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700"><Building className="h-7 w-7" /></div><h3 className="text-xl font-black text-slate-950">परिषद का परिचय</h3><p className="mt-1 text-xs font-bold uppercase tracking-wider text-amber-700">About the Council</p><p className="mt-5 text-sm leading-7 text-slate-600">बिहार राज्य शैक्षणिक विकास एवं जनकल्याण एक सार्वजनिक धर्मार्थ ट्रस्ट है, जो शिक्षा, स्वास्थ्य, सामाजिक कल्याण और कौशल विकास के माध्यम से समाज के गरीब, वंचित और जरूरतमंद वर्गों तक विकास के अवसर पहुँचाने के लिए कार्य करता है।</p><div className="mt-5 space-y-2 border-t border-slate-100 pt-5 text-xs font-semibold text-slate-600"><p>✓ मधेपुरा जिले के सभी 13 प्रखंडों में कार्यक्षेत्र</p><p>✓ विद्यार्थियों, महिलाओं, युवाओं और वंचित परिवारों पर विशेष ध्यान</p><p>✓ शिक्षा, चिकित्सा सहायता, प्रशिक्षण और सामाजिक जागरूकता</p></div></div>
            </article>
            <article className="border-l-4 border-emerald-500 pl-6 lg:pl-10">
              <div className="hidden" />
              <div className="p-7"><div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700"><Eye className="h-7 w-7" /></div><h3 className="text-xl font-black text-slate-950">हमारी दृष्टि एवं मिशन</h3><p className="mt-1 text-xs font-bold uppercase tracking-wider text-emerald-700">Our Vision & Mission</p><p className="mt-5 text-sm leading-7 text-slate-600">एक शिक्षित, स्वस्थ, जागरूक, आत्मनिर्भर और सशक्त समाज का निर्माण, जहाँ ग्रामीण एवं शहरी क्षेत्रों के हर व्यक्ति को शिक्षा, स्वास्थ्य, कौशल और सामाजिक उन्नति के समान अवसर मिलें।</p><div className="mt-5 space-y-2 border-t border-slate-100 pt-5 text-xs font-semibold text-slate-600"><p>• गुणवत्तापूर्ण शिक्षा और अनुसंधान को प्रोत्साहन</p><p>• स्वास्थ्य जागरूकता, महिला सशक्तिकरण और युवा विकास</p><p>• कौशल प्रशिक्षण, रोजगार और आत्मनिर्भरता के अवसर</p></div></div>
            </article>
            <article className="border-l-4 border-blue-500 pl-6 lg:pl-10">
              <div className="hidden" />
              <div className="p-7"><div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><Target className="h-7 w-7" /></div><h3 className="text-xl font-black text-slate-950">ट्रस्ट के मुख्य उद्देश्य</h3><p className="mt-1 text-xs font-bold uppercase tracking-wider text-blue-700">Objectives of the Trust</p><p className="mt-5 text-sm leading-7 text-slate-600">ट्रस्ट का उद्देश्य समाज के समग्र विकास के लिए शिक्षा, स्वास्थ्य, कौशल, रोजगार, महिला एवं बाल कल्याण और सामाजिक सहायता से जुड़ी जनहितकारी गतिविधियों को बढ़ावा देना है।</p><div className="mt-5 space-y-2 border-t border-slate-100 pt-5 text-xs font-semibold text-slate-600"><p>• विद्यालय, पुस्तकालय और प्रशिक्षण केंद्रों का विकास</p><p>• गरीब, दिव्यांग और आपदा-प्रभावित परिवारों की सहायता</p><p>• पर्यावरण संरक्षण और सामुदायिक जनभागीदारी</p></div></div>
            </article>
          </div>
        </div>
      </section>
      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"><img src={aboutUsImage} alt="बिहार राज्य शैक्षणिक विकास एवं जनकल्याण के बारे में जानकारी" className="h-auto w-full object-contain" /></div>
          <div><h2 className="text-4xl font-black tracking-tight text-slate-900">About Us</h2><div className="mt-5 space-y-5 text-[15px] leading-7 text-slate-700"><p><b>बिहार राज्य शैक्षणिक विकास एवं जनकल्याण</b> एक सार्वजनिक धर्मार्थ ट्रस्ट है, जिसकी स्थापना समाज के सर्वांगीण विकास, शैक्षणिक उन्नति, स्वास्थ्य सुविधाओं और सामाजिक कल्याण के उद्देश्य से की गई है।</p><p>ट्रस्ट शिक्षा को सामाजिक परिवर्तन का सबसे महत्वपूर्ण आधार मानता है। हम विद्यार्थियों और युवाओं के लिए गुणवत्तापूर्ण शिक्षा, पुस्तकालय, प्रशिक्षण, तकनीकी दक्षता और कौशल विकास के अवसरों को बढ़ावा देने के लिए कार्य करते हैं।</p><p>मधेपुरा जिले के सभी <b>13 प्रखंडों</b> में ग्रामीण एवं शहरी क्षेत्रों तक विकास के अवसर पहुँचाना, गरीब और वंचित परिवारों, महिलाओं, बच्चों तथा जरूरतमंद समुदायों को सहयोग देना हमारा प्रमुख संकल्प है।</p></div><p className="mt-6 text-lg font-bold italic text-amber-700">समाज के अंतिम व्यक्ति तक अवसर पहुँचाना ही हमारा उद्देश्य है।</p></div>
        </div>
      </section>
      <section className="relative overflow-hidden bg-amber-50 py-20"><div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_110%,#fde68a,transparent_58%)]" /><div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8"><h2 className="text-4xl font-black tracking-tight text-slate-900">Our Vision</h2><p className="mx-auto mt-6 max-w-4xl text-2xl leading-relaxed text-slate-800">एक <b>शिक्षित, स्वस्थ, जागरूक, आत्मनिर्भर और सशक्त समाज</b> का निर्माण करना, जहाँ प्रत्येक व्यक्ति को <b>शिक्षा, स्वास्थ्य, कौशल विकास और सामाजिक उन्नति</b> के समान अवसर प्राप्त हों।</p><p className="mx-auto mt-5 max-w-3xl text-base leading-7 text-slate-700">हम ऐसी सामाजिक व्यवस्था की कल्पना करते हैं जहाँ ग्रामीण और शहरी क्षेत्रों के बीच अवसरों का अंतर कम हो तथा प्रत्येक बच्चा, युवा, महिला और जरूरतमंद व्यक्ति अपने बेहतर भविष्य का निर्माण कर सके।</p></div></section>
      <section className="bg-slate-100 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-4xl font-black text-slate-950">Our Programs</h2>
          <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <img src="/assets/program-award.jpg" alt="Award distribution programme" className="h-[360px] w-full object-cover" />
            <div><h3 className="text-3xl font-black text-slate-900">शैक्षणिक उत्कृष्टता और सम्मान</h3><p className="mt-5 text-base leading-8 text-slate-600">हम विद्यार्थियों की मेहनत और उपलब्धियों को पहचानने के लिए पुरस्कार वितरण कार्यक्रम आयोजित करते हैं। उत्कृष्ट प्रदर्शन करने वाले छात्र-छात्राओं को प्रमाण-पत्र, सम्मान और प्रोत्साहन देकर उनमें आत्मविश्वास तथा आगे बढ़ने की प्रेरणा विकसित की जाती है।</p><p className="mt-4 text-base leading-8 text-slate-600">इन कार्यक्रमों का उद्देश्य शिक्षा के प्रति रुचि बढ़ाना और समाज में प्रतिभा को सम्मानित करने की संस्कृति को मजबूत करना है।</p><p className="mt-6 font-bold italic text-amber-700">मेहनत को सम्मान, प्रतिभा को अवसर।</p></div>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            <div className="bg-white p-5 shadow-sm"><img src="/assets/program-award.jpg" alt="Award distribution" className="h-48 w-full object-cover" /><h3 className="mt-5 text-xl font-black text-slate-900">पुरस्कार वितरण</h3><p className="mt-2 text-sm leading-6 text-slate-600">मेधावी और उत्कृष्ट विद्यार्थियों को सम्मानित कर शिक्षा में निरंतर बेहतर प्रदर्शन के लिए प्रेरित करना।</p></div>
            <div className="bg-white p-5 shadow-sm"><img src="/assets/program-monthly-test.jpg" alt="मासिक मूल्यांकन परीक्षा" className="h-48 w-full object-cover" /><h3 className="mt-5 text-xl font-black text-slate-900">मासिक मूल्यांकन परीक्षा</h3><p className="mt-2 text-sm leading-6 text-slate-600">नियमित मासिक मूल्यांकन परीक्षा के माध्यम से विद्यार्थियों की तैयारी, विषय-समझ और सीखने की प्रगति का निरंतर आकलन किया जाता है।</p></div>
            <div className="bg-white p-5 shadow-sm"><img src="/assets/program-scholarship.jpg" alt="Student scholarship programme" className="h-48 w-full object-cover" /><h3 className="mt-5 text-xl font-black text-slate-900">विद्यार्थी छात्रवृत्ति</h3><p className="mt-2 text-sm leading-6 text-slate-600">आर्थिक रूप से कमजोर और प्रतिभाशाली विद्यार्थियों को शिक्षा जारी रखने के लिए छात्रवृत्ति और आवश्यक सहयोग उपलब्ध कराना।</p></div>
          </div>
        </div>
      </section>
      <section className="overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 py-16 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-8">
          <div><span className="text-xs font-black uppercase tracking-[0.24em] text-amber-300">Our Commitment</span><h2 className="mt-3 text-3xl font-black sm:text-4xl">समाज के अंतिम व्यक्ति तक विकास</h2><p className="mt-5 max-w-2xl text-sm leading-8 text-blue-100">ट्रस्ट का प्रयास है कि विकास की सुविधाएँ केवल जिला मुख्यालय या शहरी क्षेत्रों तक सीमित न रहें। शिक्षा, स्वास्थ्य, रोजगार, कौशल और सामाजिक सुरक्षा के अवसर ग्रामीण परिवारों, विद्यार्थियों, महिलाओं, युवाओं और वंचित समुदायों तक पहुँचें—यही हमारे कार्य की आधारशिला है।</p><div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4"><div className="rounded-2xl border border-white/15 bg-white/10 p-4"><b className="text-2xl text-amber-300">13</b><span className="mt-1 block text-xs text-blue-100">प्रखंड</span></div><div className="rounded-2xl border border-white/15 bg-white/10 p-4"><b className="text-2xl text-amber-300">4+</b><span className="mt-1 block text-xs text-blue-100">मुख्य क्षेत्र</span></div><div className="rounded-2xl border border-white/15 bg-white/10 p-4"><b className="text-2xl text-amber-300">∞</b><span className="mt-1 block text-xs text-blue-100">अवसर</span></div><div className="rounded-2xl border border-white/15 bg-white/10 p-4"><b className="text-2xl text-amber-300">1</b><span className="mt-1 block text-xs text-blue-100">साझा संकल्प</span></div></div></div>
          <div className="relative rounded-[2rem] border border-white/15 bg-white/10 p-7 shadow-2xl backdrop-blur"><div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-amber-300/20 blur-2xl" /><h3 className="relative text-xl font-black">हमारी प्राथमिकताएँ</h3><div className="relative mt-5 space-y-3"><div className="rounded-2xl bg-white/10 p-4"><b>शिक्षा और अनुसंधान</b><p className="mt-1 text-xs text-blue-100">गुणवत्तापूर्ण शिक्षा, पुस्तकालय, प्रशिक्षण और नवाचार।</p></div><div className="rounded-2xl bg-white/10 p-4"><b>स्वास्थ्य और सुरक्षा</b><p className="mt-1 text-xs text-blue-100">जागरूकता, चिकित्सा सहायता और स्वस्थ जीवनशैली।</p></div><div className="rounded-2xl bg-white/10 p-4"><b>कौशल और आत्मनिर्भरता</b><p className="mt-1 text-xs text-blue-100">युवाओं और महिलाओं के लिए रोजगारोन्मुख अवसर।</p></div></div></div>
        </div>
      </section>
      <section className="hidden bg-slate-100 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* 04. Council Introduction */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs">
              <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold mb-4">
                <Building className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                परिषद का परिचय (About the Council)
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                बिहार राज्य परीक्षा एवं संसाधन परिषद (BSEDRC) राज्य में माध्यमिक, उच्च माध्यमिक एवं व्यावसायिक पाठ्यक्रमों के मानकीकृत संचालन, पारदर्शी परीक्षा आयोजन तथा समग्र शैक्षणिक संसाधन प्रबंधन हेतु उत्तरदायी शीर्ष संस्था है।
              </p>
              <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500 space-y-1.5">
                <div>✓ 38 जिलों में सशक्त प्रशासनिक तंत्र</div>
                <div>✓ 534 प्रखंड संसाधन केंद्रों से सीधा जुड़ाव</div>
                <div>✓ 100% डिजिटल एंड-टू-एंड कार्यप्रणाली</div>
              </div>
            </div>

            {/* 05. Vision & Mission */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold mb-4">
                <Eye className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                दृष्टि एवं मिशन (Vision & Mission)
              </h3>
              <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
                <div>
                  <strong className="text-slate-900 block mb-1">विजन (Vision):</strong>
                  गुणवत्तापूर्ण शिक्षा, निष्पक्ष परीक्षा मूल्यांकन तथा प्रत्येक शिक्षार्थी के ज्ञानार्जन को विश्वस्तरीय डिजिटल प्रमाणिकता प्रदान करना।
                </div>
                <div>
                  <strong className="text-slate-900 block mb-1">मिशन (Mission):</strong>
                  त्रुटिहीन परीक्षा संचालन, पेपरलेस अभिलेख प्रबंधन, आधुनिक तकनीक का अंगीकरण एवं समयबद्ध परिणाम घोषणा।
                </div>
              </div>
            </div>

            {/* 06. Objectives */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs">
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center font-bold mb-4">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                परिषद के मुख्य उद्देश्य (Objectives)
              </h3>
              <ul className="space-y-2.5 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <Target className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>पाठ्यक्रम का समयबद्ध नवीनीकरण एवं आधुनिक शिक्षण विधियों का प्रसार।</span>
                </li>
                <li className="flex items-start gap-2">
                  <Target className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>केंद्रीकृत परीक्षा प्रबंधन एवं त्रि-स्तरीय भौतिक सत्यापन (School → Block → District)।</span>
                </li>
                <li className="flex items-start gap-2">
                  <Target className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>डिजिटल लॉकर एवं क्यूआर कोड आधारित नकली-मुक्त प्रमाण-पत्र प्रणाली।</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 11 & 12. Quick Result Search & Certificate Verification Widgets */}
      <section className="bg-amber-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-300">त्वरित खोज विजेट</span>
            <h2 className="text-2xl sm:text-3xl font-black mt-1">
              परिणाम एवं प्रमाण-पत्र त्वरित सत्यापन
            </h2>
            <p className="text-xs sm:text-sm text-amber-200/80 mt-2">
              छात्र-छात्राएं, अभिभावक एवं संस्थान सीधे रोल नंबर दर्ज कर त्वरित जांच कर सकते हैं।
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Widget 11: Result Search */}
            <div className="bg-white text-slate-900 p-6 sm:p-8 rounded-2xl shadow-xl">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                <FileText className="w-5 h-5 text-amber-600" />
                <h3 className="text-base font-bold text-slate-900">
                  त्वरित परीक्षा परिणाम (Result Search)
                </h3>
              </div>
              <p className="text-xs text-slate-600 mb-4">
                परिणाम देखने हेतु पंजीकरण संख्या और रोल नंबर दर्ज करें:
              </p>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      पंजीकरण संख्या (Registration No.)
                    </label>
                    <input
                      type="text"
                      placeholder="Registration No."
                      value={quickRegistrationNo}
                      onChange={(e) => setQuickRegistrationNo(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      रोल नंबर (Roll No)
                    </label>
                    <input
                      type="text"
                      placeholder="उदा. 260012"
                      value={quickRollNo}
                      onChange={(e) => setQuickRollNo(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                    />
                  </div>
                </div>
                <button
                  onClick={() => onOpenResultModal(quickRegistrationNo.trim(), quickRollNo.trim())}
                  className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  <span>परिणाम देखें (View Marksheet)</span>
                </button>
              </div>
            </div>

            {/* Widget 12: Certificate Verification */}
            <div className="bg-white text-slate-900 p-6 sm:p-8 rounded-2xl shadow-xl">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                <Award className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-bold text-slate-900">
                  प्रमाण-पत्र सत्यापन (Certificate Verification)
                </h3>
              </div>
              <p className="text-xs text-slate-600 mb-4">
                आधिकारिक डिजिटल प्रमाणपत्र संख्या से ऑनलाइन सत्यता व वैधता की जांच:
              </p>
              <div className="space-y-3">
                <div className="text-xs">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    प्रमाणपत्र संख्या (Certificate Number)
                  </label>
                  <input
                    type="text"
                    placeholder="उदा. CERT-2026-BSE-894211"
                    value={quickCertNo}
                    onChange={(e) => setQuickCertNo(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
                <button
                  onClick={onOpenCertModal}
                  className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>सत्यापित करें (Verify Official Record)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 13 & 14. Gallery & Secretary's Message */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* 14. Secretary's Message */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">नेतृत्व संदेश</span>
              <h3 className="text-xl font-extrabold text-slate-900 mt-0.5 mb-6">
                सचिव संदेश (Secretary's Message)
              </h3>

              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 mb-4">
                <div className="w-32 h-40 rounded-2xl overflow-hidden border-2 border-amber-600 shadow-md shrink-0 bg-sky-100 flex items-center justify-center">
                  <img
                    src="/assets/secretary-bibhishan-kumar.jpg"
                    alt="Bibhishan Kumar, Secretary BSEDRC"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">
                    बिभीषण कुमार (Bibhishan Kumar)
                  </h4>
                  <p className="text-xs font-semibold text-amber-800">
                    सचिव (Secretary)
                  </p>
                  <p className="text-[11px] text-slate-500">
                    बिहार राज्य शैक्षिक विकास एवं अनुसंधान परिषद् (BSEDRC)
                  </p>
                  <div className="mt-2 text-xs italic text-slate-600 border-l-2 border-amber-600 pl-3">
                    "हमारा उद्देश्य बिहार में गुणवत्तापूर्ण शैक्षणिक विकास, पारदर्शी परीक्षा संचालन एवं छात्र-हितैषी अनुसंधान को बढ़ावा देना है।"
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed mt-4">
                सत्र 2026 में परिषद् द्वारा 5-स्तरीय पारदर्शी व्यवस्था (प्रशासन, जिला, प्रखंड, विद्यालय व शिक्षक), सुरक्षित डिजिटल अंकपत्र, ऑनलाइन सत्यापन एवं एकीकृत शुल्क भुगतान प्रणाली की स्थापना की गई है। विद्यार्थियों एवं अभिभावकों को पारदर्शी सेवा प्रदान करना हमारी सर्वोच्च प्राथमिकता है।
              </p>
            </div>
          </div>

          {/* 13. Gallery */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">गतिविधियाँ</span>
                  <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
                    फोटो व वीडियो गैलरी (Media Gallery)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onOpenGallery}
                  className="shrink-0 rounded-lg bg-amber-600 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-amber-700"
                >
                  {lang === 'hi' ? 'सभी तस्वीरें' : 'View all'}
                </button>
              </div>

              <div className="rounded-xl overflow-hidden border border-slate-200 shadow-xs mb-3 h-56 relative bg-slate-100">
                {galleryItems.length > 0 ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setLightboxImage(activeGalleryItem)}
                      className="group block h-full w-full cursor-pointer"
                      title={lang === 'hi' ? 'गैलरी खोलें' : 'Open gallery'}
                    >
                      <img
                        key={activeGalleryItem.id}
                        src={activeGalleryItem.image_url}
                        alt={activeGalleryItem.title || activeGalleryItem.titleHi || 'Gallery'}
                        className="gallery-slide-fade h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = 'none';
                        }}
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-slate-900/0 transition-colors group-hover:bg-slate-900/30">
                        <span className="flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-slate-900 opacity-0 transition-opacity group-hover:opacity-100">
                          <Eye className="h-4 w-4" />
                          {lang === 'hi' ? 'गैलरी देखें' : 'View gallery'}
                        </span>
                      </span>
                    </button>
                    {galleryItems.length > 1 && (
                      <div className="absolute bottom-2 left-0 right-0 z-10 flex justify-center gap-1.5">
                        {galleryItems.map((item, index) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveGalleryIndex(index)}
                            aria-label={`${lang === 'hi' ? 'तस्वीर' : 'Photo'} ${index + 1}`}
                            aria-current={index === activeGalleryIndex}
                            className={`h-1.5 rounded-full shadow transition-all ${
                              index === activeGalleryIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/70'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-400">
                    <Eye className="w-8 h-8" />
                    <span className="text-xs font-semibold">
                      {lang === 'hi' ? 'गैलरी में अभी कोई फोटो नहीं है' : 'No photos in gallery yet'}
                    </span>
                  </div>
                )}
              </div>

              {galleryItems.length > 0 && (
                <>
                  <h4 className="text-xs font-bold text-slate-900">
                    {activeGalleryItem.title || activeGalleryItem.titleHi || activeGalleryItem.titleEn}
                  </h4>
                  {activeGalleryItem.category && (
                    <p className="text-[11px] text-slate-500 mt-1">
                      {activeGalleryItem.category}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/90 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-slate-900 rounded-2xl p-4 border border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-amber-600 hover:bg-amber-500 text-white font-bold flex items-center justify-center cursor-pointer shadow-lg"
              aria-label="Close"
            >
              ×
            </button>
            <img
              src={lightboxImage.image_url}
              alt={lightboxImage.title || lightboxImage.titleHi || 'Gallery image'}
              className="w-full max-h-[75vh] object-contain rounded-xl"
              referrerPolicy="no-referrer"
            />
            <div className="mt-3 text-center">
              <h4 className="text-sm font-bold text-white">
                {lightboxImage.title || lightboxImage.titleHi || lightboxImage.titleEn}
              </h4>
              {lightboxImage.category && (
                <p className="text-xs text-slate-400 mt-0.5">{lightboxImage.category}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 15. Our Team / Employees */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-center mb-8">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">हमारी टीम</span>
            <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
              कर्मचारी वृंद (Our Employees)
            </h3>
            <p className="text-xs text-slate-500 mt-2 max-w-2xl mx-auto">
              {lang === 'hi'
                ? 'परिषद् के आधिकारिक कर्मचारीगण एवं उनके पदनाम — हमारी 5-स्तरीय पारदर्शी व्यवस्था का आधार।'
                : 'Official staff members and their designations of the council.'}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
            {employees.length === 0 ? (
              <div className="col-span-full py-8 text-center">
                <User className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <p className="text-sm text-slate-500">
                  {lang === 'hi' ? 'कर्मचारी सूची अभी उपलब्ध नहीं है' : 'Employee list not available yet'}
                </p>
              </div>
            ) : (
              employees.map((emp) => (
                <div
                  key={emp.id || emp.name}
                  className="group bg-slate-50 rounded-2xl border border-slate-200 p-4 text-center transition-all hover:shadow-md hover:border-amber-500/50 hover:-translate-y-1"
                >
                <div className="relative w-20 h-20 mx-auto rounded-full overflow-hidden border-2 border-amber-600 shadow-sm bg-sky-100 mb-3 shrink-0">
                  {emp.photoUrl ? (
                    <img
                      src={emp.photoUrl}
                      alt={`${emp.name} — ${emp.designation}`}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-amber-100">
                      <User className="w-9 h-9 text-amber-700" />
                    </div>
                  )}
                </div>
                      <h4 className="text-sm font-bold text-slate-900 leading-snug">{emp.name}</h4>
                      <p className="text-[11px] font-semibold text-amber-800 mt-1">{emp.designation}</p>
                      {(emp.district || emp.block) && (
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          {[emp.district, emp.block].filter(Boolean).join(' / ')}
                        </p>
                      )}
                    </div>
                    ))
                  )}
                </div>
        </div>
      </section>

      {/* 15 & 16. Helpline Center & Contact Info */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">नागरिक सहायता</span>
              <h2 className="text-2xl sm:text-3xl font-black mt-1 mb-4">
                संपर्क विवरण एवं आधिकारिक कार्यालय
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
                पंजीकरण, परीक्षा शुल्क, प्रवेश पत्र, डिजिटल प्रमाण-पत्र सत्यापन अथवा अन्य किसी जानकारी हेतु संपर्क करें।
              </p>

              <div className="space-y-4 text-xs sm:text-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                    <PhoneCall className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-slate-400 text-xs block">आधिकारिक मोबाइल नंबर:</span>
                    <a href="tel:7070530080" className="text-lg font-mono font-bold text-white hover:text-amber-400">
                      7070530080
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-slate-400 text-xs block">कार्यालय का पता:</span>
                    <span className="font-medium text-slate-200">
                      नेहा भवन, सहरसा रोड, कॉमर्स कॉलेज के पास, वार्ड नं. 22, मधेपुरा, बिहार – 852113
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <ExternalLink className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-slate-400 text-xs block">आधिकारिक वेबसाइट एवं ईमेल:</span>
                    <div className="space-x-3">
                      <a href="https://bsedrc.in" target="_blank" rel="noreferrer" className="text-amber-400 hover:underline">
                        https://bsedrc.in
                      </a>
                      <span className="text-slate-500">·</span>
                      <a href="mailto:info@bsedrc.in" className="text-slate-300 hover:text-white">
                        info@bsedrc.in
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/80 p-6 sm:p-8 rounded-2xl border border-slate-700">
              <h3 className="text-base font-bold text-white mb-2">
                ऑनलाइन सहायता टिकट दर्ज करें
              </h3>
              <p className="text-xs text-slate-400 mb-6">
                शिकायत निवारण एवं विद्यार्थी सहायता प्रकोष्ठ द्वारा त्वरित समाधान।
              </p>
              <button
                onClick={onOpenGrievance}
                className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl transition-colors shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>नया सहायता अनुरोध दर्ज करें</span>
              </button>
            </div>
          </div>
        </div>
      </section>
      </>}
    </div>
  );
};
