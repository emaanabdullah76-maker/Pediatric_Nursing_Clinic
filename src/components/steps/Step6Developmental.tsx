import React from 'react';
import {
  AgeGroupKey,
  AssessmentData,
  DomainStatus,
  Language,
} from '../../types/assessment';
import { AGE_FILTER_TABS, MILESTONE_DATA } from '../../data/clinicalConstants';
import { UI_TEXT } from '../../data/i18n';
import { ClinicalCard, ClinicalCardHeader } from '../ClinicalPrimitives';

interface StepProps {
  data: AssessmentData;
  onChange: (updater: (prev: AssessmentData) => AssessmentData) => void;
  lang: Language;
}

const DOMAINS: {
  key: keyof AssessmentData['devDomains'];
  title: string;
  ariaLabel: string;
}[] = [
  {
    key: 'social',
    title: 'Social (smile, laugh, interaction)',
    ariaLabel: 'Social development status',
  },
  {
    key: 'speech',
    title: 'Speech & Language',
    ariaLabel: 'Speech and language status',
  },
  { key: 'vision', title: 'Vision', ariaLabel: 'Vision status' },
  { key: 'hearing', title: 'Hearing', ariaLabel: 'Hearing status' },
];

const STATUS_OPTIONS: DomainStatus[] = ['Normal', 'Delayed', 'Not Assessed'];

