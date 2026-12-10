import React, { useRef, useState } from 'react';
import { AssessmentData, Language } from '../types/assessment';
import { VACCINE_SCHEDULE_GROUPS } from '../data/clinicalConstants';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

interface SummaryProps {
  data: AssessmentData;
  lang: Language;
  onEditStep: (step: number) => void;
  onStartNewPatient: () => void;
  onCloseSummary: () => void;
  onUpdateAiHistory: (history: string) => void;
}

const TOTAL_VACCINES = VACCINE_SCHEDULE_GROUPS.reduce(
  (acc, g) => acc + g.vaccines.length,
  0
);

const PDF_TEXT = {
  en: {
    university: 'University of Raparin • College of Nursing',
    title: 'Pediatric Nursing Clinic — Clinical Assessment Sheet',
    date: 'Date',
    time: 'Time',
    patient: 'Patient',
    edit: 'Edit',
    sec1: '01. Personal History & Group Info',
    sec2: '02. Chief Complaint (CC), HOPI & Medications',
    sec3: '03. Prenatal, Natal & Post-natal History',
    sec4: '04. Past Medical, Surgical & Feeding History',
    sec5: '05. Immunization History',
    sec6: '06. Developmental History',
    sec7: '07. Family History & Social History',
    studentGroup: 'Student Group Names:',
    patientNameAge: 'Patient Name & Age:',
    sexBlood: 'Sex & Blood Group:',
    residence: 'Home & Residence:',
    sourceReliability: 'Source & Reliability:',
    parents: 'Parents:',
    personalParagraph: 'Personal History Paragraph:',
    cc: 'Chief Complaint (CC):',
    onsetDuration: 'Onset & Duration:',
    severityCourse: 'Severity & Course:',
    systemFindings: 'Bulleted System Findings:',
    hopiNarrative: 'HOPI Story / Narrative:',
    medicationsSheet: 'Medications Sheet:',
    noneRecorded: 'None recorded',
    obstetric: 'Obstetric History:',
    maternalDiseases: 'Maternal Diseases:',
    deliveryDetails: 'Delivery Details:',
    gestationalMeasurements: 'Gestational Age & Measurements:',
    postnatalDischarge: 'Post-natal Adaptation & Discharge:',
    birthSummary: 'Birth History Summary:',
    pmhSimilar: 'PMH Similar Conditions:',
    chronicDiseases: 'Chronic Diseases:',
    feedingType: 'Feeding Type:',
    weaningSolids: 'Weaning & Solids:',
    iraqiAdherence: 'Iraqi Schedule Adherence:',
    dosesCompleted: 'Doses Completed',
    lastVaccine: 'Last Vaccine:',
    postVaxComplications: 'Post-Vaccine Complications:',
    socialDomain: 'Social:',
    speechDomain: 'Speech & Language:',
    visionDomain: 'Vision:',
    hearingDomain: 'Hearing:',
    devNotes: 'Developmental Notes:',
    familyHealthOrder: 'Family Health & Order:',
    consanguinityInherited: 'Consanguinity & Inherited Diseases:',
    homeEnv: 'Home Environment:',
    smokingHabits: 'Smoking & Habits:',
    signatureBlockTitle: 'Pediatric Nursing Clinic — Student Signature Block',
    signatureBlockSub: 'Certified Clinical Student Group Evaluation',
    assessmentDate: 'Assessment Date:',
    studentMembers: 'Student Members:',
    supervisorSign: 'Clinical Supervisor Sign-off',
    footer1: 'Adult Clinic Digital Assessment System — Built for University of Raparin, College of Nursing',
    footer2: 'Developed by Ab Emaan • Software Engineering Student, College of Engineering',
    facebookLabel: 'Facebook: Ab Emaan',
    footer3: 'Built with faith, crafted with precision, in service of healing.',
    downloadPdf: 'Download A4 PDF',
    generating: 'Generating PDF...',
    backToForm: 'Back to Form',
    newPatient: 'New Patient',
    generateAiHistory: '✨ Generate AI Patient History',
    generatingAiHistory: 'Writing Clinical History...',
    clinicalHistorySummary: 'Clinical History Summary',
    aiBoxTitle: 'AI Clinical History Narrative',
    aiBoxHint: 'Generates a natural, unique clinical write-up from your entered form data. Editable before PDF export.',
    aiClear: 'Clear',
    aiError: 'Could not generate clinical history right now. Please try again.',
  },
  ku: {
    university: 'زانکۆی ڕاپەڕین • کۆلێژی پەرستاری',
    title: 'کلینیکی پەرستاری منداڵان — پەڕاوی هەڵسەنگاندنی کلینیکی',
    date: 'بەروار',
    time: 'کات',
    patient: 'نەخۆش',
    edit: 'دەستکاری',
    sec1: '٠١. مێژووی کەسی و زانیاری گروپ',
    sec2: '٠٢. سکاڵای سەرەکی، مێژووی نەخۆشی و دەرمان',
    sec3: '٠٣. مێژووی پێش، کاتی و دوای لەدایکبوون',
    sec4: '٠٤. مێژووی پزیشکی، نەشتەرگەری و خۆراک',
    sec5: '٠٥. مێژووی کوتان',
    sec6: '٠٦. مێژووی گەشەکردن',
    sec7: '٠٧. مێژووی خێزان و کۆمەڵایەتی',
    studentGroup: 'ناوی خوێندکارانی گروپ:',
    patientNameAge: 'ناوی نەخۆش و تەمەن:',
    sexBlood: 'ڕەگەز و گروپی خوێن:',
    residence: 'شوێنی نیشتەجێبوون:',
    sourceReliability: 'سەرچاوە و متمانەپێکراوی:',
    parents: 'دایک و باوک:',
    personalParagraph: 'پوختەی مێژووی کەسی:',
    cc: 'سکاڵای سەرەکی (CC):',
    onsetDuration: 'دەستپێک و ماوە:',
    severityCourse: 'تووندی و ڕێچکە:',
    systemFindings: 'نیشانە هاوپێچەکان:',
    hopiNarrative: 'چیرۆک و گێڕانەوەی HOPI:',
    medicationsSheet: 'پەڕاوی دەرمانەکان:',
    noneRecorded: 'هیچ تۆمار نەکراوە',
    obstetric: 'مێژووی دووگیانی (G & P):',
    maternalDiseases: 'نەخۆشییەکانی دایک:',
    deliveryDetails: 'وردەکاری منداڵبوون:',
    gestationalMeasurements: 'تەمەنی دووگیانی و پێوانەکان:',
    postnatalDischarge: 'بارودۆخی دوای لەدایکبوون و دەرچوون:',
    birthSummary: 'پوختەی مێژووی لەدایکبوون:',
    pmhSimilar: 'نەخۆشی هاوشێوەی ڕابردوو:',
    chronicDiseases: 'نەخۆشییە درێژخایەنەکان:',
    feedingType: 'جۆری خۆراکپێدان:',
    weaningSolids: 'لەشیربڕینەوە و خواردنی ڕەق:',
    iraqiAdherence: 'پابەندبوون بە خشتەی عێراق:',
    dosesCompleted: 'ژەمی تەواوکراو',
    lastVaccine: 'دواین کوتان:',
    postVaxComplications: 'کاردانەوەکانی دوای کوتان:',
    socialDomain: 'کۆمەڵایەتی:',
    speechDomain: 'قسەکردن و زمان:',
    visionDomain: 'بینین:',
    hearingDomain: 'بیستن:',
    devNotes: 'تێبینییەکانی گەشەکردن:',
    familyHealthOrder: 'تەندروستی خێزان و ریزبەندی:',
    consanguinityInherited: 'کۆنسەنگوینیتی و نەخۆشی بۆماوەیی:',
    homeEnv: 'ژینگەی ماڵ:',
    smokingHabits: 'جگەرەکێشان و خووەکان:',
    signatureBlockTitle: 'کلینیکی پەرستاری منداڵان — خانەی واژۆی خوێندکاران',
    signatureBlockSub: 'هەڵسەنگاندنی باوەڕپێکراوی گروپی پەرستاری کلینیکی',
    assessmentDate: 'بەرواری هەڵسەنگاندن:',
    studentMembers: 'ئەندامانی گروپ:',
    supervisorSign: 'واژۆی سەرپەرشتیاری کلینیکی',
    footer1: 'سیستەمی هەڵسەنگاندنی دیجیتالی کلینیکی — دروستکراوە بۆ زانکۆی ڕاپەڕین، کۆلێژی پەرستاری',
    footer2: 'گەشەپێدراوە لەلایەن Ab Emaan • قوتابی ئەندازیاری نرمامۆشک، کۆلێژی ئەندازیاری',
    facebookLabel: 'Facebook: Ab Emaan',
    footer3: 'بە باوەڕەوە دروستکراوە، بە وردی ڕێکخراوە، لە خزمەت چاکبوونەوەدا.',
    downloadPdf: 'دابەزاندنی PDFی A4',
    generating: 'دروستکردنی PDF...',
    backToForm: 'گەڕانەوە بۆ فۆڕم',
    newPatient: 'نەخۆشی نوێ',
    generateAiHistory: '✨ دروستکردنی مێژووی نەخۆش بە AI',
    generatingAiHistory: 'دروستکردنی مێژووی کلینیکی...',
    clinicalHistorySummary: 'پوختەی مێژووی کلینیکی نەخۆش',
    aiBoxTitle: 'گێڕانەوەی مێژووی نەخۆش بە AI',
    aiBoxHint: 'مێژوویەکی کلینیکی سروشتی و جیاواز لە زانیارییە تۆمارکراوەکان دروست دەکات. دەتوانیت دەستکاری بکەیت پێش دابەزاندنی PDF.',
    aiClear: 'سڕینەوە',
    aiError: 'نەتوانرا مێژووی کلینیکی دروست بکرێت. تکایە دووبارە هەوڵبدەرەوە.',
  },
};

