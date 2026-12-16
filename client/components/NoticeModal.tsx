import React from 'react';
import { Calendar, Download, FileText, Tag, X } from 'lucide-react';
import { NoticeItem } from '../types';

interface Props {
  isOpen: boolean;
  notice: NoticeItem | null;
  lang: 'hi' | 'en';
  onClose: () => void;
}

export const NoticeModal: React.FC<Props> = ({ isOpen, notice, lang, onClose }) => {
  if (!isOpen || !notice) return null;

  const title = lang === 'hi' ? notice.titleHi : notice.titleEn;

  const openAttachment = () => {
    if (notice.pdfAttachment) {
      window.open(notice.pdfAttachment, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="max-h-[92vh] w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div className="min-w-0">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-amber-600">
              {lang === 'hi' ? 'आधिकारिक परिपत्र' : 'Official Circular'}
            </p>
            <h2 className="mt-2 text-xl font-black leading-snug text-slate-950 sm:text-2xl">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full bg-slate-100 p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
            aria-label={lang === 'hi' ? 'बंद करें' : 'Close'}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[calc(92vh-150px)] overflow-y-auto p-6">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-600 text-white">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold leading-6 text-slate-900">{title}</p>
                {notice.isUrgent && (
                  <span className="mt-2 inline-block rounded-md bg-red-100 px-2 py-1 text-[10px] font-bold text-red-700">
                    {lang === 'hi' ? 'अति आवश्यक सूचना' : 'Urgent Notice'}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                <FileText className="h-3.5 w-3.5" />
                {lang === 'hi' ? 'सूचना क्रमांक' : 'Notice No.'}
              </p>
              <p className="mt-1 break-all font-mono text-sm font-black text-slate-900">{notice.noticeNo}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                {lang === 'hi' ? 'प्रकाशन तिथि' : 'Publish Date'}
              </p>
              <p className="mt-1 text-sm font-black text-slate-900">{notice.publishDate}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 sm:col-span-2">
              <p className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                <Tag className="h-3.5 w-3.5" />
                {lang === 'hi' ? 'श्रेणी' : 'Category'}
              </p>
              <p className="mt-1 text-sm font-black text-slate-900">{notice.category}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-white px-6 py-4">
          {notice.pdfAttachment ? (
            <button
              type="button"
              onClick={openAttachment}
              className="flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-black text-white shadow-lg transition hover:bg-blue-900"
            >
              <Download className="h-4 w-4" />
              {lang === 'hi' ? 'परिपत्र डाउनलोड करें' : 'Download Circular'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-black text-white"
            >
              {lang === 'hi' ? 'बंद करें' : 'Close'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
