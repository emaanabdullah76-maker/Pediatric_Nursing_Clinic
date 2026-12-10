import React, { useState } from 'react';
import {
  AssessmentData,
  CourseOption,
  Language,
  MedicationEntry,
  OnsetOption,
  RouteOption,
  SeverityOption,
} from '../../types/assessment';
import { CC_QUICK_CHIPS, SYSTEM_SYMPTOM_GROUPS } from '../../data/clinicalConstants';
import { UI_TEXT } from '../../data/i18n';
import {
  ChipButton,
  ClinicalCard,
  ClinicalCardHeader,
  SegmentedToggle,
} from '../ClinicalPrimitives';

interface StepProps {
  data: AssessmentData;
  onChange: (updater: (prev: AssessmentData) => AssessmentData) => void;
  lang: Language;
  validationErrors?: string[];
}

const ROUTES: RouteOption[] = ['IV', 'Oral', 'Nebulizer', 'IM', 'SC', 'Other'];

export function Step2CcHopiMeds({ data, onChange, lang, validationErrors = [] }: StepProps) {
  const t = UI_TEXT[lang];
  const [addingGroupId, setAddingGroupId] = useState<string | null>(null);
  const [extraInputs, setExtraInputs] = useState<Record<string, string>>({});

  const updateField = <K extends keyof AssessmentData>(key: K, val: AssessmentData[K]) => {
    onChange((prev) => ({ ...prev, [key]: val, updatedAt: new Date().toISOString() }));
  };

  const handleAddCustomSymptom = (groupId: string) => {
    const raw = (extraInputs[groupId] || '').trim();
    if (!raw) return;
    onChange((prev) => {
      const existingGroup = prev.customSystemSymptoms?.[groupId] || [];
      const nextGroup = existingGroup.includes(raw) ? existingGroup : [...existingGroup, raw];
      const nextFindings = prev.hopiFindings.includes(raw)
        ? prev.hopiFindings
        : [...prev.hopiFindings, raw];
      return {
        ...prev,
        customSystemSymptoms: {
          ...(prev.customSystemSymptoms || {}),
          [groupId]: nextGroup,
        },
        hopiFindings: nextFindings,
        updatedAt: new Date().toISOString(),
      };
    });
    setExtraInputs((prev) => ({ ...prev, [groupId]: '' }));
    setAddingGroupId(null);
  };

  const toggleCcChip = (term: string) => {
    onChange((prev) => {
      const exists = prev.ccChips.includes(term);
      const nextChips = exists
        ? prev.ccChips.filter((c) => c !== term)
        : [...prev.ccChips, term];

      let nextText = prev.ccText;
      if (!exists && !prev.ccText.toLowerCase().includes(term.toLowerCase())) {
        nextText = prev.ccText.trim()
          ? `${prev.ccText.trim()}, ${term.toLowerCase()}`
          : term;
      }

      return {
        ...prev,
        ccChips: nextChips,
        ccText: nextText,
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const addFinding = (val: string) => {
    onChange((prev) => ({
      ...prev,
      hopiFindings: [...prev.hopiFindings, val],
      updatedAt: new Date().toISOString(),
    }));
  };

  const updateFinding = (idx: number, val: string) => {
    onChange((prev) => {
      const next = [...prev.hopiFindings];
      next[idx] = val;
      return { ...prev, hopiFindings: next, updatedAt: new Date().toISOString() };
    });
  };

  const removeFinding = (idx: number) => {
    onChange((prev) => ({
      ...prev,
      hopiFindings: prev.hopiFindings.filter((_, i) => i !== idx),
      updatedAt: new Date().toISOString(),
    }));
  };

  const addMedication = () => {
    const newMed: MedicationEntry = {
      id: `med-${Date.now()}`,
      name: '',
      dose: '',
      frequency: '',
      route: 'IV',
      customRoute: '',
    };
    updateField('medications', [...data.medications, newMed]);
  };

  const updateMedication = (id: string, patch: Partial<MedicationEntry>) => {
    updateField(
      'medications',
      data.medications.map((m) => (m.id === id ? { ...m, ...patch } : m))
    );
  };

  const removeMedication = (id: string) => {
    if (data.medications.length <= 1) return;
    updateField(
      'medications',
      data.medications.filter((m) => m.id !== id)
    );
  };

  const hasCcError = validationErrors.includes('ccText');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:items-start">
      {/* Card 1: Chief Complaint (CC) & Duration */}
      <ClinicalCard className="lg:col-span-2" ariaLabelledBy="card-cc-heading">
        <ClinicalCardHeader
          id="card-cc-heading"
          icon="clinical_notes"
          title={t.cardCcTitle}
          subtitle={t.cardCcSub}
        />

        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-sm text-on-surface-muted">
            {t.quickTapLabel}
          </span>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Chief complaint quick tap chips">
            {CC_QUICK_CHIPS.map((term) => (
              <ChipButton
                key={term}
                label={term}
                active={data.ccChips.includes(term)}
                onClick={() => toggleCcChip(term)}
              />
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">
            {t.ccTextareaLabel} <span className="text-required">*</span>
          </span>
          <textarea
            rows={3}
            value={data.ccText}
            onChange={(e) => updateField('ccText', e.target.value)}
            placeholder="Describe main complaint and duration in patient's own words..."
            className={`w-full px-3.5 py-2.5 rounded-md bg-surface-input border font-body text-body-md text-on-surface placeholder:text-on-surface-muted/70 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition duration-150 ${
              hasCcError ? 'border-required' : 'border-border'
            }`}
          />
          {hasCcError && (
            <span className="font-body text-body-sm text-required">
              Please enter the chief complaint and duration.
            </span>
          )}
        </label>
      </ClinicalCard>

      {/* Card 2: History of Presenting Illness (HOPI) */}
      <ClinicalCard className="lg:col-span-2" ariaLabelledBy="card-hopi-heading">
        <ClinicalCardHeader
          id="card-hopi-heading"
          icon="history_edu"
          title={t.cardHopiTitle}
          subtitle={t.cardHopiSub}
        />

        <div className="flex flex-col gap-gutter-md">
          {/* Onset & Duration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Onset</span>
              <SegmentedToggle<OnsetOption>
                fullWidthGrid
                ariaLabel="Onset type"
                value={data.hopiOnsetType}
                onChange={(v) => updateField('hopiOnsetType', v)}
                options={[
                  { value: 'Sudden', label: 'Sudden' },
                  { value: 'Gradual', label: 'Gradual' },
                ]}
              />
              <input
                type="text"
                value={data.hopiOnsetWhen}
                onChange={(e) => updateField('hopiOnsetWhen', e.target.value)}
                placeholder="When it started"
                aria-label="When it started"
                className="w-full px-3 py-2 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Duration</span>
              <input
                type="text"
                value={data.hopiDuration}
                onChange={(e) => updateField('hopiDuration', e.target.value)}
                placeholder="e.g., 2 weeks"
                className="w-full px-3 py-2.5 rounded-md bg-surface-input border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>
          </div>

          {/* Severity & Course */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Severity</span>
              <div className="grid grid-cols-3 gap-1" role="radiogroup" aria-label="Symptom severity">
                {(
                  [
                    { val: 'Mild', label: 'Mild' },
                    { val: 'Moderate', label: 'Mod.' },
                    { val: 'Severe', label: 'Severe' },
                  ] as { val: SeverityOption; label: string }[]
                ).map((item) => (
                  <button
                    key={item.val}
                    type="button"
                    aria-pressed={data.hopiSeverity === item.val}
                    onClick={() => updateField('hopiSeverity', item.val)}
                    className={`py-1.5 px-1 rounded-full border font-label text-label-sm transition-all duration-150 ease-out active:scale-[0.98] ${
                      data.hopiSeverity === item.val
                        ? 'bg-primary-soft border-primary text-on-primary-soft'
                        : 'bg-surface-input border-border text-on-surface hover:border-primary/50'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Course</span>
              <SegmentedToggle<CourseOption>
                fullWidthGrid
                ariaLabel="Symptom course"
                value={data.hopiCourse}
                onChange={(v) => updateField('hopiCourse', v)}
                options={[
                  { value: 'Intermittent', label: 'Intermit.' },
                  { value: 'Continuous', label: 'Contin.' },
                ]}
              />
            </div>
          </div>

          {/* Aggravating & Relieving */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface">
                Aggravating Factors
              </span>
              <input
                type="text"
                value={data.hopiAggravating}
                onChange={(e) => updateField('hopiAggravating', e.target.value)}
                placeholder="What worsens it?"
                className="w-full px-3 py-2 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface">
                Relieving Factors
              </span>
              <input
                type="text"
                value={data.hopiRelieving}
                onChange={(e) => updateField('hopiRelieving', e.target.value)}
                placeholder="What eases it?"
                className="w-full px-3 py-2 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>
          </div>
        </div>

        {/* Associated System Symptoms (7 Collapsible Pill Groups) */}
        <div className="flex flex-col gap-gutter-sm pt-1 border-t border-border">
          <div className="flex items-center justify-between pt-2">
            <span className="font-label text-label-md text-on-surface">
              Associated System Symptoms
            </span>
            <span className="font-body text-label-sm text-primary">Tap to add bullet</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 items-start">
            {SYSTEM_SYMPTOM_GROUPS.map((grp) => {
              const customList = data.customSystemSymptoms?.[grp.id] || [];
              const allSymptoms = [...grp.symptoms, ...customList];
              const isAdding = addingGroupId === grp.id;

              return (
                <details
                  key={grp.id}
                  open={grp.defaultOpen}
                  className="rounded-md bg-surface-input border border-border px-3 py-2 group"
                >
                  <summary className="flex items-center justify-between cursor-pointer font-label text-label-md text-on-surface">
                    <span>{lang === 'ku' ? grp.titleKu : grp.title}</span>
                    <span
                      className="material-symbols-outlined text-[18px] text-on-surface-muted transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    >
                      expand_more
                    </span>
                  </summary>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {allSymptoms.map((sym) => {
                      const isSelected = data.hopiFindings.includes(sym);
                      return (
                        <button
                          key={sym}
                          type="button"
                          onClick={() => {
                            onChange((prev) => {
                              const exists = prev.hopiFindings.includes(sym);
                              const next = exists
                                ? prev.hopiFindings.filter((f) => f !== sym)
                                : [...prev.hopiFindings, sym];
                              return { ...prev, hopiFindings: next, updatedAt: new Date().toISOString() };
                            });
                          }}
                          className={`px-3 py-1.5 rounded-full border font-label text-label-sm transition-all duration-150 ease-out active:scale-[0.98] inline-flex items-center gap-1.5 ${
                            isSelected
                              ? 'bg-primary-soft border-primary text-on-primary-soft font-semibold'
                              : 'bg-surface border-border text-on-surface hover:border-primary/50'
                          }`}
                        >
                          {isSelected && (
                            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                              check
                            </span>
                          )}
                          <span>{sym}</span>
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => setAddingGroupId(isAdding ? null : grp.id)}
                      className="px-3 py-1.5 rounded-full border border-dashed border-primary/60 bg-primary-soft/50 text-primary font-label text-label-sm hover:bg-primary-soft transition-all duration-150 ease-out active:scale-[0.98] inline-flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                        add
                      </span>
                      <span>{lang === 'ku' ? 'زیادکردن' : 'Add extra'}</span>
                    </button>
                  </div>

                  {isAdding && (
                    <div className="flex items-center gap-2 pt-2.5 mt-2 border-t border-border/60">
                      <input
                        type="text"
                        value={extraInputs[grp.id] || ''}
                        onChange={(e) =>
                          setExtraInputs((prev) => ({ ...prev, [grp.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddCustomSymptom(grp.id);
                          }
                        }}
                        placeholder={
                          lang === 'ku'
                            ? `نیشانەی زیادە بۆ ${grp.titleKu}...`
                            : `Extra ${grp.title} symptom...`
                        }
                        autoFocus
                        className="flex-1 min-w-0 px-3 py-1.5 rounded-md bg-surface border border-border font-body text-body-sm text-on-surface placeholder:text-[#64748B]/55 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddCustomSymptom(grp.id)}
                        className="min-h-[34px] px-3 rounded-lg bg-primary text-on-primary font-label text-label-sm hover:bg-[#075985] shrink-0 transition-all duration-150 ease-out active:scale-[0.98]"
                      >
                        {lang === 'ku' ? 'زیادبکە' : 'Add'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAddingGroupId(null)}
                        aria-label="Cancel adding extra symptom"
                        className="p-1 text-on-surface-muted hover:text-required shrink-0"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          close
                        </span>
                      </button>
                    </div>
                  )}
                </details>
              );
            })}
          </div>
        </div>

        {/* Hospital Course, Story & Outcome */}
        <div className="flex flex-col gap-gutter-md pt-2 border-t border-border">
          <h3 className="font-headline text-title-sm text-on-surface">
            Hospital Course, Story &amp; Outcome
          </h3>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Investigations &amp; Outcome
            </span>
            <textarea
              rows={2}
              value={data.hopiInvestigations}
              onChange={(e) => updateField('hopiInvestigations', e.target.value)}
              placeholder="Enter labs, imaging, vital response, and hospital course outcome..."
              className="w-full px-3.5 py-2.5 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface placeholder:text-on-surface-muted/70 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>

          {/* Bulleted Findings List */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface">
              Bulleted Findings List
            </span>
            <div className="flex flex-col gap-gutter-xs">
              {data.hopiFindings.map((finding, idx) => (
                <div key={idx} className="flex items-center gap-gutter-xs">
                  <span className="text-primary font-bold" aria-hidden="true">
                    •
                  </span>
                  <input
                    type="text"
                    value={finding}
                    onChange={(e) => updateFinding(idx, e.target.value)}
                    placeholder="System finding..."
                    className="flex-1 min-w-0 px-3 py-1.5 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Remove finding"
                    onClick={() => removeFinding(idx)}
                    className="text-on-surface-muted hover:text-required p-1"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => addFinding('')}
              className="self-start inline-flex items-center gap-1 py-1 text-primary hover:opacity-80 font-label text-label-md transition-all duration-150 ease-out active:scale-[0.98]"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span>Add Bullet</span>
            </button>
          </div>

          {/* HOPI Story / Clinical Narrative */}
          <div className="p-gutter-md rounded-md bg-primary-soft border border-primary flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-primary-soft">
              HOPI Story / Clinical Narrative
            </span>
            <textarea
              rows={6}
              value={data.hopiNarrative}
              onChange={(e) => updateField('hopiNarrative', e.target.value)}
              placeholder="Write the full History of Presenting Illness story in your own words..."
              aria-label="HOPI Story / Clinical Narrative"
              className="w-full px-3 py-2 rounded-md bg-surface border border-primary/25 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted/70 leading-relaxed focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>
      </ClinicalCard>

      {/* Card 3: Medications */}
      <ClinicalCard className="lg:col-span-2" ariaLabelledBy="card-meds-heading">
        <ClinicalCardHeader
          id="card-meds-heading"
          icon="medication"
          title={t.cardMedsTitle}
          subtitle={t.cardMedsSub}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.medications.map((med, idx) => (
            <div
              key={med.id}
              className="p-gutter-md rounded-md bg-surface-input border border-border flex flex-col gap-gutter-sm"
            >
              <div className="flex items-center justify-between gap-gutter-xs">
                <span className="font-label text-label-sm text-primary">
                  Medication #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeMedication(med.id)}
                  disabled={data.medications.length <= 1}
                  aria-label={`Remove medication ${idx + 1}`}
                  className="text-on-surface-muted hover:text-required disabled:opacity-40 p-0.5"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>

              <input
                type="text"
                value={med.name}
                onChange={(e) => updateMedication(med.id, { name: e.target.value })}
                placeholder="Medication Name"
                aria-label="Medication Name"
                className="w-full px-3 py-2 rounded-md bg-surface border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />

              <div className="grid grid-cols-2 gap-gutter-sm">
                <input
                  type="text"
                  value={med.dose}
                  onChange={(e) => updateMedication(med.id, { dose: e.target.value })}
                  placeholder="Dose"
                  aria-label="Dose"
                  className="min-w-0 px-3 py-2 rounded-md bg-surface border border-border font-mono text-mono-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
                <input
                  type="text"
                  value={med.frequency}
                  onChange={(e) => updateMedication(med.id, { frequency: e.target.value })}
                  placeholder="Frequency"
                  aria-label="Frequency"
                  className="min-w-0 px-3 py-2 rounded-md bg-surface border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-on-surface-muted">Route</span>
                <div className="flex flex-wrap gap-1.5">
                  {ROUTES.map((route) => (
                    <ChipButton
                      key={route}
                      label={route}
                      compact
                      surface="white"
                      active={med.route === route}
                      onClick={() => updateMedication(med.id, { route })}
                    />
                  ))}
                </div>
                {med.route === 'Other' && (
                  <input
                    type="text"
                    value={med.customRoute}
                    onChange={(e) =>
                      updateMedication(med.id, { customRoute: e.target.value })
                    }
                    placeholder="Specify custom route..."
                    className="mt-1 w-full px-3 py-1.5 rounded-md bg-surface border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addMedication}
          className="self-start inline-flex items-center gap-1 py-1 text-primary hover:opacity-80 font-label text-label-md transition-all duration-150 ease-out active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span>{t.addMed}</span>
        </button>
      </ClinicalCard>
    </div>
  );
}