export function AssessmentSummaryView({
  data,
  lang,
  onEditStep,
  onStartNewPatient,
  onCloseSummary,
  onUpdateAiHistory,
}: SummaryProps) {
  const [exporting, setExporting] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const reportRef = useRef<HTMLDivElement>(null);
  const t = PDF_TEXT[lang];

  const handleGenerateAiHistory = async () => {
    try {
      setAiLoading(true);
      setAiError(null);
      const response = await fetch('/api/generate-history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data, lang }),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const payload = (await response.json()) as { history?: string };
      if (typeof payload.history === 'string' && payload.history.trim()) {
        onUpdateAiHistory(payload.history.trim());
      } else {
        throw new Error('Empty history returned');
      }
    } catch (err) {
      console.error('AI patient history generation failed:', err);
      setAiError(t.aiError);
    } finally {
      setAiLoading(false);
    }
  };

  const handleExportPdf = async () => {
    if (!reportRef.current) return;
    try {
      setExporting(true);
      await document.fonts.ready;

      const element = reportRef.current;
      const sections = element.querySelectorAll('.pdf-section');

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidthMm = 210;
      const pageHeightMm = 297;
      const marginMm = 10;
      const usableWidthMm = pageWidthMm - marginMm * 2; // 190mm
      const usableHeightMm = pageHeightMm - marginMm * 2; // 277mm

      let currentYMm = marginMm;

      for (let i = 0; i < sections.length; i++) {
        const sec = sections[i] as HTMLElement;
        const dataUrl = await toPng(sec, {
          pixelRatio: 2,
          backgroundColor: '#ffffff',
          cacheBust: true,
          skipFonts: true,
          filter: (node) =>
            !(node instanceof HTMLElement && node.classList.contains('no-print')),
        });

        const imgProps = pdf.getImageProperties(dataUrl);
        const imgHeightMm = (imgProps.height * usableWidthMm) / imgProps.width;

        if (sec.classList.contains('pdf-page-break') && currentYMm > marginMm) {
          pdf.addPage();
          currentYMm = marginMm;
        } else if (currentYMm + imgHeightMm > pageHeightMm - marginMm && currentYMm > marginMm) {
          pdf.addPage();
          currentYMm = marginMm;
        }

        if (imgHeightMm <= usableHeightMm) {
          pdf.addImage(
            dataUrl,
            'PNG',
            marginMm,
            currentYMm,
            usableWidthMm,
            imgHeightMm,
            undefined,
            'FAST'
          );
          currentYMm += imgHeightMm + 4;
        } else {
          // Slice taller sections cleanly across multiple A4 pages
          const img = new Image();
          img.src = dataUrl;
          await new Promise<void>((resolve) => {
            img.onload = () => resolve();
          });
          const pxPerMm = img.width / usableWidthMm;
          const sliceHeightPx = Math.floor(usableHeightMm * pxPerMm);
          let offsetY = 0;

          while (offsetY < img.height) {
            const chunkPx = Math.min(sliceHeightPx, img.height - offsetY);
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = chunkPx;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.drawImage(img, 0, offsetY, img.width, chunkPx, 0, 0, img.width, chunkPx);
              const sliceUrl = canvas.toDataURL('image/png');
              const sliceMm = chunkPx / pxPerMm;
              if (offsetY > 0) {
                pdf.addPage();
                currentYMm = marginMm;
              }
              pdf.addImage(sliceUrl, 'PNG', marginMm, currentYMm, usableWidthMm, sliceMm, undefined, 'FAST');
              currentYMm += sliceMm + 4;
            }
            offsetY += chunkPx;
          }
        }
      }

      const safeName = (data.patientName || 'patient')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_');
      pdf.save(`PediatricClinic_${safeName}_${data.clinicalDate || 'report'}.pdf`);
    } catch (err) {
      console.error('PDF export failed:', err);
    } finally {
      setExporting(false);
    }
  };

  const activeStudents = data.students.filter((s) => s.trim());

  return (
    <div className="flex flex-col gap-gutter-lg pb-12">
      {/* Action Header Banner */}
      <section className="no-print bg-primary-soft border border-[#0369A1]/30 rounded-lg p-gutter-xl shadow-[0_8px_24px_-4px_rgba(15,23,42,0.06)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-gutter-sm min-w-0">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary text-on-primary shrink-0">
            <span className="material-symbols-outlined material-symbols-filled text-[22px]" aria-hidden="true">
              task_alt
            </span>
          </span>
          <div className="min-w-0">
            <h2 className="font-headline text-headline-md text-on-primary-soft truncate">
              {lang === 'ku' ? 'هەڵسەنگاندنی کلینیکی تەواو بوو' : 'Clinical Assessment Complete'}
            </h2>
            <p className="font-body text-body-sm text-on-surface truncate">
              {data.patientName || 'Unnamed Patient'} • {data.patientAge || '0'}y {data.patientAgeMonths ? `${data.patientAgeMonths}m` : ''} • {data.sex} • {data.bloodGroup}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#0369A1] text-white font-label text-label-sm hover:bg-[#075985] disabled:opacity-60 transition-all duration-150 ease-out active:scale-[0.98]"
          >
            {exporting ? (
              <svg
                className="w-4 h-4 animate-spin shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="2.5"
                />
                <path
                  className="opacity-90"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
                />
              </svg>
            ) : (
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                picture_as_pdf
              </span>
            )}
            <span className={exporting ? 'animate-pulse' : ''}>
              {exporting ? t.generating : t.downloadPdf}
            </span>
          </button>
          <button
            type="button"
            onClick={onCloseSummary}
            className="px-4 py-2.5 rounded-full bg-surface border border-[#E2E8F0] text-on-surface font-label text-label-sm hover:border-[#0369A1] transition-all duration-150 ease-out active:scale-[0.98]"
          >
            {t.backToForm}
          </button>
          <button
            type="button"
            onClick={onStartNewPatient}
            className="px-4 py-2.5 rounded-full bg-surface border border-[#0369A1]/30 text-[#0369A1] font-label text-label-sm hover:bg-[#E0F2FE] transition-all duration-150 ease-out active:scale-[0.98]"
          >
            {t.newPatient}
          </button>
        </div>
      </section>

      {/* AI Patient History Generator Control + Editable Screen Box */}
      <section
        dir={lang === 'ku' ? 'rtl' : 'ltr'}
        className="no-print bg-white border border-[#E2E8F0] rounded-lg p-gutter-lg shadow-[0_8px_24px_-4px_rgba(15,23,42,0.06)] flex flex-col gap-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-headline text-title-sm text-[#0F172A]">
              {t.aiBoxTitle}
            </h3>
            <p className="font-body text-body-sm text-[#475569]">
              {t.aiBoxHint}
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerateAiHistory}
            disabled={aiLoading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#E0F2FE] text-[#0369A1] border border-[#0369A1]/30 font-label text-label-sm font-semibold hover:bg-[#0369A1] hover:text-white disabled:opacity-60 transition-all duration-150 ease-out active:scale-[0.98] shrink-0 whitespace-nowrap"
          >
            {aiLoading && (
              <svg
                className="w-4 h-4 animate-spin shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="2.5"
                />
                <path
                  className="opacity-90"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
                />
              </svg>
            )}
            <span className={aiLoading ? 'animate-pulse' : ''}>
              {aiLoading ? t.generatingAiHistory : t.generateAiHistory}
            </span>
          </button>
        </div>

        {aiError && (
          <div
            role="alert"
            className="px-3 py-2 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs font-medium"
          >
            {aiError}
          </div>
        )}

        {data.aiPatientHistory !== undefined && data.aiPatientHistory.trim().length > 0 && (
          <div className="flex flex-col gap-1.5 pt-1 border-t border-[#E2E8F0]">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-[#0369A1]">
                {t.clinicalHistorySummary}
              </span>
              <button
                type="button"
                onClick={() => onUpdateAiHistory('')}
                className="text-xs text-[#475569] hover:text-red-600 underline transition-colors duration-150"
              >
                {t.aiClear}
              </button>
            </div>
            <textarea
              dir={lang === 'ku' ? 'rtl' : 'ltr'}
              rows={7}
              value={data.aiPatientHistory}
              onChange={(e) => onUpdateAiHistory(e.target.value)}
              aria-label={t.clinicalHistorySummary}
              className="w-full px-3.5 py-2.5 rounded-md bg-[#F8FAFC] border border-[#CBD5E1] font-body text-body-md text-[#0F172A] leading-[1.7] whitespace-pre-wrap break-words focus:bg-white focus:border-[#0369A1] focus:outline-none transition duration-150"
            />
          </div>
        )}
      </section>

      {/* PDF Report Container with skipFonts: true to prevent CORS security errors */}
      <div className="overflow-x-auto bg-[#F4F7FA]/80 p-4 rounded-lg border border-[#E2E8F0]">
        <div
          id="pediatric-pdf-report"
          ref={reportRef}
          dir={lang === 'ku' ? 'rtl' : 'ltr'}
          className={`w-[794px] mx-auto bg-white text-[#0F172A] p-7 shadow-lg flex flex-col gap-6 ${
            lang === 'ku' ? 'rtl font-["Noto_Sans_Arabic",sans-serif]' : 'font-["Source_Sans_3",sans-serif]'
          }`}
          style={{ width: '794px', boxSizing: 'border-box', backgroundColor: '#ffffff' }}
        >
          {/* Top Header Banner */}
          <div className="pdf-section h-auto flex flex-col items-center gap-2 pt-4 pb-5 px-4 border-b-2 border-[#0369A1] bg-white rounded-t-lg text-center">
            <span className="w-full block font-headline text-[12px] tracking-wider uppercase text-[#0369A1] font-bold leading-normal whitespace-nowrap">
              {t.university}
            </span>
            <h1 className="w-full block font-headline text-[19px] font-bold text-[#0F172A] leading-normal whitespace-nowrap">
              {t.title}
            </h1>
            <div className="w-full flex items-center justify-center gap-4 font-mono text-[12px] text-[#475569] pt-1 leading-normal">
              <span>{t.date}: {data.clinicalDate || '—'}</span>
              <span>•</span>
              <span>{t.time}: {data.clinicalTime || '—'}</span>
              <span>•</span>
              <span>{t.patient}: {data.patientName || '—'}</span>
            </div>
          </div>

          {/* Clinical History Summary Card (Top of Page 1, hidden if empty) */}
          {data.aiPatientHistory && data.aiPatientHistory.trim().length > 0 && (
            <div
              dir={lang === 'ku' ? 'rtl' : 'ltr'}
              className="pdf-section h-auto pt-2 pb-4 leading-[1.7] whitespace-normal break-words overflow-visible border-b border-[#E2E8F0]"
            >
              <div className="flex items-center justify-between gap-4 mb-2">
                <h3 className="flex-1 min-w-0 font-headline text-[15px] font-bold text-[#0369A1] uppercase tracking-wide whitespace-nowrap leading-normal">
                  {t.clinicalHistorySummary}
                </h3>
              </div>
              <div
                dir={lang === 'ku' ? 'rtl' : 'ltr'}
                className="bg-[#F8FAFC] p-3.5 rounded-lg border border-[#E2E8F0] text-[13px] text-[#0F172A] whitespace-pre-wrap break-words leading-[1.7] h-auto overflow-visible"
              >
                {data.aiPatientHistory}
              </div>
            </div>
          )}

          {/* 1. Personal History */}
          <div className="pdf-section h-auto pt-2 pb-4 leading-[1.7] whitespace-normal break-words overflow-visible border-b border-[#E2E8F0]">
            <div className="flex items-center justify-between gap-4 mb-2">
              <h3 className="flex-1 min-w-0 font-headline text-[15px] font-bold text-[#0369A1] uppercase tracking-wide whitespace-nowrap leading-normal">
                {t.sec1}
              </h3>
              <button
                type="button"
                onClick={() => onEditStep(1)}
                className="no-print text-xs text-[#64748B] hover:text-[#0369A1] underline whitespace-nowrap shrink-0"
              >
                {t.edit}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-[13px] bg-[#F8FAFC] p-3.5 rounded-lg border border-[#E2E8F0]">
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.studentGroup}</span>
                <span className="font-medium">{activeStudents.join(', ') || '—'}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.patientNameAge}</span>
                <span className="font-medium">{data.patientName || '—'} ({data.patientAge || '0'}y {data.patientAgeMonths ? `${data.patientAgeMonths}m` : ''}, DOB: {data.patientDob || '—'})</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.sexBlood}</span>
                <span className="font-medium">{data.sex} • {data.bloodGroup}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.residence}</span>
                <span className="font-medium">{data.residence || '—'}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.sourceReliability}</span>
                <span className="font-medium">{data.infoSource} ({data.infoReliability})</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.parents}</span>
                <span className="font-medium">
                  Father: {data.fatherName || '—'} ({data.fatherAge || '—'}y, {data.fatherEdu || '—'}) | Mother: {data.motherName || '—'} ({data.motherAge || '—'}y, {data.motherEdu || '—'})
                </span>
              </div>
            </div>
            {data.personalHistoryParagraph && (
              <div className="mt-3 text-[13px] text-[#0F172A] bg-white p-3 rounded-md border border-[#E2E8F0] whitespace-pre-wrap">
                <strong className="text-[#0369A1] block text-xs mb-1">{t.personalParagraph}</strong>
                {data.personalHistoryParagraph}
              </div>
            )}
          </div>

          {/* 2. Chief Complaint (CC), HOPI Story & Medications */}
          <div className="pdf-section h-auto pt-2 pb-4 leading-[1.7] whitespace-normal break-words overflow-visible border-b border-[#E2E8F0]">
            <div className="flex items-center justify-between gap-4 mb-2">
              <h3 className="flex-1 min-w-0 font-headline text-[15px] font-bold text-[#0369A1] uppercase tracking-wide whitespace-nowrap leading-normal">
                {t.sec2}
              </h3>
              <button
                type="button"
                onClick={() => onEditStep(2)}
                className="no-print text-xs text-[#64748B] hover:text-[#0369A1] underline whitespace-nowrap shrink-0"
              >
                {t.edit}
              </button>
            </div>
            <div className="flex flex-col gap-2.5 text-[13px] bg-[#F8FAFC] p-3.5 rounded-lg border border-[#E2E8F0]">
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.cc}</span>
                <span className="font-medium text-[14px] text-[#0369A1]">{data.ccText || '—'}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#E2E8F0]">
                <div>
                  <span className="text-[#64748B] block text-[11px] font-semibold">{t.onsetDuration}</span>
                  <span>{data.hopiOnsetType} ({data.hopiOnsetWhen || '—'}) • {data.hopiDuration || '—'}</span>
                </div>
                <div>
                  <span className="text-[#64748B] block text-[11px] font-semibold">{t.severityCourse}</span>
                  <span>{data.hopiSeverity} • {data.hopiCourse}</span>
                </div>
              </div>
              {data.hopiFindings.length > 0 && (
                <div className="pt-1 border-t border-[#E2E8F0]">
                  <span className="text-[#64748B] block text-[11px] font-semibold">{t.systemFindings}</span>
                  <ul className="list-disc list-inside text-xs mt-0.5">
                    {data.hopiFindings.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}
              {data.hopiNarrative && (
                <div className="pt-1 border-t border-[#E2E8F0]">
                  <span className="text-[#64748B] block text-[11px] font-semibold">{t.hopiNarrative}</span>
                  <p className="text-xs text-[#0F172A] mt-0.5 whitespace-pre-wrap">{data.hopiNarrative}</p>
                </div>
              )}
              <div className="pt-1 border-t border-[#E2E8F0]">
                <span className="text-[#64748B] block text-[11px] font-semibold mb-1">{t.medicationsSheet}</span>
                {data.medications.filter((m) => m.name.trim()).length > 0 ? (
                  <div className="flex flex-col gap-1">
                    {data.medications
                      .filter((m) => m.name.trim())
                      .map((m, idx) => (
                        <div key={m.id} className="text-xs flex justify-between gap-2 bg-white px-2.5 py-1 rounded border border-[#E2E8F0]">
                          <span className="font-semibold flex-1 min-w-0">{idx + 1}. {m.name}</span>
                          <span className="font-mono shrink-0 whitespace-nowrap">{m.dose || '—'} • {m.frequency || '—'} • {m.route === 'Other' ? m.customRoute || 'Other' : m.route}</span>
                        </div>
                      ))}
                  </div>
                ) : (
                  <span className="text-xs text-[#64748B]">{t.noneRecorded}</span>
                )}
              </div>
            </div>
          </div>

          {/* 3. Prenatal, Natal & Post-natal History */}
          <div className="pdf-section h-auto pt-2 pb-4 leading-[1.7] whitespace-normal break-words overflow-visible border-b border-[#E2E8F0]">
            <div className="flex items-center justify-between gap-4 mb-2">
              <h3 className="flex-1 min-w-0 font-headline text-[15px] font-bold text-[#0369A1] uppercase tracking-wide whitespace-nowrap leading-normal">
                {t.sec3}
              </h3>
              <button
                type="button"
                onClick={() => onEditStep(3)}
                className="no-print text-xs text-[#64748B] hover:text-[#0369A1] underline whitespace-nowrap shrink-0"
              >
                {t.edit}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-[13px] bg-[#F8FAFC] p-3.5 rounded-lg border border-[#E2E8F0]">
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.obstetric}</span>
                <span>Gravida: G{data.gravida || '—'} | Para: P{data.para || '—'}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.maternalDiseases}</span>
                <span>{data.maternalDiseases.join(', ') || 'None'}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.deliveryDetails}</span>
                <span>{data.deliveryPlace}, {data.deliveryType} {data.deliveryType === 'C-Section' ? `(${data.csMode}: ${data.csIndication})` : ''}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.gestationalMeasurements}</span>
                <span>{data.gestationalAgeCategory} ({data.gestationalWeeks || '—'} wks) | Wt: {data.birthWeight || '—'} kg, Ht: {data.birthHeight || '—'} cm</span>
              </div>
              <div className="col-span-2">
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.postnatalDischarge}</span>
                <span>Cry: {data.postnatal.immediateCrying} | NICU: {data.postnatal.nicuAdmission} | Jaundice: {data.postnatal.neonatalJaundice} {data.postnatal.neonatalJaundice === 'Yes' ? `(${data.postnatal.bilirubinTsb})` : ''} | Discharge: {data.dischargeTime === 'More' ? data.dischargeMoreText : data.dischargeTime}</span>
              </div>
            </div>
            {data.birthHistorySummary && (
              <div className="mt-3 text-[13px] text-[#0F172A] bg-white p-3 rounded-md border border-[#E2E8F0] whitespace-pre-wrap">
                <strong className="text-[#0369A1] block text-xs mb-1">{t.birthSummary}</strong>
                {data.birthHistorySummary}
              </div>
            )}
          </div>

          {/* 4. Past Medical, Past Surgical & Feeding History */}
          <div className="pdf-section h-auto pt-2 pb-4 leading-[1.7] whitespace-normal break-words overflow-visible border-b border-[#E2E8F0]">
            <div className="flex items-center justify-between gap-4 mb-2">
              <h3 className="flex-1 min-w-0 font-headline text-[15px] font-bold text-[#0369A1] uppercase tracking-wide whitespace-nowrap leading-normal">
                {t.sec4}
              </h3>
              <button
                type="button"
                onClick={() => onEditStep(4)}
                className="no-print text-xs text-[#64748B] hover:text-[#0369A1] underline whitespace-nowrap shrink-0"
              >
                {t.edit}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-[13px] bg-[#F8FAFC] p-3.5 rounded-lg border border-[#E2E8F0]">
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.pmhSimilar}</span>
                <span>{data.pmhSimilarConditions} {data.pmhSimilarNote ? `(${data.pmhSimilarNote})` : ''}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.chronicDiseases}</span>
                <span>{data.chronicDiseases.join(', ') || 'None'}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.feedingType}</span>
                <span>{data.feedingType} feeding {data.feedingType !== 'Bottle' ? `(${data.breastSchedule})` : ''}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.weaningSolids}</span>
                <span>Solids at {data.solidAgeStarted || '—'} ({data.solidFoodType || '—'}) • Weaning: {data.weaningNote || '—'}</span>
              </div>
            </div>
          </div>

          {/* 5. Immunization History */}
          <div className="pdf-section h-auto pt-2 pb-4 leading-[1.7] whitespace-normal break-words overflow-visible border-b border-[#E2E8F0]">
            <div className="flex items-center justify-between gap-4 mb-2">
              <h3 className="flex-1 min-w-0 font-headline text-[15px] font-bold text-[#0369A1] uppercase tracking-wide whitespace-nowrap leading-normal">
                {t.sec5}
              </h3>
              <button
                type="button"
                onClick={() => onEditStep(5)}
                className="no-print text-xs text-[#64748B] hover:text-[#0369A1] underline whitespace-nowrap shrink-0"
              >
                {t.edit}
              </button>
            </div>
            <div className="flex flex-col gap-2 text-[13px] bg-[#F8FAFC] p-3.5 rounded-lg border border-[#E2E8F0]">
              <div className="flex justify-between items-center gap-4">
                <span className="flex-1 min-w-0"><strong>{t.iraqiAdherence}</strong> {data.iraqiScheduleAdherence}</span>
                <span className="font-mono text-xs text-[#0369A1] font-bold shrink-0 whitespace-nowrap">
                  {data.checkedVaccines.length} / {TOTAL_VACCINES} {t.dosesCompleted}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.lastVaccine}</span>
                <span>{data.lastVaccineTime || '—'}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.postVaxComplications}</span>
                <span>{data.postVaccineComplications.join(', ') || 'None'} {data.postVaccineNote ? `— ${data.postVaccineNote}` : ''}</span>
              </div>
            </div>
          </div>

          {/* 6. Developmental History */}
          <div className="pdf-section h-auto pt-2 pb-4 leading-[1.7] whitespace-normal break-words overflow-visible border-b border-[#E2E8F0]">
            <div className="flex items-center justify-between gap-4 mb-2">
              <h3 className="flex-1 min-w-0 font-headline text-[15px] font-bold text-[#0369A1] uppercase tracking-wide whitespace-nowrap leading-normal">
                {t.sec6}
              </h3>
              <button
                type="button"
                onClick={() => onEditStep(6)}
                className="no-print text-xs text-[#64748B] hover:text-[#0369A1] underline whitespace-nowrap shrink-0"
              >
                {t.edit}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-[13px] bg-[#F8FAFC] p-3.5 rounded-lg border border-[#E2E8F0]">
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.socialDomain}</span>
                <span>{data.devDomains.social.status} — {data.devDomains.social.note || '—'}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.speechDomain}</span>
                <span>{data.devDomains.speech.status} — {data.devDomains.speech.note || '—'}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.visionDomain}</span>
                <span>{data.devDomains.vision.status} — {data.devDomains.vision.note || '—'}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.hearingDomain}</span>
                <span>{data.devDomains.hearing.status} — {data.devDomains.hearing.note || '—'}</span>
              </div>
              {data.developmentalNotes && (
                <div className="col-span-2 pt-1 border-t border-[#E2E8F0] whitespace-pre-wrap">
                  <span className="text-[#64748B] block text-[11px] font-semibold">{t.devNotes}</span>
                  <span>{data.developmentalNotes}</span>
                </div>
              )}
            </div>
          </div>

          {/* 7. Family History & Social History */}
          <div className="pdf-section h-auto pt-2 pb-4 leading-[1.7] whitespace-normal break-words overflow-visible border-b border-[#E2E8F0]">
            <div className="flex items-center justify-between gap-4 mb-2">
              <h3 className="flex-1 min-w-0 font-headline text-[15px] font-bold text-[#0369A1] uppercase tracking-wide whitespace-nowrap leading-normal">
                {t.sec7}
              </h3>
              <button
                type="button"
                onClick={() => onEditStep(7)}
                className="no-print text-xs text-[#64748B] hover:text-[#0369A1] underline whitespace-nowrap shrink-0"
              >
                {t.edit}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-[13px] bg-[#F8FAFC] p-3.5 rounded-lg border border-[#E2E8F0]">
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.familyHealthOrder}</span>
                <span>{data.familyHealth || '—'} | Order: {data.babyOrder || '—'}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.consanguinityInherited}</span>
                <span>Consanguinity: {data.consanguinity} | Inherited: {data.inheritedDiseases.join(', ') || 'None'}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.homeEnv}</span>
                <span>{data.residenceType} • Water: {data.waterSource || '—'} • Income: {data.familyIncome} • Ventilation: {data.ventilation}</span>
              </div>
              <div>
                <span className="text-[#64748B] block text-[11px] font-semibold">{t.smokingHabits}</span>
                <span>Smoking in Home: {data.smokingInHome} {data.smokingInHomeNote ? `(${data.smokingInHomeNote})` : ''}</span>
              </div>
            </div>
          </div>

          {/* Student Group Signature Block */}
          <div className="pdf-section h-auto pt-4 pb-4 leading-normal whitespace-normal break-words border-t-2 border-[#0369A1] mt-3 px-2">
            <div className="flex justify-between items-end gap-4">
              <div className="flex-1 min-w-0">
                <h4 className="font-headline text-[13px] font-bold text-[#0369A1] uppercase tracking-wide">
                  {t.signatureBlockTitle}
                </h4>
                <p className="text-xs text-[#64748B] mt-1">
                  {t.signatureBlockSub}
                </p>
                <div className="mt-3 flex flex-col gap-1.5 text-xs">
                  <div><strong>{t.assessmentDate}</strong> {data.clinicalDate || '—'} ({data.clinicalTime || '—'})</div>
                  <div><strong>{t.studentMembers}</strong> {activeStudents.join(' • ') || '—'}</div>
                </div>
              </div>
              <div className="text-right flex flex-col items-end shrink-0">
                <div className="w-44 h-10 border-b border-[#0369A1] mb-1.5"></div>
                <span className="text-xs font-semibold text-[#0369A1]">{t.supervisorSign}</span>
              </div>
            </div>
          </div>

          {/* Centered Developer Footer */}
          <div className="pdf-section h-auto flex flex-col items-center justify-center gap-1.5 py-4 px-6 text-center text-xs text-[#475569] border-t border-[#E2E8F0] mt-3 rounded-b-lg bg-white whitespace-normal break-words leading-normal">
            <p className="w-full">
              {t.footer1}
            </p>
            <p className="w-full font-bold text-[#0369A1]">
              {t.footer2}
            </p>
            <a
              href="https://www.facebook.com/share/153thXjanYV/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full block text-center whitespace-nowrap leading-normal text-[#0369A1] hover:underline font-medium"
            >
              {t.facebookLabel}
            </a>
            <p className="w-full italic">
              {t.footer3}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
