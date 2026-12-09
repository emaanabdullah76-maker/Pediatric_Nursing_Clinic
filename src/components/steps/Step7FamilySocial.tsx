import React from 'react';
import { AssessmentData, Language, YesNo } from '../../types/assessment';
import { INHERITED_DISEASES, SPECIAL_HABITS } from '../../data/clinicalConstants';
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

export function Step7FamilySocial({ data, onChange, lang }: StepProps) {
  const t = UI_TEXT[lang];

  const updateField = <K extends keyof AssessmentData>(key: K, val: AssessmentData[K]) => {
    onChange((prev) => ({ ...prev, [key]: val, updatedAt: new Date().toISOString() }));
  };

  const toggleMulti = (
    key: 'inheritedDiseases' | 'specialHabits',
    item: string
  ) => {
    onChange((prev) => {
      const current = prev[key];
      if (item === 'None') {
        return {
          ...prev,
          [key]: current.includes('None') ? [] : ['None'],
          updatedAt: new Date().toISOString(),
        };
      }
      const cleaned = current.filter((x) => x !== 'None');
      const exists = cleaned.includes(item);
      return {
        ...prev,
        [key]: exists ? cleaned.filter((x) => x !== item) : [...cleaned, item],
        updatedAt: new Date().toISOString(),
      };
    });
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Card 1: Family History */}
      <ClinicalCard ariaLabelledBy="card-family-heading">
        <ClinicalCardHeader
          id="card-family-heading"
          icon="family_restroom"
          title={t.cardFamilyTitle}
          subtitle={t.cardFamilySub}
        />

        {/* Health of parents & siblings */}
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">
            Health of parents, brothers &amp; sisters
          </span>
          <textarea
            rows={2}
            value={data.familyHealth}
            onChange={(e) => updateField('familyHealth', e.target.value)}
            placeholder="Describe health status of parents and siblings..."
            className="w-full px-3.5 py-2.5 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </label>

        {/* Family history of illness */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-start justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface leading-snug">
              Family history of same illness, chronic/infectious disease, unexplained/sudden death, or cancers
            </span>
            <SegmentedToggle<YesNo>
              ariaLabel="Family history of serious illness"
              value={data.familyHistoryIllness}
              onChange={(v) => updateField('familyHistoryIllness', v)}
              options={[
                { value: 'Yes', label: 'Yes' },
                { value: 'No', label: 'No' },
              ]}
            />
          </div>
          <input
            type="text"
            value={data.familyHistoryIllnessNote}
            onChange={(e) => updateField('familyHistoryIllnessNote', e.target.value)}
            placeholder="Specify condition and affected relative if Yes..."
            aria-label="Family illness note"
            className="w-full px-3.5 py-2 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        {/* Order of baby & Sibling age */}
        <div className="grid grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-on-surface">
              Order of baby in family
            </span>
            <input
              type="text"
              value={data.babyOrder}
              onChange={(e) => updateField('babyOrder', e.target.value)}
              placeholder="e.g., 2nd of 4"
              className="w-full px-3 py-2.5 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-on-surface">
              Age of sibling before/after
            </span>
            <input
              type="text"
              value={data.siblingAgeDiff}
              onChange={(e) => updateField('siblingAgeDiff', e.target.value)}
              placeholder="e.g., 7 yrs"
              className="w-full px-3 py-2.5 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>
        </div>

        {/* Consanguinity & Rh/ABO */}
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between py-1">
            <span className="font-label text-label-md text-on-surface">Consanguinity</span>
            <SegmentedToggle<YesNo>
              ariaLabel="Consanguinity"
              value={data.consanguinity}
              onChange={(v) => updateField('consanguinity', v)}
              options={[
                { value: 'Yes', label: 'Yes' },
                { value: 'No', label: 'No' },
              ]}
            />
          </div>

          <div className="flex items-center justify-between py-1">
            <span className="font-label text-label-md text-on-surface">
              Rh / ABO Incompatibility
            </span>
            <SegmentedToggle<YesNo>
              ariaLabel="Rh / ABO Incompatibility"
              value={data.rhAboIncompatibility}
              onChange={(v) => updateField('rhAboIncompatibility', v)}
              options={[
                { value: 'Yes', label: 'Yes' },
                { value: 'No', label: 'No' },
              ]}
            />
          </div>
        </div>

        {/* Inherited / Genetic Diseases */}
        <div className="flex flex-col gap-gutter-sm pt-2 border-t border-border">
          <span className="font-label text-label-md text-on-surface">
            Inherited / Genetic Diseases
          </span>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Inherited or genetic diseases">
            {INHERITED_DISEASES.map((disease) => (
              <ChipButton
                key={disease}
                label={disease}
                active={data.inheritedDiseases.includes(disease)}
                onClick={() => toggleMulti('inheritedDiseases', disease)}
              />
            ))}
          </div>
          <ExtraNotesEditor
            notes={data.familyExtraNotes}
            onChange={(notes) => updateField('familyExtraNotes', notes)}
            addButtonLabel={t.addBullet}
            placeholder="Add family history note..."
          />
        </div>
      </ClinicalCard>

      {/* Card 2: Social History */}
      <ClinicalCard ariaLabelledBy="card-social-heading">
        <ClinicalCardHeader
          id="card-social-heading"
          icon="home_health"
          title={t.cardSocialTitle}
          subtitle={t.cardSocialSub}
        />

        {/* Residence Type & Water Source */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-start">
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Residence Type</span>
            <SegmentedToggle<'Rural' | 'Urban'>
              fullWidthGrid
              ariaLabel="Residence type"
              value={data.residenceType}
              onChange={(v) => updateField('residenceType', v)}
              options={[
                { value: 'Rural', label: 'Rural' },
                { value: 'Urban', label: 'Urban' },
              ]}
            />
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Source of Water</span>
            <input
              type="text"
              value={data.waterSource}
              onChange={(e) => updateField('waterSource', e.target.value)}
              placeholder="Water source"
              className="w-full px-3 py-2.5 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>
        </div>

        {/* Family Income & Ventilation */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-start">
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Family Income</span>
            <div className="grid grid-cols-3 gap-1" role="radiogroup" aria-label="Family income">
              {(
                [
                  { val: 'Low', label: 'Low' },
                  { val: 'Medium', label: 'Med.' },
                  { val: 'Good', label: 'Good' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  aria-pressed={data.familyIncome === opt.val}
                  onClick={() => updateField('familyIncome', opt.val)}
                  className={`py-1.5 px-1 rounded-full border font-label text-label-sm transition duration-150 ${
                    data.familyIncome === opt.val
                      ? 'bg-primary-soft border-primary text-on-primary-soft'
                      : 'bg-surface-input border-border text-on-surface hover:border-primary/50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Ventilation</span>
            <SegmentedToggle<'Good' | 'Poor'>
              fullWidthGrid
              ariaLabel="Ventilation"
              value={data.ventilation}
              onChange={(v) => updateField('ventilation', v)}
              options={[
                { value: 'Good', label: 'Good' },
                { value: 'Poor', label: 'Poor' },
              ]}
            />
          </div>
        </div>

        {/* Domestic Animals & Smoking in Home */}
        <div className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface">
                Domestic Animals
              </span>
              <SegmentedToggle<YesNo>
                ariaLabel="Domestic animals"
                value={data.domesticAnimals}
                onChange={(v) => updateField('domesticAnimals', v)}
                options={[
                  { value: 'Yes', label: 'Yes' },
                  { value: 'No', label: 'No' },
                ]}
              />
            </div>
            <input
              type="text"
              value={data.domesticAnimalsNote}
              onChange={(e) => updateField('domesticAnimalsNote', e.target.value)}
              placeholder="Type of animals if Yes..."
              aria-label="Domestic animals type"
              className="w-full px-3.5 py-2 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface">
                Smoking in Home
              </span>
              <SegmentedToggle<YesNo>
                ariaLabel="Smoking in home"
                value={data.smokingInHome}
                onChange={(v) => updateField('smokingInHome', v)}
                options={[
                  { value: 'Yes', label: 'Yes' },
                  { value: 'No', label: 'No' },
                ]}
              />
            </div>
            <input
              type="text"
              value={data.smokingInHomeNote}
              onChange={(e) => updateField('smokingInHomeNote', e.target.value)}
              placeholder="Who smokes in home?"
              aria-label="Who smokes in home"
              className="w-full px-3.5 py-2 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        </div>

        {/* Special Habits */}
        <div className="flex flex-col gap-gutter-sm pt-2 border-t border-border">
          <span className="font-label text-label-md text-on-surface">Special Habits</span>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Special habits">
            {SPECIAL_HABITS.map((habit) => (
              <ChipButton
                key={habit}
                label={habit}
                active={data.specialHabits.includes(habit)}
                onClick={() => toggleMulti('specialHabits', habit)}
              />
            ))}
          </div>
          <ExtraNotesEditor
            notes={data.socialExtraNotes}
            onChange={(notes) => updateField('socialExtraNotes', notes)}
            addButtonLabel="Add Extra Description / Bullet"
            placeholder="Add social history description..."
          />
        </div>
      </ClinicalCard>

      {/* Card 3: PATIENT HISTORY (Full A4 Page - Keyboard or Pen after printing) */}
      <ClinicalCard highlighted ariaLabelledBy="card-patient-history-heading">
        <ClinicalCardHeader
          highlighted
          id="card-patient-history-heading"
          icon="description"
          title={t.cardPatientHistoryTitle}
          subtitle={t.cardPatientHistorySub}
        />

        <textarea
          rows={18}
          value={data.patientHistoryParagraph || ''}
          onChange={(e) => updateField('patientHistoryParagraph', e.target.value)}
          placeholder={
            lang === 'ku'
              ? 'مێژووی نەخۆش لێرەدا بنووسە (یان بە بەتاڵی جێی بهێڵە بۆ نووسین بە دەست دوای چاپکردنی PDF)...'
              : 'Type full patient history here, or leave blank to write by pen after printing the A4 sheet...'
          }
          aria-label="PATIENT HISTORY"
          className="w-full min-h-[380px] px-4 py-3 rounded-md bg-surface border border-primary/25 font-body text-body-md text-on-surface placeholder:text-[#64748B]/55 leading-relaxed focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition duration-150"
        />
      </ClinicalCard>
    </div>
  );
}
