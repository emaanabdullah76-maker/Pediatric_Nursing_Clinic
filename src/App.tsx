import React, { useEffect, useState } from 'react';
import { AssessmentData, Language } from './types/assessment';
import {
  createBlankAssessment,
  VACCINE_SCHEDULE_GROUPS,
} from './data/clinicalConstants';
import { STEP_META, UI_TEXT } from './data/i18n';
import { isBannedStudentName } from './utils/nameValidation';
import { Step1GroupPersonal } from './components/steps/Step1GroupPersonal';
import { Step2CcHopiMeds } from './components/steps/Step2CcHopiMeds';
import { Step3BirthHistory } from './components/steps/Step3BirthHistory';
import { Step4PmhPshFeeding } from './components/steps/Step4PmhPshFeeding';
import { Step5Immunization } from './components/steps/Step5Immunization';
import { Step6Developmental } from './components/steps/Step6Developmental';
import { Step7FamilySocial } from './components/steps/Step7FamilySocial';
import { AssessmentSummaryView } from './components/AssessmentSummaryView';
import { NewPatientModal } from './components/NewPatientModal';
import { DeveloperInfoModal } from './components/DeveloperInfoModal';

const STORAGE_CURRENT_KEY = 'pediatric_draft';
const STORAGE_LANG_KEY = 'app_lang';
const TOTAL_VACCINES = VACCINE_SCHEDULE_GROUPS.reduce(
  (acc, g) => acc + g.vaccines.length,
  0
);

function loadInitialAssessment(): AssessmentData {
  try {
    const raw = localStorage.getItem(STORAGE_CURRENT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AssessmentData;
      if (parsed && typeof parsed === 'object' && parsed.id) {
        return {
          ...createBlankAssessment(),
          ...parsed,
          patientAgeMonths: parsed.patientAgeMonths ?? '',
        };
      }
    }
  } catch {
    // fallback
  }
  return createBlankAssessment();
}

function loadInitialLang(): Language {
  try {
    const raw = localStorage.getItem(STORAGE_LANG_KEY);
    if (raw === 'en' || raw === 'ku') return raw;
  } catch {
    // ignore
  }
  return 'en';
}

