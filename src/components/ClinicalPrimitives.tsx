import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  highlighted?: boolean;
  ariaLabelledBy?: string;
}

export function ClinicalCard({
  children,
  className = '',
  highlighted = false,
  ariaLabelledBy,
}: CardProps) {
  return (
    <section
      aria-labelledby={ariaLabelledBy}
      className={`bg-surface ${
        highlighted
          ? 'border border-[#0369A1]/35'
          : 'border border-[#E2E8F0]'
      } rounded-lg p-gutter-xl shadow-[0_8px_24px_-4px_rgba(15,23,42,0.06)] transition-all duration-150 ease-out flex flex-col gap-gutter-lg ${className}`}
    >
      {children}
    </section>
  );
}

interface CardHeaderProps {
  id?: string;
  icon: string;
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  highlighted?: boolean;
}

export function ClinicalCardHeader({
  id,
  icon,
  title,
  subtitle,
  rightSlot,
  highlighted = false,
}: CardHeaderProps) {
  return (
    <header className="flex items-start justify-between gap-gutter-sm">
      <div className="flex items-start gap-gutter-sm min-w-0">
        <span
            className={`inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0 ${
              highlighted
                ? 'bg-primary-soft text-primary mt-0.5'
                : 'bg-primary-soft text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {icon}
            </span>
          </span>
          <div className="min-w-0">
            <h2
              id={id}
              className={`font-headline ${
                highlighted
                  ? 'text-title-sm text-[#0369A1]'
                  : 'text-headline-md text-on-surface'
              }`}
            >
              {title}
            </h2>
            {subtitle && (
              <p className="font-body text-body-sm text-on-surface-muted">
                {subtitle}
              </p>
            )}
        </div>
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </header>
  );
}

interface SegmentedToggleProps<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (val: T) => void;
  ariaLabel: string;
  size?: 'sm' | 'md';
  surface?: 'input' | 'white';
  fullWidthGrid?: boolean;
}

export function SegmentedToggle<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'sm',
  surface = 'input',
  fullWidthGrid = false,
}: SegmentedToggleProps<T>) {
  const bgClass = surface === 'white' ? 'bg-surface' : 'bg-surface-input';
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`${
        fullWidthGrid
          ? `grid grid-cols-${options.length} gap-1`
          : 'inline-flex'
      } p-0.5 rounded-full ${bgClass} border border-border shrink-0`}
      style={
        fullWidthGrid
          ? { gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }
          : undefined
      }
    >
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`${
              size === 'md' ? 'py-2 px-2.5 text-label-md' : 'py-1 px-3 text-label-sm'
            } rounded-full font-label whitespace-nowrap transition-all duration-150 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              active
                ? 'bg-primary-soft border border-primary text-on-primary-soft'
                : 'border border-transparent text-on-surface-muted hover:text-on-surface'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

interface ChipButtonProps {
  label: string;
  active: boolean;
  onClick: () => void;
  mono?: boolean;
  compact?: boolean;
  surface?: 'input' | 'white';
}

export function ChipButton({
  label,
  active,
  onClick,
  mono = false,
  compact = false,
  surface = 'input',
}: ChipButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`${compact ? 'px-2.5 py-1 text-label-sm' : 'px-3.5 py-1.5 text-label-sm'} ${
        mono ? 'font-mono text-mono-sm' : 'font-label'
      } rounded-full border transition-all duration-150 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary inline-flex items-center gap-1.5 ${
        active
          ? 'bg-primary-soft border-primary text-on-primary-soft font-semibold'
          : `${
              surface === 'white' ? 'bg-surface' : 'bg-surface-input'
            } border-border text-on-surface hover:border-primary/50`
      }`}
    >
      {active && (
        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
          check
        </span>
      )}
      <span>{label}</span>
    </button>
  );
}

interface ExtraNotesEditorProps {
  notes: string[];
  onChange: (notes: string[]) => void;
  addButtonLabel: string;
  placeholder: string;
  highlightedCard?: boolean;
  icon?: string;
}

export function ExtraNotesEditor({
  notes,
  onChange,
  addButtonLabel,
  placeholder,
  highlightedCard = false,
  icon = 'add',
}: ExtraNotesEditorProps) {
  const handleAdd = () => {
    onChange([...notes, '']);
  };

  const handleUpdate = (idx: number, val: string) => {
    const next = [...notes];
    next[idx] = val;
    onChange(next);
  };

  const handleRemove = (idx: number) => {
    onChange(notes.filter((_, i) => i !== idx));
  };

  return (
    <div className="flex flex-col gap-gutter-xs">
      {notes.length > 0 && (
        <div className="flex flex-col gap-gutter-xs">
          {notes.map((note, idx) => (
            <div key={idx} className="flex items-center gap-gutter-xs">
              <span className="text-primary font-bold" aria-hidden="true">
                •
              </span>
              <input
                type="text"
                value={note}
                onChange={(e) => handleUpdate(idx, e.target.value)}
                placeholder={placeholder}
                className={`flex-1 min-w-0 px-3 py-1.5 rounded-md border font-body text-body-sm text-on-surface placeholder:text-on-surface-muted/70 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none ${
                  highlightedCard
                    ? 'bg-surface/90 border-primary/25'
                    : 'bg-surface-input border-border'
                }`}
              />
              <button
                type="button"
                aria-label="Remove note"
                onClick={() => handleRemove(idx)}
                className="text-on-surface-muted hover:text-required p-1 transition duration-150"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={handleAdd}
        className="self-start inline-flex items-center gap-1 py-1 font-label text-label-md text-primary hover:opacity-80 transition-all duration-150 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          {icon}
        </span>
        <span>{addButtonLabel}</span>
      </button>
    </div>
  );
}
