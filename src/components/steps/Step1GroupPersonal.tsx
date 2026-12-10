import React from 'react';
import {
  AssessmentData,
  BloodGroupOption,
  InfoSourceOption,
  Language,
  ReliabilityOption,
  SexOption,
} from '../../types/assessment';
import { UI_TEXT } from '../../data/i18n';
import {
  ChipButton,
  ClinicalCard,
  ClinicalCardHeader,
  ExtraNotesEditor,
  SegmentedToggle,
} from '../ClinicalPrimitives';

interface StepProps {
  data: AssessmentData;
  onChange: (updater: (prev: AssessmentData) => AssessmentData) => void;
  lang: Language;
  validationErrors?: string[];
}

const BLOOD_GROUPS: BloodGroupOption[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const INFO_SOURCES: InfoSourceOption[] = ['Mother', 'Sister', 'Grandmother', 'Other'];

export function Step1GroupPersonal({ data, onChange, lang, validationErrors = [] }: StepProps) {
  const t = UI_TEXT[lang];

  const updateField = <K extends keyof AssessmentData>(key: K, val: AssessmentData[K]) => {
    onChange((prev) => ({ ...prev, [key]: val, updatedAt: new Date().toISOString() }));
  };

  const updateStudent = (idx: number, val: string) => {
    onChange((prev) => {
      const next = [...prev.students];
      next[idx] = val;
      return { ...prev, students: next, updatedAt: new Date().toISOString() };
    });
  };

  const addStudent = () => {
    onChange((prev) => ({
      ...prev,
      students: [...prev.students, ''],
      updatedAt: new Date().toISOString(),
    }));
  };

  const removeStudent = (idx: number) => {
    if (data.students.length <= 1) return;
    onChange((prev) => ({
      ...prev,
      students: prev.students.filter((_, i) => i !== idx),
      updatedAt: new Date().toISOString(),
    }));
  };

  const hasError = (field: string) => validationErrors.includes(field);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:items-start">
      {/* Card 1: Clinical Group Info */}
      <ClinicalCard ariaLabelledBy="card-group-heading">
        <ClinicalCardHeader
          id="card-group-heading"
          icon="groups"
          title={t.cardGroupTitle}
          rightSlot={
            <span className="font-label text-label-sm text-on-surface-muted">
              <span className="text-required">*</span> {t.required}
            </span>
          }
        />

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-gutter-md md:gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              {t.dateLabel} <span className="text-required">*</span>
            </span>
            <input
              type="date"
              value={data.clinicalDate}
              onChange={(e) => updateField('clinicalDate', e.target.value)}
              className="w-full px-3 py-2.5 rounded-md bg-surface-input border border-border font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition duration-150"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              {t.timeLabel} <span className="text-required">*</span>
            </span>
            <input
              type="time"
              value={data.clinicalTime}
              onChange={(e) => updateField('clinicalTime', e.target.value)}
              className="w-full px-3 py-2.5 rounded-md bg-surface-input border border-border font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition duration-150"
            />
          </label>
        </div>

        {/* Student Group Names */}
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface">
              {t.studentGroupLabel} <span className="text-required">*</span>
            </span>
            <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
              {data.students.length} {data.students.length === 1 ? 'student' : 'students'}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {data.students.map((student, idx) => (
              <div key={idx} className="flex items-center gap-gutter-sm">
                <input
                  type="text"
                  value={student}
                  onChange={(e) => updateStudent(idx, e.target.value)}
                  placeholder={`Student ${idx + 1} full name`}
                  aria-label={`Student ${idx + 1} name`}
                  className="flex-1 min-w-0 px-3.5 py-2.5 rounded-md bg-surface-input border border-border font-body text-body-md text-on-surface placeholder:text-on-surface-muted/70 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition duration-150"
                />
                <button
                  type="button"
                  onClick={() => removeStudent(idx)}
                  disabled={data.students.length <= 1}
                  aria-label={`Remove student ${idx + 1}`}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-input border border-border text-on-surface-muted hover:text-required hover:border-required/40 disabled:opacity-40 shrink-0 transition duration-150"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addStudent}
            className="self-start inline-flex items-center gap-1 py-1 text-primary hover:opacity-80 font-label text-label-md transition-all duration-150 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span>{t.addStudent}</span>
          </button>
        </div>
      </ClinicalCard>

      {/* Card 2: Personal History (8 Items) */}
      <ClinicalCard ariaLabelledBy="card-personal-heading">
        <ClinicalCardHeader
          id="card-personal-heading"
          icon="pediatrics"
          title={t.cardPersonalTitle}
          subtitle={t.cardPersonalSub}
        />

        {/* 1. Patient Name */}
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">
            {t.item1Label} <span className="text-required">*</span>
          </span>
          <input
            type="text"
            value={data.patientName}
            onChange={(e) => updateField('patientName', e.target.value)}
            placeholder="Enter patient's full name"
            className={`w-full px-3.5 py-2.5 rounded-md bg-surface-input border font-body text-body-md text-on-surface placeholder:text-on-surface-muted/70 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition duration-150 ${
              hasError('patientName') ? 'border-required' : 'border-border'
            }`}
          />
          {hasError('patientName') && (
            <span className="font-body text-body-sm text-required">
              Please enter the patient's full name.
            </span>
          )}
        </label>

        {/* 2. Age / DOB & 3. Sex */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              {t.item2Label} <span className="text-required">*</span>
            </span>
            <div className="flex flex-col gap-gutter-sm">
              <div className="grid grid-cols-2 gap-2">
                <div className="relative flex items-center">
                  <input
                    type="number"
                    min={0}
                    max={18}
                    value={data.patientAge}
                    onChange={(e) => updateField('patientAge', e.target.value)}
                    placeholder="Years"
                    aria-label="Patient age in years"
                    className={`w-full pr-11 pl-3 py-2 rounded-md bg-surface-input border font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:outline-none transition duration-150 ${
                      hasError('patientAge') ? 'border-required' : 'border-border'
                    }`}
                  />
                  <span className="font-body text-body-sm text-on-surface-muted absolute right-3 pointer-events-none">
                    yrs
                  </span>
                </div>
                <div className="relative flex items-center">
                  <input
                    type="number"
                    min={0}
                    max={11}
                    value={data.patientAgeMonths}
                    onChange={(e) => updateField('patientAgeMonths', e.target.value)}
                    placeholder="Months"
                    aria-label="Patient age in months"
                    className="w-full pr-16 pl-3 py-2 rounded-md bg-surface-input border border-border font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:outline-none transition duration-150"
                  />
                  <span className="font-body text-body-sm text-on-surface-muted absolute right-3 pointer-events-none">
                    months
                  </span>
                </div>
              </div>
              <input
                type="date"
                value={data.patientDob}
                onChange={(e) => updateField('patientDob', e.target.value)}
                aria-label="Date of birth"
                className="w-full px-2.5 py-2 rounded-md bg-surface-input border border-border font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:outline-none transition duration-150"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              {t.item3Label} <span className="text-required">*</span>
            </span>
            <SegmentedToggle<SexOption>
              fullWidthGrid
              size="md"
              ariaLabel="Patient sex"
              value={data.sex}
              onChange={(val) => updateField('sex', val)}
              options={[
                { value: 'Male', label: 'Male' },
                { value: 'Female', label: 'Female' },
              ]}
            />
          </div>
        </div>

        {/* 4. Blood Group */}
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">{t.item4Label}</span>
          <div className="grid grid-cols-4 gap-gutter-sm" role="radiogroup" aria-label="Blood group">
            {BLOOD_GROUPS.map((bg) => (
              <ChipButton
                key={bg}
                label={bg}
                mono
                active={data.bloodGroup === bg}
                onClick={() => updateField('bloodGroup', bg)}
              />
            ))}
          </div>
        </div>

        {/* 5. Home & Residence */}
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">
            {t.item5Label} <span className="text-required">*</span>
          </span>
          <div className="relative flex items-center">
            <span
              className="material-symbols-outlined text-[18px] text-on-surface-muted absolute left-3 pointer-events-none"
              aria-hidden="true"
            >
              location_on
            </span>
            <input
              type="text"
              value={data.residence}
              onChange={(e) => updateField('residence', e.target.value)}
              placeholder="City, neighborhood, or district"
              className={`w-full pl-9 pr-3.5 py-2.5 rounded-md bg-surface-input border font-body text-body-md text-on-surface placeholder:text-on-surface-muted/70 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition duration-150 ${
                hasError('residence') ? 'border-required' : 'border-border'
              }`}
            />
          </div>
        </label>

        {/* 6. Source of Information + Reliability */}
        <div className="flex flex-col gap-gutter-sm">
          <span className="font-label text-label-md text-on-surface">
            {t.item6Label} <span className="text-required">*</span>
          </span>
          <div className="flex flex-wrap gap-gutter-sm" role="radiogroup" aria-label="Source of information">
            {INFO_SOURCES.map((src) => (
              <button
                key={src}
                type="button"
                aria-pressed={data.infoSource === src}
                onClick={() => updateField('infoSource', src)}
                className={`px-3.5 py-1.5 rounded-full border font-label text-label-md transition-all duration-150 ease-out active:scale-[0.98] ${
                  data.infoSource === src
                    ? 'bg-primary-soft border-primary text-on-primary-soft'
                    : 'bg-surface-input border-border text-on-surface hover:border-primary/50'
                }`}
              >
                {src}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-gutter-sm pt-1">
            <span className="font-body text-body-sm text-on-surface-muted">
              {t.reliabilityLabel}
            </span>
            <SegmentedToggle<ReliabilityOption>
              ariaLabel="Source reliability"
              value={data.infoReliability}
              onChange={(val) => updateField('infoReliability', val)}
              options={[
                { value: 'Reliable', label: 'Reliable' },
                { value: 'Unreliable', label: 'Unreliable' },
              ]}
            />
          </div>
        </div>

        {/* 7. Admission Date & Time */}
        <div className="grid grid-cols-2 gap-gutter-md md:gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">{t.item7DateLabel}</span>
            <input
              type="date"
              value={data.admissionDate}
              onChange={(e) => updateField('admissionDate', e.target.value)}
              className="w-full px-3 py-2.5 rounded-md bg-surface-input border border-border font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition duration-150"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">{t.item7TimeLabel}</span>
            <input
              type="time"
              value={data.admissionTime}
              onChange={(e) => updateField('admissionTime', e.target.value)}
              className="w-full px-3 py-2.5 rounded-md bg-surface-input border border-border font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition duration-150"
            />
          </label>
        </div>

        {/* 8. Parents' Information */}
        <div className="flex flex-col gap-gutter-md">
          <span className="font-label text-label-md text-on-surface">{t.item8Label}</span>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-gutter-md rounded-md bg-surface-input/70 border border-border flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm text-primary">{t.fatherLabel}</span>
              <div className="grid grid-cols-3 gap-gutter-sm">
                <input
                  type="text"
                  value={data.fatherName}
                  onChange={(e) => updateField('fatherName', e.target.value)}
                  placeholder="Name"
                  aria-label="Father name"
                  className="col-span-1 min-w-0 px-2.5 py-2 rounded-md bg-surface border border-border font-body text-body-sm text-on-surface placeholder:text-on-surface-muted/70 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
                <input
                  type="number"
                  value={data.fatherAge}
                  onChange={(e) => updateField('fatherAge', e.target.value)}
                  placeholder="Age"
                  aria-label="Father age"
                  className="col-span-1 min-w-0 px-2.5 py-2 rounded-md bg-surface border border-border font-mono text-mono-sm text-on-surface tabular-nums placeholder:text-on-surface-muted/70 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
                <input
                  type="text"
                  value={data.fatherEdu}
                  onChange={(e) => updateField('fatherEdu', e.target.value)}
                  placeholder="Education"
                  aria-label="Father education level"
                  className="col-span-1 min-w-0 px-2.5 py-2 rounded-md bg-surface border border-border font-body text-body-sm text-on-surface placeholder:text-on-surface-muted/70 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="p-gutter-md rounded-md bg-surface-input/70 border border-border flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm text-primary">{t.motherLabel}</span>
              <div className="grid grid-cols-3 gap-gutter-sm">
                <input
                  type="text"
                  value={data.motherName}
                  onChange={(e) => updateField('motherName', e.target.value)}
                  placeholder="Name"
                  aria-label="Mother name"
                  className="col-span-1 min-w-0 px-2.5 py-2 rounded-md bg-surface border border-border font-body text-body-sm text-on-surface placeholder:text-on-surface-muted/70 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
                <input
                  type="number"
                  value={data.motherAge}
                  onChange={(e) => updateField('motherAge', e.target.value)}
                  placeholder="Age"
                  aria-label="Mother age"
                  className="col-span-1 min-w-0 px-2.5 py-2 rounded-md bg-surface border border-border font-mono text-mono-sm text-on-surface tabular-nums placeholder:text-on-surface-muted/70 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
                <input
                  type="text"
                  value={data.motherEdu}
                  onChange={(e) => updateField('motherEdu', e.target.value)}
                  placeholder="Education"
                  aria-label="Mother education level"
                  className="col-span-1 min-w-0 px-2.5 py-2 rounded-md bg-surface border border-border font-body text-body-sm text-on-surface placeholder:text-on-surface-muted/70 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </ClinicalCard>

      {/* Card 3: Personal History Paragraph */}
      <ClinicalCard highlighted className="lg:col-span-2" ariaLabelledBy="card-summary-heading">
        <ClinicalCardHeader
          highlighted
          id="card-summary-heading"
          icon="edit_note"
          title={t.personalParagraphTitle}
          subtitle={t.personalParagraphSub}
        />

        <textarea
          rows={5}
          value={data.personalHistoryParagraph}
          onChange={(e) => updateField('personalHistoryParagraph', e.target.value)}
          placeholder="Write the personal history summary in one paragraph..."
          aria-label="Personal history paragraph"
          className="w-full px-3.5 py-2.5 rounded-md bg-surface border border-primary/25 font-body text-body-md text-on-surface placeholder:text-on-surface-muted/70 leading-relaxed focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition duration-150"
        />

        <ExtraNotesEditor
          notes={data.personalExtraNotes}
          onChange={(notes) => updateField('personalExtraNotes', notes)}
          addButtonLabel={t.addExtraNote}
          placeholder="Add extra clinical note..."
          highlightedCard
          icon="add_circle"
        />
      </ClinicalCard>
    </div>
  );
}
