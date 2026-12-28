import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Download, History, MessageSquareText, Pencil, RefreshCw, Trash2 } from 'lucide-react';
import { apiFetch } from '../services/api';

interface ComplaintHistoryEntry {
  id: string;
  action: string;
  details: Record<string, unknown>;
  created_at: string;
}

interface HelpdeskComplaint {
  id: string;
  ticketNo: string;
  name: string;
  phone: string;
  category: string;
  subject: string;
  description: string;
  status: string;
  resolution_message?: string | null;
  attachmentName?: string | null;
  hasAttachment?: boolean;
  deleted_at?: string | null;
}

interface HelpdeskChatTranscript {
  id: string;
  session_id: string;
  transcript_text: string;
  message_count: number;
  created_at: string;
  updated_at: string;
  expires_at: string;
}

export function HelpdeskAdmin({ onBack }: { onBack: () => void }) {
  const [rows, setRows] = useState<HelpdeskComplaint[]>([]);
  const [chatTranscripts, setChatTranscripts] = useState<HelpdeskChatTranscript[]>([]);
  const [activeSection, setActiveSection] = useState<'complaints' | 'chats'>('complaints');
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState({ category: '', subject: '', description: '' });
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [historyId, setHistoryId] = useState<string | null>(null);
  const [historyRows, setHistoryRows] = useState<ComplaintHistoryEntry[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [showDeleted, setShowDeleted] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await apiFetch('/api/admin-dashboard/complaints');
      const result = await response.json() as { success?: boolean; message?: string; data?: HelpdeskComplaint[] };
      if (!response.ok || !result.success) throw new Error(result.message || 'शिकायतें लोड नहीं हो सकीं।');
      setRows(result.data || []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'शिकायतें लोड नहीं हो सकीं।');
    } finally {
      setLoading(false);
    }
  };

  const loadChatTranscripts = async () => {
    setChatLoading(true);
    setError('');
    try {
      const response = await apiFetch('/api/admin-dashboard/helpdesk-chat/transcripts');
      const result = await response.json() as { success?: boolean; message?: string; data?: HelpdeskChatTranscript[] };
      if (!response.ok || !result.success) throw new Error(result.message || 'चैट इतिहास लोड नहीं हो सका।');
      setChatTranscripts(result.data || []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'चैट इतिहास लोड नहीं हो सका।');
    } finally {
      setChatLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const resolveComplaint = async (complaint: HelpdeskComplaint) => {
    const resolutionMessage = (replies[complaint.id] || '').trim();
    if (!resolutionMessage) {
      setError('हल करने से पहले कृपया जवाब लिखें।');
      return;
    }

    setSavingId(complaint.id);
    setError('');
    setNotice('');
    try {
      const response = await apiFetch(`/api/admin-dashboard/complaints/${encodeURIComponent(complaint.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Resolved', resolution_message: resolutionMessage }),
      });
      const result = await response.json() as { success?: boolean; message?: string };
      if (!response.ok || !result.success) throw new Error(result.message || 'शिकायत हल नहीं हो सकी।');

      setRows(current => current.map(row => row.id === complaint.id
        ? { ...row, status: 'RESOLVED', resolution_message: resolutionMessage }
        : row));
      setReplies(current => ({ ...current, [complaint.id]: '' }));
      setNotice(`शिकायत ${complaint.ticketNo} हल कर दी गई।`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'शिकायत हल नहीं हो सकी।');
    } finally {
      setSavingId(null);
    }
  };

  const beginEdit = (complaint: HelpdeskComplaint) => {
    setEditingId(complaint.id);
    setEditDraft({
      category: complaint.category,
      subject: complaint.subject,
      description: complaint.description,
    });
    setError('');
  };

  const saveEdit = async (complaint: HelpdeskComplaint) => {
    setSavingId(complaint.id);
    setError('');
    setNotice('');
    try {
      const response = await apiFetch(`/api/admin-dashboard/complaints/${encodeURIComponent(complaint.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editDraft),
      });
      const result = await response.json() as { success?: boolean; message?: string; data?: Partial<HelpdeskComplaint> };
      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || 'शिकायत में बदलाव सहेजे नहीं जा सके।');
      }

      setRows(current => current.map(row => row.id === complaint.id
        ? { ...row, ...result.data }
        : row));
      setEditingId(null);
      setNotice(`शिकायत ${complaint.ticketNo} में बदलाव सहेज दिए गए।`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'शिकायत में बदलाव सहेजे नहीं जा सके।');
    } finally {
      setSavingId(null);
    }
  };

  const deleteComplaint = async (complaint: HelpdeskComplaint) => {
    if (!window.confirm(`शिकायत ${complaint.ticketNo} को हटाकर इतिहास में रखना चाहते हैं?`)) return;
    setDeletingId(complaint.id);
    setError('');
    setNotice('');
    try {
      const response = await apiFetch(`/api/admin-dashboard/complaints/${encodeURIComponent(complaint.id)}`, {
        method: 'DELETE',
      });
      const result = await response.json() as { success?: boolean; message?: string; data?: { deleted_at?: string } };
      if (!response.ok || !result.success) throw new Error(result.message || 'शिकायत हटाई नहीं जा सकी।');
      setRows(current => current.map(row => row.id === complaint.id
        ? { ...row, deleted_at: result.data?.deleted_at || new Date().toISOString() }
        : row));
      setNotice(`शिकायत ${complaint.ticketNo} हटाकर इतिहास में रख दी गई।`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'शिकायत हटाई नहीं जा सकी।');
    } finally {
      setDeletingId(null);
    }
  };

  const toggleComplaintHistory = async (complaint: HelpdeskComplaint) => {
    if (historyId === complaint.id) {
      setHistoryId(null);
      return;
    }
    setHistoryId(complaint.id);
    setHistoryRows([]);
    setHistoryLoading(true);
    setError('');
    try {
      const response = await apiFetch(`/api/admin-dashboard/complaints/${encodeURIComponent(complaint.id)}/history`);
      const result = await response.json() as { success?: boolean; message?: string; data?: ComplaintHistoryEntry[] };
      if (!response.ok || !result.success) throw new Error(result.message || 'शिकायत का इतिहास लोड नहीं हो सका।');
      setHistoryRows(result.data || []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'शिकायत का इतिहास लोड नहीं हो सका।');
    } finally {
      setHistoryLoading(false);
    }
  };

  const downloadAttachment = async (complaint: HelpdeskComplaint) => {
    setDownloadingId(complaint.id);
    setError('');
    try {
      const response = await apiFetch(`/api/admin-dashboard/complaints/${encodeURIComponent(complaint.id)}/attachment`);
      if (!response.ok) {
        const result = await response.json() as { message?: string };
        throw new Error(result.message || 'दस्तावेज़ डाउनलोड नहीं हो सका।');
      }
      const objectUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = complaint.attachmentName || 'complaint-document';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'दस्तावेज़ डाउनलोड नहीं हो सका।');
    } finally {
      setDownloadingId(null);
    }
  };

  const visibleRows = rows.filter(complaint => showDeleted
    ? Boolean(complaint.deleted_at)
    : !complaint.deleted_at);

  return (
    <section className="space-y-6 pb-10">
      <button onClick={onBack} className="group rounded-xl border border-slate-200 bg-white px-4 py-2.5 font-bold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-700 hover:shadow-md">
        <ArrowLeft className="mr-2 inline h-4 w-4" />Dashboard
      </button>
      <div className="relative overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-slate-950 via-indigo-950 to-blue-900 p-7 text-white shadow-xl shadow-indigo-950/15 sm:p-9">
        <div className="absolute -right-12 -top-20 h-56 w-56 rounded-full bg-blue-400/10 blur-2xl" />
        <div className="relative">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-blue-200"><span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" /> Support centre</div>
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Help Desk <span className="font-medium text-blue-200">/ सहायता केंद्र</span></h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">Student messages and support requests — manage every query with clarity and care.</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveSection('complaints')}
          className={`rounded-xl px-4 py-2.5 text-sm font-bold ${activeSection === 'complaints' ? 'bg-indigo-600 text-white' : 'border border-slate-200 bg-white text-slate-700'}`}
        >
          शिकायतें
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveSection('chats');
            void loadChatTranscripts();
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold ${activeSection === 'chats' ? 'bg-indigo-600 text-white' : 'border border-slate-200 bg-white text-slate-700'}`}
        >
          <MessageSquareText className="h-4 w-4" />चैट इतिहास
        </button>
      </div>
      {activeSection === 'chats' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-bold text-slate-700">पिछले 7 दिनों की chatbot बातचीत · {chatTranscripts.length}</p>
            <button
              type="button"
              onClick={() => void loadChatTranscripts()}
              disabled={chatLoading}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 font-bold text-white disabled:opacity-50"
            >
              <RefreshCw className="mr-2 inline h-4 w-4" />{chatLoading ? 'लोड हो रहा है…' : 'Refresh'}
            </button>
          </div>
          {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
          {chatTranscripts.length === 0 ? (
            <div className="rounded-2xl border bg-white p-8 text-center text-slate-500">
              {chatLoading ? 'चैट इतिहास लोड हो रहा है…' : 'अभी कोई chatbot बातचीत उपलब्ध नहीं है।'}
            </div>
          ) : chatTranscripts.map(transcript => (
            <article key={transcript.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <p className="text-sm font-bold text-slate-800">{new Date(transcript.created_at).toLocaleString('hi-IN')}</p>
                  <p className="mt-1 text-xs text-slate-500">{transcript.message_count} संदेश · session {transcript.session_id.slice(0, 8)}</p>
                </div>
                <p className="text-xs font-semibold text-amber-700">
                  मिटने की तिथि: {new Date(transcript.expires_at).toLocaleString('hi-IN')}
                </p>
              </div>
              <pre className="mt-4 whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-4 font-sans text-sm leading-6 text-slate-700">{transcript.transcript_text}</pre>
            </article>
          ))}
        </div>
      ) : (
      <>
      <button
        type="button"
        onClick={() => void load()}
        disabled={loading}
        className="rounded-xl bg-indigo-600 px-5 py-2.5 font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700 disabled:opacity-50"
      >
        <RefreshCw className="mr-2 inline h-4 w-4" />{loading ? 'लोड हो रहा है…' : 'Refresh'}
      </button>
      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</div>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-bold text-slate-700">
          {showDeleted ? 'हटाई गई शिकायतों का इतिहास' : 'सक्रिय शिकायतें'} · {visibleRows.length}
        </p>
        <button
          type="button"
          onClick={() => setShowDeleted(value => !value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
        >
          {showDeleted ? 'सक्रिय शिकायतें देखें' : 'हटाई गई शिकायतें देखें'}
        </button>
      </div>
      <div className="space-y-3">
        {visibleRows.length === 0 ? (
          <div className="rounded-2xl border bg-white p-8 text-center text-slate-500">
            {loading ? 'शिकायतें लोड हो रही हैं…' : showDeleted ? 'इतिहास में कोई हटाई गई शिकायत नहीं है।' : 'अभी कोई सक्रिय शिकायत उपलब्ध नहीं है।'}
          </div>
        ) : visibleRows.map(complaint => {
          const isResolved = complaint.status.toLowerCase() === 'resolved';
          const isDeleted = Boolean(complaint.deleted_at);
          const cleanDescription = complaint.description.replace(/[ \t]*\n[ \t]*\n+/g, '\n').trim();
          return (
            <article key={complaint.id} className="group rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition duration-200 hover:border-indigo-200 hover:shadow-lg hover:shadow-slate-200/60 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-sm font-black text-indigo-700">{complaint.name.slice(0, 1).toUpperCase()}</div>
                  <div><b className="text-base text-slate-900">{complaint.name}</b><p className="mt-0.5 text-xs text-slate-500">शिकायतकर्ता</p></div>
                </div>
                <span className={`rounded-full px-3 py-1.5 text-[11px] font-black uppercase tracking-wide ${isDeleted ? 'bg-slate-100 text-slate-600' : isResolved ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'}`}>
                  {isDeleted ? 'हटाई गई' : complaint.status || 'Pending'}
                </span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl bg-slate-50 px-3 py-2.5"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">शिकायत क्रमांक</p><p className="mt-1 break-all font-mono text-xs font-bold text-indigo-700">{complaint.ticketNo || 'उपलब्ध नहीं'}</p></div>
                <div className="rounded-xl bg-slate-50 px-3 py-2.5"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Mobile No.</p><p className="mt-1 text-sm font-semibold text-slate-700">{complaint.phone || 'उपलब्ध नहीं'}</p></div>
                <div className="rounded-xl bg-slate-50 px-3 py-2.5"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">शिकायत श्रेणी</p><p className="mt-1 text-sm font-semibold text-slate-700">{complaint.category || 'उपलब्ध नहीं'}</p></div>
                <div className="rounded-xl bg-slate-50 px-3 py-2.5"><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Registration No.</p><p className="mt-1 break-all text-xs font-semibold text-slate-700">{cleanDescription.match(/Registration No\.?:?\s*([^\n]+)/i)?.[1] || 'उपलब्ध नहीं'}</p></div>
              </div>
              {editingId === complaint.id ? (
                <div className="mt-4 space-y-3 rounded-xl border border-blue-200 bg-blue-50/50 p-4">
                  <label className="block text-xs font-bold text-slate-700">
                    शिकायत श्रेणी
                    <input
                      value={editDraft.category}
                      onChange={event => setEditDraft(current => ({ ...current, category: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block text-xs font-bold text-slate-700">
                    विषय
                    <input
                      value={editDraft.subject}
                      onChange={event => setEditDraft(current => ({ ...current, subject: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block text-xs font-bold text-slate-700">
                    विवरण
                    <textarea
                      rows={4}
                      value={editDraft.description}
                      onChange={event => setEditDraft(current => ({ ...current, description: event.target.value }))}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void saveEdit(complaint)}
                      disabled={savingId === complaint.id}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                    >
                      {savingId === complaint.id ? 'सहेज रहे हैं…' : 'बदलाव सहेजें'}
                    </button>
                    <button type="button" onClick={() => setEditingId(null)} className="rounded-lg border bg-white px-4 py-2 text-sm font-bold text-slate-700">
                      रद्द करें
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mt-4 rounded-xl border border-slate-100 bg-white px-1 py-1"><p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-slate-400">विषय</p><h3 className="text-base font-extrabold tracking-tight text-slate-900">{complaint.subject}</h3></div>
                  <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5"><p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-slate-400">विवरण</p><p className="whitespace-pre-wrap text-sm leading-5 text-slate-600">{cleanDescription}</p></div>
                </>
              )}
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                {!complaint.deleted_at && (
                  <>
                    <button
                      type="button"
                      onClick={() => beginEdit(complaint)}
                      className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-800 hover:bg-blue-100"
                    >
                      <Pencil className="h-4 w-4" />संपादित करें
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteComplaint(complaint)}
                      disabled={deletingId === complaint.id}
                      className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />{deletingId === complaint.id ? 'हटा रहे हैं…' : 'हटाएँ'}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => void toggleComplaintHistory(complaint)}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <History className="h-4 w-4" />{historyId === complaint.id ? 'इतिहास बंद करें' : 'इतिहास देखें'}
                </button>
              </div>
              {historyId === complaint.id && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h4 className="font-bold text-slate-800">शिकायत का इतिहास</h4>
                  {historyLoading ? (
                    <p className="mt-3 text-sm text-slate-500">इतिहास लोड हो रहा है…</p>
                  ) : historyRows.length === 0 ? (
                    <p className="mt-3 text-sm text-slate-500">इस शिकायत का इतिहास उपलब्ध नहीं है।</p>
                  ) : (
                    <ol className="mt-3 space-y-3">
                      {historyRows.map(entry => {
                        const before = entry.details.before as Record<string, unknown> | undefined;
                        const after = entry.details.after as Record<string, unknown> | undefined;
                        const actionLabel = entry.action === 'created'
                          ? 'शिकायत दर्ज हुई'
                          : entry.action === 'edited'
                            ? 'शिकायत में बदलाव किया गया'
                            : entry.action === 'status_changed'
                              ? 'स्थिति बदली गई'
                              : entry.action === 'deleted'
                                ? 'शिकायत हटाई गई'
                                : entry.action;
                        return (
                          <li key={entry.id} className="border-l-2 border-slate-300 pl-3">
                            <p className="text-sm font-bold text-slate-800">{actionLabel}</p>
                            <time className="text-xs text-slate-500">
                              {Number.isNaN(new Date(entry.created_at).getTime())
                                ? entry.created_at
                                : new Date(entry.created_at).toLocaleString('hi-IN')}
                            </time>
                            {entry.action === 'status_changed' && (
                              <p className="mt-1 text-xs text-slate-700">
                                {String(entry.details.from || '')} → {String(entry.details.to || '')}
                                {entry.details.resolution_message ? ` · जवाब: ${String(entry.details.resolution_message)}` : ''}
                              </p>
                            )}
                            {before && after && (
                              <details className="mt-1 text-xs text-slate-700">
                                <summary className="cursor-pointer font-semibold">बदलाव का विवरण</summary>
                                <div className="mt-2 space-y-2">
                                  {Object.keys(after).map(field => (
                                    <p key={field} className="whitespace-pre-wrap break-words">
                                      <strong>{field === 'category' ? 'श्रेणी' : field === 'subject' ? 'विषय' : 'विवरण'}:</strong>{' '}
                                      {String(before[field] ?? '')} → {String(after[field] ?? '')}
                                    </p>
                                  ))}
                                </div>
                              </details>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </div>
              )}
              {complaint.hasAttachment && (
                <button
                  type="button"
                  onClick={() => void downloadAttachment(complaint)}
                  disabled={downloadingId === complaint.id}
                  className="mt-3 inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-800 hover:bg-blue-100 disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  {downloadingId === complaint.id ? 'डाउनलोड हो रहा है…' : `दस्तावेज़ डाउनलोड करें${complaint.attachmentName ? ` (${complaint.attachmentName})` : ''}`}
                </button>
              )}

              {isDeleted ? (
                <p className="mt-4 text-xs font-semibold text-slate-500">यह शिकायत हटाई जा चुकी है; इसका रिकॉर्ड इतिहास में रखा गया है।</p>
              ) : isResolved ? (
                complaint.resolution_message && (
                  <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                    <p className="text-xs font-bold text-emerald-800">दिया गया जवाब</p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{complaint.resolution_message}</p>
                  </div>
                )
              ) : (
                <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
                  <label htmlFor={`reply-${complaint.id}`} className="block text-xs font-bold text-slate-700">
                    <span className="mb-2 block text-sm font-extrabold text-emerald-900">समाधान का जवाब</span>
                    <span className="mb-2 block text-xs font-normal text-slate-500">विद्यार्थी को भेजे जाने वाले उत्तर को यहाँ लिखें</span>
                  </label>
                  <textarea
                    id={`reply-${complaint.id}`}
                    rows={2}
                    value={replies[complaint.id] || ''}
                    onChange={event => setReplies(current => ({ ...current, [complaint.id]: event.target.value }))}
                    placeholder="विद्यार्थी के लिए समाधान का संदेश लिखें…"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm shadow-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => void resolveComplaint(complaint)}
                    disabled={savingId === complaint.id || !(replies[complaint.id] || '').trim()}
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <CheckCircle2 className="mr-2 inline h-4 w-4" />
                    {savingId === complaint.id ? 'जवाब सहेज रहे हैं…' : 'जवाब के साथ हल करें'}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
      </>
      )}
    </section>
  );
}