export default function App() {
  const [data, setData] = useState<AssessmentData>(() => loadInitialAssessment());
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [lang, setLang] = useState<Language>(() => loadInitialLang());
  const [showSummary, setShowSummary] = useState<boolean>(false);
  const [showNewPatientModal, setShowNewPatientModal] = useState<boolean>(false);
  const [showDeveloperModal, setShowDeveloperModal] = useState<boolean>(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [hasStudentNameError, setHasStudentNameError] = useState<boolean>(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CURRENT_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
  }, [data]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // ignore
    }
    document.documentElement.dir = lang === 'ku' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang === 'ku' ? 'ckb' : 'en';
  }, [lang]);

  const t = UI_TEXT[lang];
  const stepInfo = STEP_META[currentStep - 1] || STEP_META[0];

  const triggerToast = (msg: string) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(null), 2500);
  };

  const handleStepSelect = (step: number) => {
    setValidationErrors([]);
    setHasStudentNameError(false);
    setShowSummary(false);
    setCurrentStep(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNext = () => {
    if (currentStep === 1) {
      const errs: string[] = [];
      if (!data.patientName.trim()) errs.push('patientName');
      if (!data.patientAge.trim() && !data.patientAgeMonths.trim()) errs.push('patientAge');
      if (!data.residence.trim()) errs.push('residence');

      const anyBanned = data.students.some((s) => isBannedStudentName(s));
      if (anyBanned) {
        setHasStudentNameError(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      } else {
        setHasStudentNameError(false);
      }

      if (errs.length > 0) {
        setValidationErrors(errs);
        window.scrollTo({ top: 200, behavior: 'smooth' });
        return;
      }
    }

    if (currentStep === 2 && !data.ccText.trim()) {
      setValidationErrors(['ccText']);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setValidationErrors([]);
    setHasStudentNameError(false);

    if (currentStep < 7) {
      setCurrentStep((s) => s + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setShowSummary(true);
      triggerToast(lang === 'ku' ? 'هەڵسەنگاندن پاشەکەوت کرا' : 'Assessment saved successfully');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setValidationErrors([]);
    setHasStudentNameError(false);
    if (showSummary) {
      setShowSummary(false);
      return;
    }
    if (currentStep > 1) {
      setCurrentStep((s) => s - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleConfirmNewPatient = () => {
    setData(createBlankAssessment());
    setCurrentStep(1);
    setShowSummary(false);
    setValidationErrors([]);
    setHasStudentNameError(false);
    triggerToast(lang === 'ku' ? 'دەستپێکردنی نەخۆشی نوێ' : 'Started new patient chart');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeStudentCount = data.students.filter((s) => s.trim()).length;
  const anyStudentBanned = data.students.some((s) => isBannedStudentName(s));

  return (
    <div className={`overflow-x-hidden w-full min-h-screen medical-pattern-bg text-on-surface font-body ${lang === 'ku' ? 'rtl font-["Noto_Sans_Arabic",sans-serif]' : ''}`}>
      <div className="max-w-7xl mx-auto lg:flex lg:gap-6 lg:px-6 lg:items-start">
        {/* Desktop & Landscape iPad Left Navigation Sidebar */}
        <aside className="no-print hidden lg:flex lg:w-64 shrink-0 lg:sticky lg:top-6 lg:py-6 flex-col gap-gutter-lg">
          <div className="bg-surface border border-[#E2E8F0] rounded-lg p-gutter-xl shadow-[0_8px_24px_-4px_rgba(15,23,42,0.06)] flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-0.5">
              <span className="font-headline text-headline-md text-on-surface">
                {t.clinicTitle}
              </span>
              <span className="font-body text-label-sm text-on-surface-muted">
                {t.universitySubtitle}
              </span>
            </div>

            <div className="p-3 rounded-md bg-surface-input border border-border flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md text-on-surface truncate">
                  {data.patientName || 'Unnamed Patient'}
                </span>
                <span className="font-mono text-mono-sm text-primary shrink-0">
                  {data.bloodGroup}
                </span>
              </div>
              <div className="font-body text-body-sm text-on-surface-muted">
                {data.patientAge ? `${data.patientAge} yrs` : 'Age —'} • {data.sex} •{' '}
                {activeStudentCount} {activeStudentCount === 1 ? 'student' : 'students'}
              </div>
              {data.ccText && (
                <p className="font-body text-body-sm text-on-surface line-clamp-2 pt-1 border-t border-border/70">
                  {data.ccText}
                </p>
              )}
              <div className="flex items-center justify-between pt-1 font-mono text-mono-sm text-on-surface-muted tabular-nums">
                <span>Immunization</span>
                <span className="text-primary">
                  {data.checkedVaccines.length} / {TOTAL_VACCINES}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSummary((v) => !v)}
              className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded-full bg-primary-soft border border-primary/25 text-on-primary-soft font-label text-label-sm hover:bg-primary/15 transition-all duration-150 ease-out active:scale-[0.98] whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                assignment
              </span>
              <span>{showSummary ? 'Edit Form' : t.viewSummary}</span>
            </button>
          </div>

          <nav
            aria-label="Clinical assessment steps"
            className="bg-surface border border-[#E2E8F0] rounded-lg p-gutter-md shadow-[0_8px_24px_-4px_rgba(15,23,42,0.06)] flex flex-col gap-1"
          >
            {STEP_META.map((item) => {
              const isActive = !showSummary && currentStep === item.step;
              const isPast = !showSummary && item.step < currentStep;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => handleStepSelect(item.step)}
                  className={`w-full flex items-center gap-gutter-sm px-3 py-2.5 rounded-md text-start transition-all duration-150 ease-out active:scale-[0.98] ${
                    isActive
                      ? 'bg-primary-soft text-on-primary-soft border border-primary/40'
                      : 'text-on-surface hover:bg-surface-input border border-transparent'
                  }`}
                >
                  <span
                    className={`inline-flex items-center justify-center w-6 h-6 rounded-full font-mono text-mono-sm shrink-0 ${
                      isActive
                        ? 'bg-primary text-on-primary'
                        : isPast
                        ? 'bg-primary-soft text-primary'
                        : 'bg-surface-input text-on-surface-muted border border-border'
                    }`}
                  >
                    {isPast ? '✓' : item.step}
                  </span>
                  <span className="font-label text-label-md truncate">
                    {lang === 'ku' ? item.kuShort : item.enShort}
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Responsive Clinical Intake Shell */}
        <div
          id="app-shell"
          className="min-h-screen w-full md:max-w-3xl lg:max-w-4xl mx-auto lg:flex-1 min-w-0 flex flex-col pb-28"
        >
          {/* Sticky Header */}
          <header className="no-print sticky top-0 z-40 bg-white/[0.94] backdrop-blur-[10px] border-b border-[#E2E8F0] px-4 md:px-6 py-gutter-md flex flex-col gap-gutter-md lg:rounded-b-lg">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col min-w-0">
                <h1
                  className={`font-headline ${
                    currentStep === 1 ? 'text-headline-md' : 'text-title-sm'
                  } text-on-surface text-balance`}
                >
                  {t.clinicTitle}
                </h1>
                <p className="font-body text-label-sm text-on-surface-muted truncate">
                  {t.universitySubtitle}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {/* Compact EN | کوردی Pill Toggle */}
                <div
                  className="h-9 inline-flex items-center p-0.5 rounded-full bg-surface-input border border-border shrink-0 whitespace-nowrap"
                  role="group"
                  aria-label="Language toggle"
                >
                  <button
                    type="button"
                    onClick={() => setLang('en')}
                    className={`h-8 px-3 rounded-full text-xs font-medium transition-all duration-150 ease-out active:scale-[0.98] shrink-0 whitespace-nowrap flex items-center justify-center ${
                      lang === 'en'
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-muted hover:text-on-surface'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang('ku')}
                    className={`h-8 px-3 rounded-full text-xs font-medium transition-all duration-150 ease-out active:scale-[0.98] shrink-0 whitespace-nowrap flex items-center justify-center ${
                      lang === 'ku'
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-muted hover:text-on-surface'
                    }`}
                  >
                    کوردی
                  </button>
                </div>

                {/* New Patient Pill Button */}
                <button
                  type="button"
                  onClick={() => setShowNewPatientModal(true)}
                  className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-full bg-primary-soft border border-primary/25 text-on-primary-soft hover:bg-primary/15 transition-all duration-150 ease-out active:scale-[0.98] shrink-0 whitespace-nowrap text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    refresh
                  </span>
                  <span className="whitespace-nowrap">
                    {t.newPatient}
                  </span>
                </button>
              </div>
            </div>

            {/* Mobile Quick Step Dots + Progress Bar */}
            {!showSummary && (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-md text-primary truncate">
                    {lang === 'ku' ? stepInfo.kuTitle : stepInfo.enTitle}
                  </span>
                  <span
                    className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                      currentStep === 7 ? 'text-primary' : 'text-on-surface-muted'
                    }`}
                  >
                    {currentStep === 1 ? '1 / 7' : `${stepInfo.percent}%`}
                  </span>
                </div>
                <div
                  className="w-full h-2 rounded-full bg-surface-input border border-border overflow-hidden"
                  role="progressbar"
                  aria-valuenow={stepInfo.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Step ${currentStep} of 7`}
                >
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300 ease-out"
                    style={{
                      width: currentStep === 1 ? '14.3%' : `${stepInfo.percent}%`,
                    }}
                  />
                </div>

                <div className="flex lg:hidden items-center justify-between gap-1 pt-0.5">
                  {STEP_META.map((s) => (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => handleStepSelect(s.step)}
                      aria-label={`Go to step ${s.step}`}
                      className={`flex-1 py-1 rounded-full font-mono text-[11px] transition-all duration-150 ease-out active:scale-[0.98] ${
                        currentStep === s.step
                          ? 'bg-primary text-on-primary font-semibold'
                          : s.step < currentStep
                          ? 'bg-primary-soft text-primary'
                          : 'bg-surface-input text-on-surface-muted border border-border'
                      }`}
                    >
                      {s.step}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setShowSummary(true)}
                    aria-label="View clinical summary"
                    className="px-2 py-1 rounded-full bg-surface-input border border-border text-primary font-label text-[11px] transition-all duration-150 ease-out active:scale-[0.98]"
                  >
                    <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                      assignment
                    </span>
                  </button>
                </div>
              </div>
            )}
          </header>

          {/* Toast feedback */}
          {saveToast && (
            <div className="no-print mx-4 md:mx-6 mt-gutter-md px-3.5 py-2 rounded-md bg-primary text-on-primary font-label text-label-sm flex items-center justify-between shadow-sm">
              <span>{saveToast}</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                check_circle
              </span>
            </div>
          )}

          {/* Validation alert banner */}
          {validationErrors.length > 0 && (
            <div
              role="alert"
              className="no-print mx-4 md:mx-6 mt-gutter-md px-3.5 py-2.5 rounded-md bg-required/10 border border-required/40 text-required font-label text-label-sm flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                error
              </span>
              <span>
                Please complete all required fields marked with * before advancing.
              </span>
            </div>
          )}

          {/* Main Scrollable Content */}
          <main className="flex-1 px-4 md:px-6 py-gutter-lg flex flex-col gap-gutter-lg">
            {showSummary ? (
              <div key="summary" className="animate-step-enter">
                <AssessmentSummaryView
                  data={data}
                  lang={lang}
                  onEditStep={(step) => handleStepSelect(step)}
                  onStartNewPatient={() => setShowNewPatientModal(true)}
                  onCloseSummary={() => setShowSummary(false)}
                  onUpdateAiHistory={(history) =>
                    setData((prev) => ({
                      ...prev,
                      aiPatientHistory: history,
                      updatedAt: new Date().toISOString(),
                    }))
                  }
                />
              </div>
            ) : (
              <div key={currentStep} className="animate-step-enter flex flex-col gap-gutter-lg">
                {currentStep === 1 && (
                  <Step1GroupPersonal
                    data={data}
                    onChange={setData}
                    lang={lang}
                    validationErrors={validationErrors}
                  />
                )}
                {currentStep === 2 && (
                  <Step2CcHopiMeds
                    data={data}
                    onChange={setData}
                    lang={lang}
                    validationErrors={validationErrors}
                  />
                )}
                {currentStep === 3 && (
                  <Step3BirthHistory data={data} onChange={setData} lang={lang} />
                )}
                {currentStep === 4 && (
                  <Step4PmhPshFeeding data={data} onChange={setData} lang={lang} />
                )}
                {currentStep === 5 && (
                  <Step5Immunization data={data} onChange={setData} lang={lang} />
                )}
                {currentStep === 6 && (
                  <Step6Developmental data={data} onChange={setData} lang={lang} />
                )}
                {currentStep === 7 && (
                  <Step7FamilySocial data={data} onChange={setData} lang={lang} />
                )}

                {/* Subtle Developer Attribution Footer */}
                <div className="no-print pt-2 pb-1 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-center">
                  <span className="font-body text-xs text-on-surface-muted">
                    Developed by Ab Emaan • College of Engineering
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowDeveloperModal(true)}
                    className="px-2.5 py-0.5 rounded-full bg-surface border border-[#E2E8F0] text-[11px] font-medium text-on-surface-muted hover:text-[#0369A1] hover:border-[#0369A1]/40 transition-all duration-150 ease-out active:scale-[0.98]"
                  >
                    Developer Contact
                  </button>
                </div>
              </div>
            )}
          </main>

        </div>
      </div>

      {/* Fixed Bottom Action Bar */}
      {!showSummary && (
        <footer className="no-print fixed bottom-0 inset-x-0 z-50 bg-white/[0.94] backdrop-blur-[10px] border-t border-[#E2E8F0] py-3 shadow-lg">
          <div className="max-w-7xl mx-auto lg:flex lg:gap-6 lg:px-6">
            <div className="hidden lg:block lg:w-64 shrink-0" aria-hidden="true" />
            <div className="w-full max-w-md md:max-w-3xl lg:max-w-4xl mx-auto lg:flex-1 px-4 md:px-6">
              {currentStep === 1 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={anyStudentBanned}
                  className="w-full h-12 px-5 rounded-2xl inline-flex items-center justify-center gap-2 bg-primary text-on-primary shadow-sm hover:bg-[#075985] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 text-sm font-semibold whitespace-nowrap"
                >
                  <span>{t.saveNext}</span>
                </button>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="col-span-1 h-12 px-5 rounded-2xl inline-flex items-center justify-center bg-surface-input border border-[#CBD5E1] text-on-surface hover:border-primary transition-all duration-150 ease-out active:scale-[0.98] text-sm font-semibold whitespace-nowrap"
                  >
                    <span>{t.back}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="col-span-2 h-12 px-5 rounded-2xl inline-flex items-center justify-center gap-1.5 bg-primary text-on-primary shadow-sm hover:bg-[#075985] active:scale-[0.98] transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 text-sm font-semibold whitespace-nowrap"
                  >
                    <span>
                      {currentStep === 7 ? t.saveComplete : t.saveNext}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </footer>
      )}

      <NewPatientModal
        open={showNewPatientModal}
        lang={lang}
        onClose={() => setShowNewPatientModal(false)}
        onConfirmNewPatient={handleConfirmNewPatient}
      />

      <DeveloperInfoModal
        open={showDeveloperModal}
        lang={lang}
        onClose={() => setShowDeveloperModal(false)}
      />
    </div>
  );
}
