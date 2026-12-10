import React from 'react';
import { AssessmentData, Language, YesNo } from '../../types/assessment';
import { MATERNAL_DISEASES } from '../../data/clinicalConstants';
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
}

const PRENATAL_EXPOSURE_ITEMS: {
  key: keyof AssessmentData['prenatalExposures'];
  label: string;
}[] = [
  { key: 'drugs', label: 'Drugs' },
  { key: 'radiation', label: 'Radiation' },
  { key: 'smoking', label: 'Smoking' },
  { key: 'bleeding', label: 'Bleeding' },
  { key: 'infertility', label: 'Infertility' },
  { key: 'abortion', label: 'Abortion' },
  { key: 'hospitalization', label: 'Hospitalization' },
  { key: 'vaccineTT', label: 'Vaccine (TT)' },
];

export function Step3BirthHistory({ data, onChange, lang }: StepProps) {
  const t = UI_TEXT[lang];

  const updateField = <K extends keyof AssessmentData>(key: K, val: AssessmentData[K]) => {
    onChange((prev) => ({ ...prev, [key]: val, updatedAt: new Date().toISOString() }));
  };

  const toggleMaternalDisease = (disease: string) => {
    onChange((prev) => {
      if (disease === 'None') {
        const hasNone = prev.maternalDiseases.includes('None');
        return {
          ...prev,
          maternalDiseases: hasNone ? [] : ['None'],
          updatedAt: new Date().toISOString(),
        };
      }
      const withoutNone = prev.maternalDiseases.filter((d) => d !== 'None');
      const exists = withoutNone.includes(disease);
      return {
        ...prev,
        maternalDiseases: exists
          ? withoutNone.filter((d) => d !== disease)
          : [...withoutNone, disease],
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const setExposure = (key: keyof AssessmentData['prenatalExposures'], val: YesNo) => {
    onChange((prev) => ({
      ...prev,
      prenatalExposures: { ...prev.prenatalExposures, [key]: val },
      updatedAt: new Date().toISOString(),
    }));
  };

  const setPostnatal = <K extends keyof AssessmentData['postnatal']>(
    key: K,
    val: AssessmentData['postnatal'][K]
  ) => {
    onChange((prev) => ({
      ...prev,
      postnatal: { ...prev.postnatal, [key]: val },
      updatedAt: new Date().toISOString(),
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:items-start">
      {/* Card 1: Pre-natal */}
      <ClinicalCard ariaLabelledBy="card-prenatal-heading">
        <ClinicalCardHeader
          id="card-prenatal-heading"
          icon="pregnant_woman"
          title={t.cardPrenatalTitle}
          subtitle={t.cardPrenatalSub}
        />

        <div className="grid grid-cols-2 gap-gutter-md md:gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Gravida (G)</span>
            <input
              type="number"
              min={0}
              value={data.gravida}
              onChange={(e) => updateField('gravida', e.target.value)}
              placeholder="G"
              className="w-full px-3.5 py-2.5 rounded-md bg-surface-input border border-border font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Para (P)</span>
            <input
              type="number"
              min={0}
              value={data.para}
              onChange={(e) => updateField('para', e.target.value)}
              placeholder="P"
              className="w-full px-3.5 py-2.5 rounded-md bg-surface-input border border-border font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>
        </div>

        {/* Mother's Diseases in Pregnancy */}
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">
            Mother's Diseases in Pregnancy
          </span>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Mother's diseases in pregnancy">
            {MATERNAL_DISEASES.map((disease) => (
              <ChipButton
                key={disease}
                label={disease}
                active={data.maternalDiseases.includes(disease)}
                onClick={() => toggleMaternalDisease(disease)}
              />
            ))}
          </div>
        </div>

        {/* Prenatal Exposures */}
        <div className="flex flex-col gap-gutter-sm pt-2 border-t border-border">
          <span className="font-label text-label-md text-on-surface">
            Prenatal Exposures &amp; History
          </span>
          <div className="flex flex-col gap-2">
            {PRENATAL_EXPOSURE_ITEMS.map((item) => {
              const isYes = data.prenatalExposures[item.key] === 'Yes';
              return (
                <div key={item.key} className="flex flex-col gap-1.5 py-1.5 border-b border-border/50 last:border-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-body-sm text-on-surface">{item.label}</span>
                    <SegmentedToggle<YesNo>
                      ariaLabel={item.label}
                      value={data.prenatalExposures[item.key]}
                      onChange={(v) => setExposure(item.key, v)}
                      options={[
                        { value: 'Yes', label: 'Yes' },
                        { value: 'No', label: 'No' },
                      ]}
                    />
                  </div>
                  {isYes && (
                    <input
                      type="text"
                      value={data.prenatalExposureDetails?.[item.key] || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        onChange((prev) => ({
                          ...prev,
                          prenatalExposureDetails: {
                            ...(prev.prenatalExposureDetails || {}),
                            [item.key]: val,
                          },
                          updatedAt: new Date().toISOString(),
                        }));
                      }}
                      placeholder={`Specify description for ${item.label.toLowerCase()} (e.g. type, duration)...`}
                      className="w-full px-3 py-1.5 rounded-md bg-surface border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                    />
                  )}
                </div>
              );
            })}
          </div>

          <textarea
            rows={2}
            value={data.prenatalNotes}
            onChange={(e) => updateField('prenatalNotes', e.target.value)}
            placeholder="Prenatal notes (e.g., oral iron/folic acid supplements, tetanus toxoid doses)..."
            className="w-full px-3.5 py-2.5 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />

          <button
            type="button"
            onClick={() =>
              updateField(
                'prenatalNotes',
                data.prenatalNotes ? `${data.prenatalNotes}\n• ` : '• '
              )
            }
            className="self-start inline-flex items-center gap-1 py-0.5 text-primary hover:opacity-80 font-label text-label-md transition-all duration-150 ease-out active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span>{t.addBullet}</span>
          </button>
        </div>
      </ClinicalCard>

      {/* Card 2: Natal */}
      <ClinicalCard ariaLabelledBy="card-natal-heading">
        <ClinicalCardHeader
          id="card-natal-heading"
          icon="child_friendly"
          title={t.cardNatalTitle}
          subtitle={t.cardNatalSub}
        />

        {/* Place & Type of Delivery */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Place of Delivery</span>
            <SegmentedToggle<'Hospital' | 'Home'>
              fullWidthGrid
              ariaLabel="Place of delivery"
              value={data.deliveryPlace}
              onChange={(v) => updateField('deliveryPlace', v)}
              options={[
                { value: 'Hospital', label: 'Hospital' },
                { value: 'Home', label: 'Home' },
              ]}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Type of Delivery</span>
            <SegmentedToggle<'Vaginal' | 'C-Section'>
              fullWidthGrid
              ariaLabel="Type of delivery"
              value={data.deliveryType}
              onChange={(v) => updateField('deliveryType', v)}
              options={[
                { value: 'Vaginal', label: 'Vaginal' },
                { value: 'C-Section', label: 'C-Section' },
              ]}
            />
          </div>
        </div>

        {/* Conditional C-Section Details */}
        {data.deliveryType === 'C-Section' && (
          <div className="p-gutter-md rounded-md bg-primary-soft/60 border border-primary/30 flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-sm text-on-primary-soft">
                C-Section Mode
              </span>
              <SegmentedToggle<'Elective' | 'Emergency'>
                surface="white"
                ariaLabel="C-Section mode"
                value={data.csMode}
                onChange={(v) => updateField('csMode', v)}
                options={[
                  { value: 'Elective', label: 'Elective' },
                  { value: 'Emergency', label: 'Emergency' },
                ]}
              />
            </div>
            <input
              type="text"
              value={data.csIndication}
              onChange={(e) => updateField('csIndication', e.target.value)}
              placeholder="C-Section indication..."
              aria-label="C-Section indication"
              className="w-full px-3 py-2 rounded-md bg-surface border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>
        )}

        {/* Duration of Labor & Instruments Used */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Duration of Labor
            </span>
            <SegmentedToggle<'Normal' | 'Prolonged'>
              fullWidthGrid
              ariaLabel="Duration of labor"
              value={data.laborDuration}
              onChange={(v) => updateField('laborDuration', v)}
              options={[
                { value: 'Normal', label: 'Normal' },
                { value: 'Prolonged', label: 'Prolonged' },
              ]}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Instruments Used</span>
            <div className="grid grid-cols-3 gap-1" role="radiogroup" aria-label="Instruments used">
              {(['None', 'Forceps', 'Vacuum'] as const).map((inst) => (
                <button
                  key={inst}
                  type="button"
                  aria-pressed={data.instrumentsUsed === inst}
                  onClick={() => updateField('instrumentsUsed', inst)}
                  className={`py-1.5 px-1 rounded-full border font-label text-label-sm transition-all duration-150 ease-out active:scale-[0.98] ${
                    data.instrumentsUsed === inst
                      ? 'bg-primary-soft border-primary text-on-primary-soft'
                      : 'bg-surface-input border-border text-on-surface hover:border-primary/50'
                  }`}
                >
                  {inst}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Gestational Age */}
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">Gestational Age</span>
          <div className="flex items-center gap-gutter-sm">
            <div className="flex-1">
              <SegmentedToggle<'Pre-term' | 'Term' | 'Post-term'>
                fullWidthGrid
                ariaLabel="Gestational age category"
                value={data.gestationalAgeCategory}
                onChange={(v) => updateField('gestationalAgeCategory', v)}
                options={[
                  { value: 'Pre-term', label: 'Pre-term' },
                  { value: 'Term', label: 'Term' },
                  { value: 'Post-term', label: 'Post-term' },
                ]}
              />
            </div>
            <div className="relative w-24 shrink-0 flex items-center">
              <input
                type="number"
                min={20}
                max={44}
                value={data.gestationalWeeks}
                onChange={(e) => updateField('gestationalWeeks', e.target.value)}
                aria-label="Gestational weeks"
                className="w-full pr-9 pl-2.5 py-2 rounded-md bg-surface-input border border-border font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
              <span className="font-body text-label-sm text-on-surface-muted absolute right-2.5 pointer-events-none">
                wks
              </span>
            </div>
          </div>
        </div>

        {/* Birth Weight & Height */}
        <div className="grid grid-cols-2 gap-gutter-md md:gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Birth Weight (kg)
            </span>
            <input
              type="number"
              step="0.1"
              value={data.birthWeight}
              onChange={(e) => updateField('birthWeight', e.target.value)}
              placeholder="kg"
              className="w-full px-3.5 py-2.5 rounded-md bg-surface-input border border-border font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">
              Birth Height (cm)
            </span>
            <input
              type="number"
              step="0.5"
              value={data.birthHeight}
              onChange={(e) => updateField('birthHeight', e.target.value)}
              placeholder="cm"
              className="w-full px-3.5 py-2.5 rounded-md bg-surface-input border border-border font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>
        </div>

        {/* Labor Complications */}
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">Labor Complications</span>
          <textarea
            rows={2}
            value={data.laborComplications}
            onChange={(e) => updateField('laborComplications', e.target.value)}
            placeholder="Describe any delivery or maternal complications..."
            className="w-full px-3.5 py-2.5 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </label>
      </ClinicalCard>

      {/* Card 3: Post-natal */}
      <ClinicalCard className="lg:col-span-2" ariaLabelledBy="card-postnatal-heading">
        <ClinicalCardHeader
          id="card-postnatal-heading"
          icon="crib"
          title={t.cardPostnatalTitle}
          subtitle={t.cardPostnatalSub}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
          {(
            [
              { key: 'immediateCrying', label: 'Immediate crying' },
              { key: 'nicuAdmission', label: 'NICU admission' },
              { key: 'urine24h', label: 'Urine within 24h' },
              { key: 'meconium48h', label: 'Meconium within 48h' },
              { key: 'normalMovement', label: 'Normal movement' },
            ] as const
          ).map((item) => {
            const isYes = data.postnatal[item.key] === 'Yes';
            const showDetails = item.key === 'nicuAdmission' && isYes;
            return (
              <div key={item.key} className="flex flex-col gap-1.5 py-1 border-b border-border/50 last:border-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-body text-body-sm text-on-surface">{item.label}</span>
                  <SegmentedToggle<YesNo>
                    ariaLabel={item.label}
                    value={data.postnatal[item.key]}
                    onChange={(v) => setPostnatal(item.key, v)}
                    options={[
                      { value: 'Yes', label: 'Yes' },
                      { value: 'No', label: 'No' },
                    ]}
                  />
                </div>
                {showDetails && (
                  <input
                    type="text"
                    value={data.postnatalDetails?.[item.key] || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChange((prev) => ({
                        ...prev,
                        postnatalDetails: {
                          ...(prev.postnatalDetails || {}),
                          [item.key]: val,
                        },
                        updatedAt: new Date().toISOString(),
                      }));
                    }}
                    placeholder="Specify NICU reason / duration..."
                    className="w-full px-3 py-1.5 rounded-md bg-surface border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                )}
              </div>
            );
          })}

          {/* Neonatal Jaundice + Bilirubin */}
          <div className="flex flex-col gap-1.5 py-1 border-b border-border/50">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-sm text-on-surface">Neonatal jaundice</span>
              <SegmentedToggle<YesNo>
                ariaLabel="Neonatal jaundice"
                value={data.postnatal.neonatalJaundice}
                onChange={(v) => setPostnatal('neonatalJaundice', v)}
                options={[
                  { value: 'Yes', label: 'Yes' },
                  { value: 'No', label: 'No' },
                ]}
              />
            </div>
            {data.postnatal.neonatalJaundice === 'Yes' && (
              <div className="flex items-center gap-gutter-sm pl-2">
                <span className="font-label text-label-sm text-on-surface-muted shrink-0">
                  Bilirubin (TSB):
                </span>
                <input
                  type="text"
                  value={data.postnatal.bilirubinTsb}
                  onChange={(e) => setPostnatal('bilirubinTsb', e.target.value)}
                  placeholder="mg/dL"
                  className="flex-1 min-w-0 px-3 py-1.5 rounded-md bg-surface-input border border-border font-mono text-mono-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1.5 py-1 border-b border-border/50">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-sm text-on-surface">Cyanosis</span>
              <SegmentedToggle<YesNo>
                ariaLabel="Cyanosis"
                value={data.postnatal.cyanosis}
                onChange={(v) => setPostnatal('cyanosis', v)}
                options={[
                  { value: 'Yes', label: 'Yes' },
                  { value: 'No', label: 'No' },
                ]}
              />
            </div>
            {data.postnatal.cyanosis === 'Yes' && (
              <input
                type="text"
                value={data.postnatalDetails?.['cyanosis'] || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange((prev) => ({
                    ...prev,
                    postnatalDetails: { ...(prev.postnatalDetails || {}), cyanosis: val },
                    updatedAt: new Date().toISOString(),
                  }));
                }}
                placeholder="Specify cyanosis description..."
                className="w-full px-3 py-1.5 rounded-md bg-surface border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            )}
          </div>

          <div className="flex flex-col gap-1.5 py-1">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-sm text-on-surface">Bleeding</span>
              <SegmentedToggle<YesNo>
                ariaLabel="Bleeding"
                value={data.postnatal.bleeding}
                onChange={(v) => setPostnatal('bleeding', v)}
                options={[
                  { value: 'Yes', label: 'Yes' },
                  { value: 'No', label: 'No' },
                ]}
              />
            </div>
            {data.postnatal.bleeding === 'Yes' && (
              <input
                type="text"
                value={data.postnatalDetails?.['bleeding'] || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange((prev) => ({
                    ...prev,
                    postnatalDetails: { ...(prev.postnatalDetails || {}), bleeding: val },
                    updatedAt: new Date().toISOString(),
                  }));
                }}
                placeholder="Specify bleeding description..."
                className="w-full px-3 py-1.5 rounded-md bg-surface border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            )}
          </div>
        </div>

        {/* Time of Hospital Discharge */}
        <div className="flex flex-col gap-1.5 pt-2 border-t border-border">
          <span className="font-label text-label-md text-on-surface">
            Time of Hospital Discharge
          </span>
          <div className="grid grid-cols-3 gap-gutter-sm">
            {(['24h', '48h', 'More'] as const).map((opt) => (
              <ChipButton
                key={opt}
                label={opt}
                mono={opt !== 'More'}
                active={data.dischargeTime === opt}
                onClick={() => updateField('dischargeTime', opt)}
              />
            ))}
          </div>
          {data.dischargeTime === 'More' && (
            <input
              type="text"
              value={data.dischargeMoreText}
              onChange={(e) => updateField('dischargeMoreText', e.target.value)}
              placeholder="Specify discharge time (e.g., 5 days)..."
              className="w-full px-3 py-2 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          )}
        </div>

        {/* Birth History Summary */}
        <div className="p-gutter-md rounded-md bg-primary-soft border border-primary flex flex-col gap-gutter-sm">
          <span className="font-label text-label-md text-on-primary-soft">
            Birth History Summary (Prenatal, Natal &amp; Post-natal)
          </span>
          <textarea
            rows={5}
            value={data.birthHistorySummary}
            onChange={(e) => updateField('birthHistorySummary', e.target.value)}
            placeholder="Write the prenatal, natal, and post-natal summary in your own words..."
            aria-label="Birth History Summary (Prenatal, Natal & Post-natal)"
            className="w-full px-3 py-2 rounded-md bg-surface border border-primary/25 font-body text-body-sm text-on-surface placeholder:text-on-surface-muted/70 leading-relaxed focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
          <button
            type="button"
            onClick={() =>
              updateField(
                'birthHistorySummary',
                data.birthHistorySummary ? `${data.birthHistorySummary}\n• ` : '• '
              )
            }
            className="self-start inline-flex items-center gap-1 text-on-primary-soft hover:opacity-80 font-label text-label-md transition-all duration-150 ease-out active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add_circle
            </span>
            <span>Add Bullet</span>
          </button>
        </div>
      </ClinicalCard>
    </div>
  );
}
