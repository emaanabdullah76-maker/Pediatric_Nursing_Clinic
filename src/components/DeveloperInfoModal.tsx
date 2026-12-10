import React from 'react';
import { Language } from '../types/assessment';

interface DeveloperInfoModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
}

const FACEBOOK_URL = 'https://www.facebook.com/share/153thXjanYV/';

export function DeveloperInfoModal({
  open,
  lang,
  onClose,
}: DeveloperInfoModalProps) {
  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-xs p-4 animate-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="developer-info-modal-title"
      onClick={onClose}
    >
      <div
        dir={lang === 'ku' ? 'rtl' : 'ltr'}
        className="w-full max-w-sm bg-surface rounded-2xl border border-[#E2E8F0] shadow-[0_8px_24px_-4px_rgba(15,23,42,0.12)] p-6 flex flex-col gap-4 animate-step-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#E0F2FE] text-[#0369A1] shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                person
              </span>
            </span>
            <h2
              id="developer-info-modal-title"
              className="font-headline text-headline-md text-on-surface"
            >
              Developer Info
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface-input border border-[#E2E8F0] text-on-surface-muted hover:text-on-surface transition-all duration-150 ease-out active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="p-3.5 rounded-xl bg-surface-input border border-[#E2E8F0] flex flex-col gap-1">
          <span className="font-headline text-title-sm text-on-surface">
            Ab Emaan
          </span>
          <span className="font-body text-body-sm text-on-surface-muted">
            Software Engineering Student • College of Engineering
          </span>
        </div>

        <a
          href={FACEBOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#E0F2FE] border border-[#0369A1]/25 text-[#0369A1] font-label text-label-md hover:bg-[#0369A1] hover:text-white transition-all duration-150 ease-out active:scale-[0.98]"
        >
          <span className="inline-flex items-center gap-2.5 min-w-0">
            <svg
              className="w-4 h-4 shrink-0"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.77-1.63 1.57v1.89h2.77l-.44 2.91h-2.33V22c4.78-.76 8.43-4.92 8.43-9.94z" />
            </svg>
            <span className="truncate">Facebook — Ab Emaan</span>
          </span>
          <span className="material-symbols-outlined text-[16px] shrink-0" aria-hidden="true">
            open_in_new
          </span>
        </a>
      </div>
    </div>
  );
}