export function Step6Developmental({ data, onChange, lang }: StepProps) {
  const t = UI_TEXT[lang];

  const updateDomain = (
    key: keyof AssessmentData['devDomains'],
    patch: Partial<{ status: DomainStatus; note: string }>
  ) => {
    onChange((prev) => ({
      ...prev,
      devDomains: {
        ...prev.devDomains,
        [key]: { ...prev.devDomains[key], ...patch },
      },
      updatedAt: new Date().toISOString(),
    }));
  };

  const setAgeGroup = (age: AgeGroupKey) => {
    onChange((prev) => ({
      ...prev,
      activeMilestoneAge: age,
      updatedAt: new Date().toISOString(),
    }));
  };

  const toggleMilestone = (age: AgeGroupKey, label: string) => {
    const key = `${age}::${label}`;
    onChange((prev) => {
      const current = prev.milestoneStates[key] ?? 'achieved';
      return {
        ...prev,
        milestoneStates: {
          ...prev.milestoneStates,
          [key]: current === 'achieved' ? 'delayed' : 'achieved',
        },
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const activeGroup = data.activeMilestoneAge || '4-5y';
  const currentMilestones = MILESTONE_DATA[activeGroup] || MILESTONE_DATA['4-5y'];

  const renderMilestoneColumn = (title: string, items: string[]) => (
    <div className="p-gutter-md rounded-md bg-surface-input border border-border flex flex-col gap-gutter-sm">
      <span className="font-label text-label-sm text-primary">{title}</span>
      <div className="flex flex-col gap-gutter-xs">
        {items.map((label) => {
          const stateKey = `${activeGroup}::${label}`;
          const state = data.milestoneStates[stateKey] ?? 'achieved';
          const isAchieved = state === 'achieved';
          return (
            <button
              key={label}
              type="button"
              onClick={() => toggleMilestone(activeGroup, label)}
              className={`w-full text-left p-2 rounded-sm border flex flex-col gap-1 transition-all duration-150 ease-out active:scale-[0.98] ${
                isAchieved
                  ? 'bg-primary-soft border-primary/40'
                  : 'bg-surface border-required/40'
              }`}
            >
              <span className="font-body text-body-sm text-on-surface leading-snug">
                {label}
              </span>
              <span
                className={`inline-flex items-center gap-1 font-label text-label-sm ${
                  isAchieved ? 'text-primary' : 'text-required'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[14px] ${
                    isAchieved ? 'material-symbols-filled' : ''
                  }`}
                  aria-hidden="true"
                >
                  {isAchieved ? 'check_circle' : 'schedule'}
                </span>
                <span>{isAchieved ? 'Achieved ✓' : 'Delayed'}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:items-start">
      {/* Card 1: Social, Speech, Vision & Hearing */}
      <ClinicalCard ariaLabelledBy="card-domains-heading">
        <ClinicalCardHeader
          id="card-domains-heading"
          icon="psychology"
          title={t.cardDomainsTitle}
          subtitle={t.cardDomainsSub}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
          {DOMAINS.map((domain) => {
            const val = data.devDomains[domain.key];
            return (
              <div
                key={domain.key}
                className="p-gutter-md rounded-md bg-surface-input border border-border flex flex-col gap-gutter-sm"
              >
                <span className="font-label text-label-md text-on-surface">
                  {domain.title}
                </span>
                <div
                  className="grid grid-cols-3 gap-1.5"
                  role="radiogroup"
                  aria-label={domain.ariaLabel}
                >
                  {STATUS_OPTIONS.map((st) => {
                    const active = val.status === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        aria-pressed={active}
                        onClick={() => updateDomain(domain.key, { status: st })}
                        className={`py-1.5 px-1 rounded-full border font-label text-label-sm transition-all duration-150 ease-out active:scale-[0.98] ${
                          active
                            ? 'bg-primary-soft border-primary text-on-primary-soft'
                            : 'bg-surface border-border text-on-surface hover:border-primary/50'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={val.note}
                  onChange={(e) => updateDomain(domain.key, { note: e.target.value })}
                  placeholder="Short note..."
                  aria-label={`${domain.title} note`}
                  className="w-full px-3 py-1.5 rounded-md bg-surface border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            );
          })}
        </div>
      </ClinicalCard>

      {/* Card 2: Age-Based Motor Milestones */}
      <ClinicalCard ariaLabelledBy="card-motor-heading">
        <ClinicalCardHeader
          id="card-motor-heading"
          icon="directions_run"
          title={t.cardMotorTitle}
          subtitle={t.cardMotorSub}
        />

        {/* Age-Group Pill Filter */}
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Age groups">
          {AGE_FILTER_TABS.map((tab) => {
            const selected = activeGroup === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setAgeGroup(tab.key)}
                className={`px-2.5 py-1 rounded-full border font-mono text-mono-sm transition-all duration-150 ease-out active:scale-[0.98] ${
                  selected
                    ? 'bg-primary-soft border-primary text-on-primary-soft'
                    : 'bg-surface-input border-border text-on-surface hover:border-primary/50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Gross Motor & Fine Motor */}
        <div className="grid grid-cols-2 gap-gutter-sm md:gap-4 pt-1">
          {renderMilestoneColumn('Gross Motor', currentMilestones.gross)}
          {renderMilestoneColumn('Fine Motor', currentMilestones.fine)}
        </div>

        {/* Developmental Note */}
        <div className="flex flex-col gap-1.5 pt-2 border-t border-border">
          <span className="font-label text-label-md text-on-surface">
            Developmental Note / Bullet
          </span>
          <textarea
            rows={2}
            value={data.developmentalNotes}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                developmentalNotes: e.target.value,
                updatedAt: new Date().toISOString(),
              }))
            }
            placeholder="Add any developmental observations or follow-up notes..."
            className="w-full px-3.5 py-2.5 rounded-md bg-surface-input border border-border font-body text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
          <button
            type="button"
            onClick={() =>
              onChange((prev) => ({
                ...prev,
                developmentalNotes: prev.developmentalNotes
                  ? `${prev.developmentalNotes}\n• `
                  : '• ',
                updatedAt: new Date().toISOString(),
              }))
            }
            className="self-start inline-flex items-center gap-1 py-0.5 text-primary hover:opacity-80 font-label text-label-md transition-all duration-150 ease-out active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span>Add Developmental Note / Bullet</span>
          </button>
        </div>
      </ClinicalCard>
    </div>
  );
}
