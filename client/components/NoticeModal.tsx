import React from 'react';
import { Calendar, Download, FileText, X } from 'lucide-react';
import type { NoticeItem } from '../types';

export const NoticeModal: React.FC<{ notice: NoticeItem | null; lang: 'hi' | 'en'; onClose: () => void }> = ({ notice, lang, onClose }) => {
  if (!notice) return null;
  const openAttachment = () => { if (notice.pdfAttachment) window.open(notice.pdfAttachment, '_blank', 'noopener,noreferrer'); };
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4" onClick={onClose}>
    <div className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl" onClick={e => e.stopPropagation()}>
      <div className="flex items-start justify-between border-b p-6"><div><p className="text-xs font-bold uppercase tracking-widest text-amber-600">{lang === 'hi' ? 'आधिकारिक परिपत्र' : 'Official Circular'}</p><h2 className="mt-2 text-2xl font-black text-slate-950">{notice.titleHi}</h2></div><button onClick={onClose} className="rounded-full bg-slate-100 p-2 text-slate-500"><X /></button></div>
      <div className="space-y-4 p-6"><div className="rounded-2xl border border-amber-200 bg-amber-50 p-5"><div className="flex items-center gap-3"><FileText className="text-amber-700" /><p className="font-bold text-slate-900">{notice.titleHi}</p></div></div>
        <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs font-bold text-slate-500"><FileText className="mr-1 inline h-4 w-4" />{lang === 'hi' ? 'सूचना क्रमांक' : 'Notice No.'}</p><p className="mt-1 font-mono text-sm font-black">{notice.noticeNo}</p></div><div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs font-bold text-slate-500"><Calendar className="mr-1 inline h-4 w-4" />{lang === 'hi' ? 'प्रकाशन तिथि' : 'Publish Date'}</p><p className="mt-1 text-sm font-black">{notice.publishDate}</p></div></div>
        <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs font-bold text-slate-500">{lang === 'hi' ? 'विवरण' : 'Description'}</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-800">{notice.titleEn}</p></div>
      </div><div className="flex justify-end border-t p-5">{notice.pdfAttachment && <button onClick={openAttachment} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-black text-white"><Download className="h-4 w-4" />{lang === 'hi' ? 'विस्तार से देखें' : 'View details'}</button>}</div>
    </div></div>;
};
