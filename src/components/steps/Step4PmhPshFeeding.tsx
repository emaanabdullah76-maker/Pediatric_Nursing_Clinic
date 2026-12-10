import React from 'react';
import {
  AssessmentData,
  BreastScheduleOption,
  FeedingTypeOption,
  Language,
  OperationEntry,
  YesNo,
} from '../../types/assessment';
import {
  CHRONIC_DISEASES,
  FORMULA_TYPES,
  PREP_METHODS,
} from '../../data/clinicalConstants';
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
}

export function Step4PmhPshFeeding({ data, onChange, lang }: StepProps) {
  const t = UI_TEXT[lang];

  const updateField = <K extends keyof AssessmentData>(key: K, val: AssessmentData[K]) => {
    onChange((prev) => ({ ...prev, [key]: val, updatedAt: new Date().toISOString() }));
  };

  const toggleMulti = (
    key: 'chronicDiseases' | 'bottlePrep',
    item: string,
    exclusiveNone = false
  ) => {
    onChange((prev) => {
      const current = prev[key];
      if (exclusiveNone && item === 'None') {
        return {
          ...prev,
          [key]: current.includes('None') ? [] : ['None'],
          updatedAt: new Date().toISOString(),
        };
      }
      const cleaned = exclusiveNone ? current.filter((x) => x !== 'None') : current;
      const exists = cleaned.includes(item);
      return {
        ...prev,
        [key]: exists ? cleaned.filter((x) => x !== item) : [...cleaned, item],
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const addOperation = () => {
    const entry: OperationEntry = {
      id: `op-${Date.now()}`,
      procedure: '',
      indication: '',
      outcome: '',
    };
    updateField('operations', [...data.operations, entry]);
  };

  const updateOperation = (id: string, patch: Partial<OperationEntry>) => {
    updateField(
      'operations',
      data.operations.map((op) => (op.id === id ? { ...op, ...patch } : op))
    );
  };

  const removeOperation = (id: string) => {
    if (data.operations.length <= 1) return;
    updateField(
      'operations',
      data.operations.filter((op) => op.id !== id)
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:items-start">
      {/* Card 1: Past Medical & Surgical History */}
      <ClinicalCard ariaLabelledBy="card-pmh-heading">
        <ClinicalCardHeader
          id="card-pmh-heading"
          icon="medical_information"
          title={t.cardPmhTitle}
          subtitle={t.cardPmhSub}
        />

        {/* PMH Section */}
        <div className="flex flex-col gap-gutter-md">
          <span className="font-label text-label-sm text-primary uppercase tracking-wider">
            Past Medical History (PMH)
          </span>

          {/* Previous Similar Conditions */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface">
                Previous Similar Conditions
              </span>
              <SegmentedToggle<YesNo>
                ariaLabel="Previous similar conditions"
                value={data.pmhSimilarConditions}
                onChange={(v) => updateField('pmhSimilarConditions', v)}
                options={[
                  { value: 'Yes', label: 'Yes' },
                  { value: 'No', label: 'No' },
                ]}
              />
            </div>
            <input
              type="text"
              value={data.pmhSimilarNote}
              onChange={(e) => updateField('pmhSimilarNote', e.target.value)}
              placeholder="Add note..."
              aria-label="Previous similar conditions note"
              className="w-full px-3.5 py-2 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          {/* Previous Hospital Admissions */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface">
                Previous Hospital Admissions
              </span>
              <SegmentedToggle<YesNo>
                ariaLabel="Previous hospital admissions"
                value={data.pmhPrevAdmissions}
                onChange={(v) => updateField('pmhPrevAdmissions', v)}
                options={[
                  { value: 'Yes', label: 'Yes' },
                  { value: 'No', label: 'No' },
                ]}
              />
            </div>
            <input
              type="text"
              value={data.pmhPrevAdmissionsNote}
              onChange={(e) => updateField('pmhPrevAdmissionsNote', e.target.value)}
              placeholder="Date, reason, and hospital if applicable..."
              aria-label="Previous hospital admissions note"
              className="w-full px-3.5 py-2 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          {/* Chronic Diseases */}
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Chronic Diseases</span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Chronic diseases">
              {CHRONIC_DISEASES.map((disease) => (
                <ChipButton
                  key={disease}
                  label={disease}
                  active={data.chronicDiseases.includes(disease)}
                  onClick={() => toggleMulti('chronicDiseases', disease, true)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* PSH Section */}
        <div className="flex flex-col gap-gutter-md pt-3 border-t border-border">
          <span className="font-label text-label-sm text-primary uppercase tracking-wider">
            Past Surgical History (PSH)
          </span>

          {/* Previous Operations */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface">
              Previous Operations
            </span>
            <div className="flex flex-col gap-gutter-sm">
              {data.operations.map((op, idx) => (
                <div
                  key={op.id}
                  className="p-gutter-md rounded-md bg-surface-input border border-border flex flex-col gap-gutter-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-on-surface-muted">
                      Operation #{idx + 1}
                    </span>
                    {data.operations.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeOperation(op.id)}
                        aria-label={`Remove operation ${idx + 1}`}
                        className="text-on-surface-muted hover:text-required p-0.5"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          close
                        </span>
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-gutter-xs">
                    <input
                      type="text"
                      value={op.procedure}
                      onChange={(e) =>
                        updateOperation(op.id, { procedure: e.target.value })
                      }
                      placeholder="Procedure"
                      aria-label="Procedure"
                      className="min-w-0 px-2.5 py-2 rounded-md bg-surface border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                    />
                    <input
                      type="text"
                      value={op.indication}
                      onChange={(e) =>
                        updateOperation(op.id, { indication: e.target.value })
                      }
                      placeholder="Indication"
                      aria-label="Indication"
                      className="min-w-0 px-2.5 py-2 rounded-md bg-surface border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                    />
                    <input
                      type="text"
                      value={op.outcome}
                      onChange={(e) => updateOperation(op.id, { outcome: e.target.value })}
                      placeholder="Outcome"
                      aria-label="Outcome"
                      className="min-w-0 px-2.5 py-2 rounded-md bg-surface border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={addOperation}
              className="self-start inline-flex items-center gap-1 py-0.5 text-primary hover:opacity-80 font-label text-label-md transition-all duration-150 ease-out active:scale-[0.98]"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span>{t.addBullet}</span>
            </button>
          </div>

          {/* Circumcision / Ear piercing */}
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Circumcision (male) / Ear piercing (female)
            </span>
            <div className="grid grid-cols-2 gap-gutter-sm md:gap-4">
              <input
                type="text"
                value={data.circumcisionAge}
                onChange={(e) => updateField('circumcisionAge', e.target.value)}
                placeholder="Age performed"
                aria-label="Age performed"
                className="min-w-0 px-3 py-2 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
              <input
                type="text"
                value={data.circumcisionComplications}
                onChange={(e) => updateField('circumcisionComplications', e.target.value)}
                placeholder="Complications"
                aria-label="Complications"
                className="min-w-0 px-3 py-2 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Hospitalization due to surgery */}
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface">
              Hospitalization due to surgery
            </span>
            <SegmentedToggle<YesNo>
              ariaLabel="Hospitalization due to surgery"
              value={data.hospitalizationDueSurgery}
              onChange={(v) => updateField('hospitalizationDueSurgery', v)}
              options={[
                { value: 'Yes', label: 'Yes' },
                { value: 'No', label: 'No' },
              ]}
            />
          </div>
        </div>
      </ClinicalCard>

      {/* Card 2: Feeding History */}
      <ClinicalCard ariaLabelledBy="card-feeding-heading">
        <ClinicalCardHeader
          id="card-feeding-heading"
          icon="restaurant"
          title={t.cardFeedingTitle}
          subtitle={t.cardFeedingSub}
        />

        {/* Feeding Type Selector */}
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">Feeding Type</span>
          <div className="grid grid-cols-3 gap-gutter-xs" role="radiogroup" aria-label="Feeding type">
            {(
              [
                { value: 'Breast', label: 'Breast feeding' },
                { value: 'Bottle', label: 'Bottle feeding' },
                { value: 'Mixed', label: 'Mixed feeding' },
              ] as { value: FeedingTypeOption; label: string }[]
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={data.feedingType === opt.value}
                onClick={() => updateField('feedingType', opt.value)}
                className={`py-2 px-1.5 rounded-full border font-label text-label-sm transition-all duration-150 ease-out active:scale-[0.98] ${
                  data.feedingType === opt.value
                    ? 'bg-primary-soft border-primary text-on-primary-soft'
                    : 'bg-surface-input border-border text-on-surface hover:border-primary/50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Breast Feeding Details */}
        {data.feedingType !== 'Bottle' && (
          <div className="p-gutter-md rounded-md bg-primary-soft/50 border border-primary/25 flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-on-primary-soft">
              Breast Feeding Details
            </span>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-sm text-on-surface">Schedule</span>
              <SegmentedToggle<BreastScheduleOption>
                surface="white"
                ariaLabel="Breast feeding schedule"
                value={data.breastSchedule}
                onChange={(v) => updateField('breastSchedule', v)}
                options={[
                  { value: 'Regular (q3h)', label: 'Regular (q3h)' },
                  { value: 'On demand', label: 'On demand' },
                ]}
              />
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-sm text-on-surface">Both breasts</span>
              <SegmentedToggle<YesNo>
                surface="white"
                ariaLabel="Both breasts"
                value={data.breastBothBreasts}
                onChange={(v) => updateField('breastBothBreasts', v)}
                options={[
                  { value: 'Yes', label: 'Yes' },
                  { value: 'No', label: 'No' },
                ]}
              />
            </div>
            <input
              type="text"
              value={data.breastProblemsNote}
              onChange={(e) => updateField('breastProblemsNote', e.target.value)}
              placeholder="Nipple / feeding problems..."
              aria-label="Nipple or feeding problems"
              className="w-full px-3 py-2 rounded-md bg-surface border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        )}

        {/* Bottle Feeding Details */}
        {data.feedingType !== 'Breast' && (
          <div className="p-gutter-md rounded-md bg-surface-input border border-border flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-primary">
              Bottle Feeding Details
            </span>

            <div className="flex flex-col gap-1">
              <span className="font-body text-label-sm text-on-surface-muted">Formula Type</span>
              <div className="flex flex-wrap gap-1.5">
                {FORMULA_TYPES.map((ft) => (
                  <ChipButton
                    key={ft}
                    label={ft}
                    compact
                    surface="white"
                    active={data.bottleFormulaType === ft}
                    onClick={() => updateField('bottleFormulaType', ft)}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <span className="font-body text-label-sm text-on-surface-muted">
                Preparation &amp; Sterilization
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PREP_METHODS.map((pm) => (
                  <ChipButton
                    key={pm}
                    label={pm}
                    compact
                    surface="white"
                    active={data.bottlePrep.includes(pm)}
                    onClick={() => toggleMulti('bottlePrep', pm)}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm md:gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-body text-label-sm text-on-surface-muted">
                  Bottles / day
                </span>
                <input
                  type="number"
                  min={0}
                  value={data.bottlesPerDay}
                  onChange={(e) => updateField('bottlesPerDay', e.target.value)}
                  className="w-full px-3 py-1.5 rounded-md bg-surface border border-border font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-body text-label-sm text-on-surface-muted">
                  Feedings / day
                </span>
                <input
                  type="number"
                  min={0}
                  value={data.feedingsPerDay}
                  onChange={(e) => updateField('feedingsPerDay', e.target.value)}
                  className="w-full px-3 py-1.5 rounded-md bg-surface border border-border font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
            </div>

            <input
              type="text"
              value={data.bottlePostProblems}
              onChange={(e) => updateField('bottlePostProblems', e.target.value)}
              placeholder="Post-feeding problems (diarrhea, cooling method)..."
              aria-label="Post-feeding problems"
              className="w-full px-3 py-2 rounded-md bg-surface border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        )}

        {/* Semi-solid / Solid Food */}
        <div className="flex flex-col gap-gutter-sm pt-2 border-t border-border">
          <span className="font-label text-label-md text-on-surface">
            Semi-solid / Solid Food
          </span>
          <div className="grid grid-cols-2 gap-gutter-sm md:gap-4">
            <input
              type="text"
              value={data.solidAgeStarted}
              onChange={(e) => updateField('solidAgeStarted', e.target.value)}
              placeholder="Age started"
              aria-label="Age started semi-solid food"
              className="min-w-0 px-3 py-2 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
            <input
              type="text"
              value={data.solidFoodType}
              onChange={(e) => updateField('solidFoodType', e.target.value)}
              placeholder="Type of food"
              aria-label="Type of semi-solid food"
              className="min-w-0 px-3 py-2 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
          <input
            type="text"
            value={data.solidProblems}
            onChange={(e) => updateField('solidProblems', e.target.value)}
            placeholder="Any problems?"
            aria-label="Problems with semi-solid food"
            className="w-full px-3 py-2 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        {/* Weaning */}
        <div className="flex flex-col gap-gutter-sm pt-2 border-t border-border">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Weaning</span>
            <input
              type="text"
              value={data.weaningNote}
              onChange={(e) => updateField('weaningNote', e.target.value)}
              placeholder="Age milk was taken off diet..."
              className="w-full px-3.5 py-2.5 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>
          <ExtraNotesEditor
            notes={data.feedingExtraNotes}
            onChange={(notes) => updateField('feedingExtraNotes', notes)}
            addButtonLabel={t.addExtraNote}
            placeholder="Add feeding note..."
          />
        </div>
      </ClinicalCard>
    </div>
  );
}
