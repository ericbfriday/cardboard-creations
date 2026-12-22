import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown, Download, Plus, Printer, Recycle, RotateCcw, Settings, SlidersHorizontal, Star, Upload, X } from 'lucide-react';
import { cx, plural } from '../lib/format';
import { activeFilterCount, type Filters, type MaterialMode } from '../lib/filters';
import { buildTiers, defaultLabels, materialCategories } from '../lib/data';
import { CHOMPSAW, MAKEDO, type MakerLabels } from '../types';
import { Button, MATERIAL_ICONS } from './ui';

/* ---- Segmented control: native radios under a chip strip ---- */

interface SegmentedProps<T extends string> {
  label: string;
  /** Keep the label for screen readers but drop the visible caption. */
  hideLabel?: boolean;
  name: string;
  options: ReadonlyArray<{ value: T; label: string; hint?: string }>;
  value: T;
  onChange: (next: T) => void;
}

export function Segmented<T extends string>({ label, hideLabel = false, name, options, value, onChange }: SegmentedProps<T>) {
  return (
    <fieldset className="min-w-0">
      <legend className={cx('eyebrow mb-1.5 text-ink-mute', hideLabel && 'sr-only')}>{label}</legend>
      <div className="inline-flex max-w-full flex-wrap rounded-[3px] border border-rule-strong bg-sheet p-[3px]">
        {options.map((o) => {
          const checked = o.value === value;
          return (
            <label key={o.value} className="relative block" title={o.hint}>
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                onChange={() => onChange(o.value)}
                className="peer sr-only"
              />
              <span
                className={cx(
                  'flex h-9 items-center rounded-[2px] px-3 text-[14px] leading-none transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-orange',
                  checked ? 'bg-draft text-white' : 'text-ink-soft hover:bg-well hover:text-ink',
                )}
              >
                {o.label}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** A toggle chip: native checkbox under a label, with a check mark so state is not colour-only. */
export function Chip({
  checked,
  onChange,
  label,
  icon,
  hint,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  icon?: ReactNode;
  hint?: string;
}) {
  return (
    <label className="relative block" title={hint}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        className={cx(
          'flex h-9 items-center gap-1.5 rounded-[3px] border px-3 text-[14px] leading-none transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-orange',
          checked ? 'border-draft bg-draft text-white' : 'border-rule-strong bg-sheet text-ink-soft hover:border-draft hover:text-draft',
        )}
      >
        {icon}
        {label}
        <Check className={cx('size-3.5', checked ? 'block' : 'hidden')} aria-hidden="true" />
      </span>
    </label>
  );
}

/* ---- Maker-label settings popover ---- */

function MakerSettings({ labels, onSave }: { labels: MakerLabels; onSave: (next: MakerLabels) => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<MakerLabels>(labels);
  const root = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const gear = useRef<HTMLButtonElement>(null);

  const close = (focus = true) => {
    setOpen(false);
    if (focus) gear.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) close(false);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open]);

  return (
    <div
      ref={root}
      className="relative"
      onKeyDown={(e) => {
        // Escape works whether focus is on the gear (it stays there after a click) or inside the panel.
        if (open && e.key === 'Escape') {
          e.preventDefault();
          close();
        }
      }}
    >
      <button
        ref={gear}
        type="button"
        className="flex size-9 items-center justify-center rounded-[3px] text-ink-mute hover:bg-well hover:text-ink"
        aria-label="Change maker labels"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          setDraft(labels);
          setOpen((o) => !o);
        }}
      >
        <Settings className="size-4" aria-hidden="true" />
      </button>
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-labelledby={`${panelId}-title`}
          className="quiet-scroll absolute right-0 top-full z-40 mt-2 max-h-[calc(100dvh-8rem)] w-[min(20rem,calc(100vw-2rem))] overflow-y-auto border border-rule-strong bg-sheet p-4 shadow-[var(--shadow-lift)]"
        >
          <div className="flex items-start justify-between gap-2">
            <h3 id={`${panelId}-title`} className="text-[16px]">
              Maker labels
            </h3>
            <button
              type="button"
              className="flex size-8 items-center justify-center text-ink-mute hover:bg-well hover:text-ink"
              aria-label="Close maker labels"
              onClick={() => close()}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-1 text-[13px] leading-[1.5] text-ink-mute">
            These labels appear on the Builder Fit filter and every card badge. The defaults are generic age ranges;
            swap in your own builders' names or ages, and reset to the defaults before sharing this device or an
            export with another family or classroom.
          </p>
          <div className="mt-3 space-y-3">
            <label className="block">
              <span className="mb-1 block text-[14px] font-medium">Solo maker</span>
              <input
                type="text"
                className="h-11 w-full rounded-[3px] border border-rule-strong bg-sheet px-3 text-[15px] text-ink"
                value={draft.soloMaker}
                maxLength={40}
                onChange={(e) => setDraft((d) => ({ ...d, soloMaker: e.target.value }))}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[14px] font-medium">Play-in / collab maker</span>
              <input
                type="text"
                className="h-11 w-full rounded-[3px] border border-rule-strong bg-sheet px-3 text-[15px] text-ink"
                value={draft.collabMaker}
                maxLength={40}
                onChange={(e) => setDraft((d) => ({ ...d, collabMaker: e.target.value }))}
              />
            </label>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button
              variant="dark"
              size="sm"
              onClick={() => {
                onSave(draft.soloMaker.trim() && draft.collabMaker.trim() ? { soloMaker: draft.soloMaker.trim(), collabMaker: draft.collabMaker.trim() } : defaultLabels);
                close();
              }}
            >
              Save labels
            </Button>
            <Button
              size="sm"
              onClick={() => {
                onSave(defaultLabels);
                close();
              }}
            >
              Reset to defaults
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---- The pinned filter bar ---- */

interface FilterBarProps {
  filters: Filters;
  onChange: (patch: Partial<Filters>) => void;
  labels: MakerLabels;
  onLabelsSave: (next: MakerLabels) => void;
  shown: number;
  total: number;
  onSpin: () => void;
}

export function FilterBar({ filters, onChange, labels, onLabelsSave, shown, total, onSpin }: FilterBarProps) {
  const [open, setOpen] = useState(false);
  const active = activeFilterCount(filters);
  const canSpin = shown > 0;
  const summary = `${shown} of ${total} ${plural(total, 'blueprint')}`;

  return (
    <div className="no-print sticky top-0 z-30 border-b border-rule bg-paper/95 backdrop-blur">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {/* Compact row on phones and tablets: the full bar is one tap away. */}
        <div className="flex items-center gap-2 py-2 lg:hidden">
          <Button
            variant="outline"
            size="sm"
            aria-expanded={open}
            aria-controls="filter-panel"
            onClick={() => setOpen((o) => !o)}
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            Filters{active > 0 ? <span className="rounded-[3px] bg-draft px-1.5 py-1 font-mono text-[12px] leading-none text-white">{active}</span> : null}
            <ChevronDown className={cx('size-4 transition-transform', open && 'rotate-180')} aria-hidden="true" />
          </Button>
          <p className="ml-auto text-[14px] text-ink-soft" aria-live="polite">
            {summary}
          </p>
          <Button variant="primary" size="sm" onClick={onSpin} disabled={!canSpin} aria-label="Spin the Recycling Bin" title="Spin the Recycling Bin">
            <Recycle className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <div id="filter-panel" className={cx('pb-3', open ? 'block' : 'hidden', 'lg:block')}>
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 pt-1 lg:pt-2">
            <fieldset className="min-w-0 flex-1 basis-[28rem]">
              <legend className="eyebrow mb-1.5 text-ink-mute">Recycling-bin materials</legend>
              <div className="flex flex-wrap items-center gap-2">
                {materialCategories.map((m) => (
                  <Chip
                    key={m}
                    checked={filters.materials.includes(m)}
                    onChange={(on) =>
                      onChange({ materials: on ? [...filters.materials, m] : filters.materials.filter((x) => x !== m) })
                    }
                    label={m}
                    icon={MATERIAL_ICONS[m]}
                  />
                ))}
                <Segmented<MaterialMode>
                  label="Matching"
                  hideLabel
                  name="material-mode"
                    value={filters.materialMode}
                    onChange={(materialMode) => onChange({ materialMode })}
                    options={[
                      { value: 'any', label: 'Any selected', hint: 'Show builds that use at least one selected material' },
                      { value: 'all', label: 'Have all', hint: 'Show builds that use every selected material' },
                    ]}
                  />
              </div>
            </fieldset>
            <Button variant="primary" onClick={onSpin} disabled={!canSpin} className="max-lg:hidden">
              <Recycle className="size-5" aria-hidden="true" />
              Spin the Recycling Bin
            </Button>
          </div>

          <div className="mt-3 flex flex-wrap items-start gap-x-6 gap-y-3">
            <Segmented
              label="Build time"
              name="build-time"
              value={filters.buildTime}
              onChange={(buildTime) => onChange({ buildTime })}
              options={[
                { value: 'all', label: 'All' },
                { value: buildTiers.quickBuild, label: buildTiers.quickBuild },
                { value: buildTiers.bigBuild, label: buildTiers.bigBuild },
              ]}
            />
            <div className="flex items-end gap-1">
              <Segmented
                label="Age & builder fit"
                name="builder-fit"
                value={filters.builder}
                onChange={(builder) => onChange({ builder })}
                options={[
                  { value: 'all', label: 'All' },
                  { value: 'solo', label: labels.soloMaker },
                  { value: 'collab', label: labels.collabMaker },
                ]}
              />
              <MakerSettings labels={labels} onSave={onLabelsSave} />
            </div>
            <Segmented
              label="Tools"
              name="tools"
              value={filters.tools}
              onChange={(tools) => onChange({ tools })}
              options={[
                { value: 'all', label: 'All Tools' },
                { value: 'makedo', label: MAKEDO, hint: 'Builds that use only the Makedo Safe-Saw' },
                { value: 'chompsaw', label: CHOMPSAW, hint: 'Builds that use only the ChompSaw' },
                { value: 'both', label: 'Both / Combined', hint: 'Builds that combine both tools' },
              ]}
            />
            <fieldset className="min-w-0">
              <legend className="eyebrow mb-1.5 text-ink-mute">3D printer</legend>
              <div className="flex h-9 items-center rounded-[3px] border border-rule-strong bg-sheet">
                <label className="relative flex h-full cursor-pointer items-center gap-2 pl-3 pr-3 text-[14px]">
                  <input
                    type="checkbox"
                    role="switch"
                    checked={filters.printer}
                    onChange={(e) => onChange({ printer: e.target.checked })}
                    aria-describedby="printer-hint"
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className="relative h-5 w-10 rounded-[3px] bg-rule-strong transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-orange peer-checked:bg-teal after:absolute after:left-[3px] after:top-[3px] after:size-[14px] after:rounded-[2px] after:bg-white after:transition-transform peer-checked:after:translate-x-5"
                  />
                  <span className="font-medium text-ink">{filters.printer ? 'Available' : 'None'}</span>
                </label>
                <span id="printer-hint" className="sr-only">
                  When a printer is available, builds that use printed hinges or brackets move to the front and their
                  badges light up. Otherwise the badges are dimmed.
                </span>
              </div>
            </fieldset>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---- Results and deck utilities, under the pinned bar ---- */

interface ResultsBarProps {
  shown: number;
  total: number;
  hasFilters: boolean;
  starredOnly: boolean;
  starredCount: number;
  onReset: () => void;
  onToggleStarred: () => void;
  onAddCard: () => void;
  onExport: () => void;
  onImportFile: (file: File) => void;
  onPrint: () => void;
}

export function ResultsBar({
  shown,
  total,
  hasFilters,
  starredOnly,
  starredCount,
  onReset,
  onToggleStarred,
  onAddCard,
  onExport,
  onImportFile,
  onPrint,
}: ResultsBarProps) {
  const file = useRef<HTMLInputElement>(null);
  // Below md the print/export/import tools fold away so the first card stays near the top.
  const [more, setMore] = useState(false);
  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <p className="mr-auto text-[15px] text-ink-soft">
        {/* Phones and tablets already carry this count in the compact filter row. */}
        <span className="hidden lg:inline">
          <span className="font-mono font-semibold text-ink">{shown}</span> of {total} {plural(total, 'blueprint')}
          {starredOnly && starredCount > 0 ? ' · ' : ''}
        </span>
        {starredOnly && starredCount > 0 ? <span className="text-ink-mute">starred only</span> : null}
      </p>
      <Button variant={starredOnly ? 'dark' : 'outline'} size="sm" onClick={onToggleStarred} aria-pressed={starredOnly}>
        <Star className={cx('size-4', starredOnly && 'fill-amber stroke-amber')} aria-hidden="true" />
        Starred{starredCount > 0 ? <span className="font-mono text-[12px] opacity-80">{starredCount}</span> : null}
      </Button>
      {hasFilters ? (
        <Button variant="ghost" size="sm" onClick={onReset}>
          <RotateCcw className="size-4" aria-hidden="true" />
          Reset filters
        </Button>
      ) : null}
      <Button variant="dark" size="sm" onClick={onAddCard}>
        <Plus className="size-4" aria-hidden="true" />
        Add custom card
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="md:hidden"
        aria-expanded={more}
        aria-controls="deck-utilities"
        onClick={() => setMore((m) => !m)}
      >
        <ChevronDown className={cx('size-4 transition-transform', more && 'rotate-180')} aria-hidden="true" />
        Share &amp; print
      </Button>
      <div id="deck-utilities" className={cx('w-full md:contents', more ? 'block' : 'hidden')}>
        <div className="flex flex-wrap gap-2 md:contents">
          <Button variant="outline" size="sm" onClick={onPrint} disabled={shown === 0} title="Print the filtered deck on US Letter">
            <Printer className="size-4" aria-hidden="true" />
            Print deck
          </Button>
          <Button variant="outline" size="sm" onClick={onExport}>
            <Download className="size-4" aria-hidden="true" />
            Export JSON
          </Button>
          <Button variant="outline" size="sm" onClick={() => file.current?.click()}>
            <Upload className="size-4" aria-hidden="true" />
            Import JSON
          </Button>
        </div>
      </div>
      <input
        ref={file}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onImportFile(f);
          e.target.value = '';
        }}
      />
    </div>
  );
}
