import React from 'react';
import { AssessmentData, Language, YesNoPartial } from '../../types/assessment';
import {
  POST_VACCINE_COMPLICATIONS,
  VACCINE_REFERENCE_ROWS,
  VACCINE_SCHEDULE_GROUPS,
} from '../../data/clinicalConstants';
import { UI_TEXT } from '../../data/i18n';
import {
  ChipButton,
  ClinicalCard,
  ClinicalCardHeader,
  ExtraNotesEditor,
} from '../ClinicalPrimitives';

interface StepProps {
  data: AssessmentData;
  onChange: (updater: (prev: AssessmentData) => AssessmentData) => void;
  lang: Language;
}

const TOTAL_VACCINES = VACCINE_SCHEDULE_GROUPS.reduce(
  (acc, g) => acc + g.vaccines.length,
  0
);

export function Step5Immunization({ data, onChange, lang }: StepProps) {
  const t = UI_TEXT[lang];

  const updateField = <K extends keyof AssessmentData>(key: K, val: AssessmentData[K]) => {
    onChange((prev) => ({ ...prev, [key]: val, updatedAt: new Date().toISOString() }));
  };

  const toggleComplication = (item: string) => {
    onChange((prev) => {
      if (item === 'None') {
        const hasNone = prev.postVaccineComplications.includes('None');
        return {
          ...prev,
          postVaccineComplications: hasNone ? [] : ['None'],
          updatedAt: new Date().toISOString(),
        };
      }
      const cleaned = prev.postVaccineComplications.filter((c) => c !== 'None');
      const exists = cleaned.includes(item);
      return {
        ...prev,
        postVaccineComplications: exists
          ? cleaned.filter((c) => c !== item)
          : [...cleaned, item],
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const toggleVaccine = (id: string) => {
    onChange((prev) => {
      const exists = prev.checkedVaccines.includes(id);
      return {
        ...prev,
        checkedVaccines: exists
          ? prev.checkedVaccines.filter((v) => v !== id)
          : [...prev.checkedVaccines, id],
        updatedAt: new Date().toISOString(),
      };
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:items-start">
      {/* Card 1: General Immunization Status */}
      <ClinicalCard ariaLabelledBy="card-imm-status-heading">
        <ClinicalCardHeader
          id="card-imm-status-heading"
          icon="vaccines"
          title={t.cardImmStatusTitle}
          subtitle={t.cardImmStatusSub}
        />

        {/* Taken on regular Iraqi schedule? */}
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">
            Taken on regular Iraqi schedule?
          </span>
          <div
            className="grid grid-cols-3 gap-gutter-sm"
            role="radiogroup"
            aria-label="Taken on regular Iraqi schedule"
          >
            {(['Yes', 'No', 'Partial'] as YesNoPartial[]).map((val) => (
              <button
                key={val}
                type="button"
                aria-pressed={data.iraqiScheduleAdherence === val}
                onClick={() => updateField('iraqiScheduleAdherence', val)}
                className={`py-2 rounded-full border font-label text-label-md transition-all duration-150 ease-out active:scale-[0.98] ${
                  data.iraqiScheduleAdherence === val
                    ? 'bg-primary-soft border-primary text-on-primary-soft'
                    : 'bg-surface-input border-border text-on-surface hover:border-primary/50'
                }`}
              >
                {val}
              </button>
            ))}
          </div>
        </div>

        {/* Time of Last Vaccine */}
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface">
            Time of Last Vaccine
          </span>
          <input
            type="text"
            value={data.lastVaccineTime}
            onChange={(e) => updateField('lastVaccineTime', e.target.value)}
            placeholder="Date or age of last vaccine..."
            className="w-full px-3.5 py-2.5 rounded-md bg-surface-input border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </label>

        {/* Post-Vaccine Complications */}
        <div className="flex flex-col gap-gutter-sm">
          <span className="font-label text-label-md text-on-surface">
            Post-Vaccine Complications
          </span>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Post-vaccine complications">
            {POST_VACCINE_COMPLICATIONS.map((comp) => (
              <ChipButton
                key={comp}
                label={comp}
                active={data.postVaccineComplications.includes(comp)}
                onClick={() => toggleComplication(comp)}
              />
            ))}
          </div>
          <input
            type="text"
            value={data.postVaccineNote}
            onChange={(e) => updateField('postVaccineNote', e.target.value)}
            placeholder="Describe any post-vaccine reaction..."
            aria-label="Post-vaccine complications note"
            className="w-full px-3.5 py-2 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        {/* Subtle Amber Clinical Note */}
        <div className="flex items-start gap-gutter-sm p-gutter-md rounded-md border bg-[#FFFBEB] border-[#FCD34D] text-[#92400E]">
          <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">
            info
          </span>
          <p className="font-body text-body-sm text-pretty">
            <strong>Note:</strong> Rotavirus (RV) is not given after 8 months of age.
          </p>
        </div>
      </ClinicalCard>

      {/* Card 2: Interactive Vaccine Schedule Checklist */}
      <ClinicalCard ariaLabelledBy="card-schedule-heading">
        <ClinicalCardHeader
          id="card-schedule-heading"
          icon="checklist"
          title={t.cardScheduleTitle}
          subtitle={t.cardScheduleSub}
          rightSlot={
            <span className="font-mono text-mono-sm text-primary tabular-nums whitespace-nowrap">
              {data.checkedVaccines.length} / {TOTAL_VACCINES}
            </span>
          }
        />

        <div className="flex flex-col gap-gutter-md">
          {VACCINE_SCHEDULE_GROUPS.map((group) => (
            <div key={group.ageLabel} className="flex flex-col gap-1.5">
              <span
                className={`font-label text-label-sm ${
                  group.muted ? 'text-on-surface-muted' : 'text-primary'
                }`}
              >
                {lang === 'ku' ? group.ageLabelKu : group.ageLabel}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {group.vaccines.map((vax) => {
                  const checked = data.checkedVaccines.includes(vax.id);
                  return (
                    <button
                      key={vax.id}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleVaccine(vax.id)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full border font-label text-label-sm transition-all duration-150 ease-out active:scale-[0.98] ${
                        checked
                          ? 'bg-primary-soft border-primary text-on-primary-soft'
                          : 'bg-surface-input border-border text-on-surface hover:border-primary/50'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[15px] ${
                          checked ? 'material-symbols-filled' : 'text-on-surface-muted'
                        }`}
                        aria-hidden="true"
                      >
                        {checked ? 'check_circle' : 'radio_button_unchecked'}
                      </span>
                      <span>{vax.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Collapsible Vaccine Reference Table */}
        <details className="rounded-md bg-surface-input border border-border px-3.5 py-2.5 mt-1 group">
          <summary className="flex items-center justify-between cursor-pointer font-label text-label-md text-primary">
            <span className="inline-flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                info
              </span>
              <span>Vaccine Reference Table (Type &amp; Route)</span>
            </span>
            <span
              className="material-symbols-outlined text-[18px] transition-transform group-open:rotate-180"
              aria-hidden="true"
            >
              expand_more
            </span>
          </summary>
          <div className="pt-3 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-on-surface-muted font-label text-label-sm">
                  <th className="py-1.5 pr-2">Vaccine</th>
                  <th className="py-1.5 pr-2">Type</th>
                  <th className="py-1.5">Route</th>
                </tr>
              </thead>
              <tbody className="font-body text-body-sm text-on-surface divide-y divide-border/60">
                {VACCINE_REFERENCE_ROWS.map((row) => (
                  <tr key={row.vaccine}>
                    <td className="py-1.5 pr-2 font-semibold">{row.vaccine}</td>
                    <td className="py-1.5 pr-2">{row.type}</td>
                    <td className="py-1.5">{row.route}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>

        <ExtraNotesEditor
          notes={data.immunizationExtraNotes}
          onChange={(notes) => updateField('immunizationExtraNotes', notes)}
          addButtonLabel={t.addExtraNote}
          placeholder="Add immunization note..."
        />
      </ClinicalCard>
    </div>
  );
}
