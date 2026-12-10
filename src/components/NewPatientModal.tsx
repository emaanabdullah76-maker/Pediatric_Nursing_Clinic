import React from 'react';
import { Language } from '../types/assessment';

interface NewPatientModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
  onConfirmNewPatient: () => void;
}

export function NewPatientModal({
  open,
  lang,
  onClose,
  onConfirmNewPatient,
}: NewPatientModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-xs p-4 animate-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-patient-modal-title"
    >
      <div className="w-full max-w-sm bg-surface rounded-2xl border border-[#E2E8F0] shadow-[0_8px_24px_-4px_rgba(15,23,42,0.12)] p-6 flex flex-col gap-4 animate-step-enter">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary-soft text-primary shrink-0">
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              warning
            </span>
          </span>
          <h2
            id="new-patient-modal-title"
            className="font-headline text-headline-md text-on-surface"
          >
            {lang === 'ku' ? 'دەستپێکردنی نەخۆشی نوێ؟' : 'Start New Patient?'}
          </h2>
        </div>

        <p className="font-body text-body-sm text-on-surface-muted leading-relaxed">
          {lang === 'ku'
            ? 'ئاگاداری: دەستپێکردنی نەخۆشی نوێ دەبێتە هۆی لەدەستدانی زانیاری و تۆمارەکانی نەخۆشی ئێستا لە وێبسایتەکەدا. ئایا دڵنیایت؟'
            : 'Warning: Starting a new patient will reset the current patient data collected on this web session. Any unsaved intake data will be lost.'}
        </p>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-surface-input border border-border text-on-surface font-label text-label-sm hover:border-primary transition-all duration-150 ease-out active:scale-[0.98]"
          >
            {lang === 'ku' ? 'پەشیمانبوونەوە' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirmNewPatient();
              onClose();
            }}
            className="px-4 py-2 rounded-full bg-required text-white font-label text-label-sm hover:opacity-90 transition-all duration-150 ease-out active:scale-[0.98]"
          >
            {lang === 'ku' ? 'نەخۆشی نوێ' : 'Start New Patient'}
          </button>
        </div>
      </div>
    </div>
  );
}
