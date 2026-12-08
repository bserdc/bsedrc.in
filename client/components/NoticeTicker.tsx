import React from 'react';
import { Bell, ArrowRight } from 'lucide-react';
import { NoticeItem } from '../types';

interface Props {
  notices: NoticeItem[];
  lang: 'hi' | 'en';
  onNoticeClick: (notice: NoticeItem) => void;
}

export const NoticeTicker: React.FC<Props> = ({ notices, lang, onNoticeClick }) => {
  if (!notices || notices.length === 0) return null;

  return (
    <div className="bg-amber-700 text-white text-xs font-medium border-y border-amber-800">
      <div className="max-w-7xl mx-auto px-4 flex items-center h-10 overflow-hidden">
        {/* Label */}
        <div className="flex items-center gap-1.5 bg-amber-900/60 px-3 py-1 rounded-sm shrink-0 mr-4 font-bold tracking-wide">
          <Bell className="w-3.5 h-3.5 text-amber-300 animate-bounce" />
          <span>{lang === 'hi' ? 'महत्वपूर्ण सूचना (Ticker)' : 'Urgent Notice'}</span>
        </div>

        {/* Scrolling text items */}
        <div className="flex-1 overflow-hidden whitespace-nowrap">
          <div className="inline-flex items-center gap-8 animate-none hover:pause">
            {notices.map((n, idx) => (
              <button
                key={n.id}
                onClick={() => onNoticeClick(n)}
                className="inline-flex items-center gap-2 hover:underline hover:text-amber-200 transition-colors cursor-pointer text-xs"
              >
                <span>·</span>
                <span>{lang === 'hi' ? n.titleHi : n.titleEn}</span>
                <span className="text-amber-200 text-[10px] bg-amber-900/40 px-1.5 py-0.5 rounded">
                  {n.publishDate}
                </span>
                <ArrowRight className="w-3 h-3 opacity-70" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
