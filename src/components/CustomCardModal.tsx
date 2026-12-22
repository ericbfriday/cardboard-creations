import { useEffect, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { buildTiers, joineryGuide, materialCategories, printables, starterBlueprints, toolNames, tools } from '../lib/data';
import { newCardId, sanitizeBlueprint } from '../lib/custom';
import { cx } from '../lib/format';
import { CHOMPSAW, MAKEDO, MOTIFS, type AgeFit, type Blueprint, type SvgMotif } from '../types';
import { BlueprintDrawing } from './blueprint/BlueprintDrawing';
import { Button, ChompGlyph, MATERIAL_ICONS, SawGlyph, SectionLabel } from './ui';
import { Chip } from './FilterBar';

const JOINT_SUGGESTIONS = [...new Set([...starterBlueprints.flatMap((b) => b.jointTips.map((j) => j.type)), ...joineryGuide.map((j) => j.name)])];
const TOOL_ICONS: Record<string, ReactNode> = { [MAKEDO]: <SawGlyph className="text-[15px]" />, [CHOMPSAW]: <ChompGlyph className="text-[15px]" /> };

interface FormState {
  title: string;
  tagline: string;
  materials: string[];
  bigBuild: boolean;
  minutes: string;
  fit: AgeFit;
  tools: string[];
  thicknessNote: string;
  steps: string[];
  joints: Array<{ type: string; tip: string }>;
  safetyNote: string;
  printableIds: string[];
  motif: SvgMotif;
}

const EMPTY: FormState = {
  title: '',
  tagline: '',
  materials: [],
  bigBuild: false,
  minutes: '15',
  fit: 'solo',
  tools: [],
  thicknessNote: '',
  steps: ['', '', ''],
  joints: [
    { type: '', tip: '' },
    { type: '', tip: '' },
  ],
  safetyNote: '',
  printableIds: [],
  motif: 'custom',
};

type Errors = Partial<Record<'title' | 'materials' | 'tools' | 'steps' | 'joint' | 'minutes', string>>;

const INPUT =
  'w-full rounded-[3px] border border-rule-strong bg-sheet px-3 text-[15px] leading-[1.4] text-ink placeholder:text-ink-mute focus-visible:outline-draft';
const INVALID = 'border-orange';

function Field({ label, htmlFor, error, hint, children }: { label: string; htmlFor: string; error?: string; hint?: string; children: ReactNode }) {
  const errorId = `${htmlFor}-error`;
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[14px] font-medium">
        {label}
      </label>
      {children}
      {hint ? <p className="mt-1.5 text-[13px] leading-[1.5] text-ink-mute">{hint}</p> : null}
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 flex items-center gap-1.5 text-[14px] font-medium text-orange-ink">
          {error}
        </p>
      ) : null}
    </div>
  );
}

interface CustomCardModalProps {
  onClose: () => void;
  onSave: (card: Blueprint) => void;
}

/** "Add custom card": a native modal dialog. Everything is labelled; errors are announced and never colour-only. */
export function CustomCardModal({ onClose, onSave }: CustomCardModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const touched = useRef({ minutes: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    el.showModal();
    titleRef.current?.focus();
    return () => {
      el.close();
      if (opener.current?.isConnected) opener.current.focus();
    };
  }, []);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => (key in e ? { ...e, [key]: undefined } : e));
  };

  const guardrailNote = tools.filter((t) => form.tools.includes(t.name)).map((t) => t.thicknessLimit).join(' ');

  const submit = () => {
    const next: Errors = {};
    if (!form.title.trim()) next.title = 'Give the build a name.';
    if (form.materials.length === 0) next.materials = 'Pick at least one material.';
    if (form.tools.length === 0) next.tools = 'Pick at least one tool.';
    const emptyStep = form.steps.findIndex((s) => !s.trim());
    if (emptyStep !== -1) next.steps = `Step ${emptyStep + 1} of the cut list is empty.`;
    if (!form.joints[0].type.trim() || !form.joints[0].tip.trim()) next.joint = 'Name the first joint and describe how it goes together.';
    const minutes = Number(form.minutes);
    if (form.minutes.trim() !== '' && (!Number.isFinite(minutes) || minutes < 1 || minutes > 1440)) next.minutes = 'Use a number from 1 to 1440.';
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      document.getElementById(`field-${first}`)?.focus();
      return;
    }
    const card = sanitizeBlueprint({
      id: newCardId(),
      title: form.title,
      tagline: form.tagline,
      materials: form.materials,
      buildTimeTier: form.bigBuild ? buildTiers.bigBuild : buildTiers.quickBuild,
      estimatedMinutes: form.minutes,
      ageFit: form.fit,
      recommendedTools: form.tools,
      thicknessNote: form.thicknessNote,
      svgMotif: form.motif,
      threeStepCutList: form.steps,
      jointTips: form.joints.filter((j) => j.tip.trim()),
      printableIds: form.printableIds,
      safetyNote: form.safetyNote.trim() || (guardrailNote ? `Guardrail for the tools you picked: ${guardrailNote}` : ''),
    });
    if (!card) {
      setErrors({ title: 'The card is missing something essential - check the fields above.' });
      return;
    }
    onSave(card);
  };

  const errorCount = Object.values(errors).filter(Boolean).length;

  return (
    <dialog
      ref={ref}
      aria-labelledby="custom-title"
      className="sheet quiet-scroll fixed inset-0 m-auto h-[min(52rem,calc(100dvh-2rem))] w-[min(56rem,calc(100vw-1rem))] max-w-none overflow-y-auto sm:w-[min(56rem,calc(100vw-2rem))]"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="flex min-h-full flex-col">
        <header className="flex items-start justify-between gap-3 border-b-2 border-draft px-5 py-4 sm:px-8">
          <div>
            <p className="eyebrow text-ink-mute">Custom card · saved on this device</p>
            <h2 id="custom-title" className="mt-1 text-[24px] leading-[1.15] tracking-[-0.01em]">
              Log a recycling-bin invention
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close without saving"
            className="flex size-11 shrink-0 items-center justify-center rounded-[3px] border border-rule-strong bg-sheet text-ink-soft hover:border-draft hover:text-draft"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 space-y-8 px-5 py-6 sm:px-8">
          {errorCount > 0 ? (
            <div role="alert" className="border-2 border-orange bg-orange-soft px-4 py-3 text-[15px] text-ink">
              <p className="font-semibold">{errorCount === 1 ? 'One field needs attention' : `${errorCount} fields need attention`}:</p>
              <ul className="mt-1 list-disc pl-5">
                {Object.values(errors).filter(Boolean).map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          ) : null}

          <section aria-labelledby="custom-basics">
            <SectionLabel id="custom-basics" as="h3">
              The build
            </SectionLabel>
            <div className="mt-4 grid gap-5 md:grid-cols-2">
              <Field label="Title" htmlFor="field-title" error={errors.title}>
                <input
                  id="field-title"
                  ref={titleRef}
                  type="text"
                  maxLength={120}
                  value={form.title}
                  onChange={(e) => set('title', e.target.value)}
                  aria-invalid={errors.title ? true : undefined}
                  aria-describedby={errors.title ? 'field-title-error' : undefined}
                  className={cx(INPUT, 'h-11', errors.title && INVALID)}
                  placeholder="Tube Ramp Tower"
                />
              </Field>
              <div>
                <label htmlFor="field-tagline" className="mb-1.5 block text-[14px] font-medium">
                  Tagline <span className="font-normal text-ink-mute">(optional)</span>
                </label>
                <input
                  id="field-tagline"
                  type="text"
                  maxLength={240}
                  value={form.tagline}
                  onChange={(e) => set('tagline', e.target.value)}
                  className={cx(INPUT, 'h-11')}
                  placeholder="One line on what it does"
                />
              </div>
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <fieldset>
                <legend className="mb-1.5 text-[14px] font-medium">Recycling-bin materials</legend>
                <div className="flex flex-wrap gap-2">
                  {materialCategories.map((m) => (
                    <Chip
                      key={m}
                      checked={form.materials.includes(m)}
                      onChange={(on) => set('materials', on ? [...form.materials, m] : form.materials.filter((x) => x !== m))}
                      label={m}
                      icon={MATERIAL_ICONS[m]}
                    />
                  ))}
                </div>
                {errors.materials ? (
                  <p role="alert" className="mt-1.5 text-[14px] font-medium text-orange-ink">
                    {errors.materials}
                  </p>
                ) : null}
              </fieldset>
              <fieldset>
                <legend className="mb-1.5 text-[14px] font-medium">Recommended tools</legend>
                <div className="flex flex-wrap gap-2">
                  {toolNames.map((t) => (
                    <Chip
                      key={t}
                      checked={form.tools.includes(t)}
                      onChange={(on) => set('tools', on ? [...form.tools, t] : form.tools.filter((x) => x !== t))}
                      label={t}
                      icon={TOOL_ICONS[t]}
                    />
                  ))}
                </div>
                {errors.tools ? (
                  <p role="alert" className="mt-1.5 text-[14px] font-medium text-orange-ink">
                    {errors.tools}
                  </p>
                ) : null}
              </fieldset>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              <fieldset>
                <legend className="mb-1.5 text-[14px] font-medium">Build time tier</legend>
                <div className="inline-flex rounded-[3px] border border-rule-strong bg-sheet p-[3px]">
                  {[false, true].map((big) => {
                    const label = big ? buildTiers.bigBuild : buildTiers.quickBuild;
                    const checked = form.bigBuild === big;
                    return (
                      <label key={label} className="relative">
                        <input
                          type="radio"
                          name="custom-tier"
                          value={label}
                          checked={checked}
                          onChange={() => {
                            set('bigBuild', big);
                            if (!touched.current.minutes) set('minutes', big ? '120' : '15');
                          }}
                          className="peer sr-only"
                        />
                        <span className={cx('flex h-9 items-center rounded-[2px] px-3 text-[14px] leading-none transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-orange', checked ? 'bg-draft text-white' : 'text-ink-soft hover:bg-well hover:text-ink')}>
                          {label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <Field label="Estimated minutes" htmlFor="field-minutes" error={errors.minutes}>
                <input
                  id="field-minutes"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={1440}
                  step={5}
                  value={form.minutes}
                  onChange={(e) => {
                    touched.current.minutes = true;
                    set('minutes', e.target.value);
                  }}
                  aria-invalid={errors.minutes ? true : undefined}
                  aria-describedby={errors.minutes ? 'field-minutes-error' : undefined}
                  className={cx(INPUT, 'h-11 font-mono', errors.minutes && INVALID)}
                />
              </Field>
              <fieldset>
                <legend className="mb-1.5 text-[14px] font-medium">Builder fit</legend>
                <div className="inline-flex rounded-[3px] border border-rule-strong bg-sheet p-[3px]">
                  {(['solo', 'collab'] as const).map((fit) => {
                    const checked = form.fit === fit;
                    return (
                      <label key={fit} className="relative">
                        <input type="radio" name="custom-fit" checked={checked} onChange={() => set('fit', fit)} className="peer sr-only" />
                        <span className={cx('flex h-9 items-center rounded-[2px] px-3 text-[14px] leading-none transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-orange', checked ? 'bg-draft text-white' : 'text-ink-soft hover:bg-well hover:text-ink')}>
                          {fit === 'solo' ? 'Solo' : 'Play-in / collab'}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </div>
          </section>

          <section aria-labelledby="custom-cut">
            <SectionLabel id="custom-cut" as="h3">
              3-step cut list
            </SectionLabel>
            <p id="custom-cut-help" className="mt-2 text-[14px] text-ink-mute">
              Write each step the way the deck does: say what to cut, how big, and which tool or guide makes the cut.
            </p>
            <ol className="mt-4 space-y-4">
              {form.steps.map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-draft font-mono text-[12px] font-semibold text-draft">
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    <label htmlFor={`field-step-${i}`} className="sr-only">
                      Cut list step {i + 1}
                    </label>
                    <textarea
                      id={`field-step-${i}`}
                      rows={2}
                      maxLength={600}
                      value={s}
                      onChange={(e) => set('steps', form.steps.map((x, k) => (k === i ? e.target.value : x)))}
                      aria-describedby={errors.steps ? 'custom-cut-help' : undefined}
                      aria-invalid={errors.steps ? true : undefined}
                      className={cx(INPUT, 'min-h-[4.5rem] resize-y py-2', errors.steps && INVALID)}
                      placeholder={i === 0 ? 'Cut a 12 × 16 in panel from a shipping box.' : ''}
                    />
                  </div>
                </li>
              ))}
            </ol>
            {errors.steps ? (
              <p role="alert" className="mt-2 text-[14px] font-medium text-orange-ink">
                {errors.steps}
              </p>
            ) : null}
          </section>

          <section aria-labelledby="custom-joints">
            <SectionLabel id="custom-joints" as="h3">
              Structural joints
            </SectionLabel>
            <datalist id="joint-types">
              {JOINT_SUGGESTIONS.map((j) => (
                <option key={j} value={j} />
              ))}
            </datalist>
            <div className="mt-4 space-y-4">
              {form.joints.map((j, i) => (
                <div key={i} className="grid gap-4 border border-rule bg-paper p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                  <div>
                    <label htmlFor={`field-joint-type-${i}`} className="mb-1.5 block text-[14px] font-medium">
                      Joint type {i === 0 ? '' : <span className="font-normal text-ink-mute">(second is optional)</span>}
                    </label>
                    <input
                      id={`field-joint-type-${i}`}
                      type="text"
                      list="joint-types"
                      maxLength={60}
                      value={j.type}
                      onChange={(e) => set('joints', form.joints.map((x, k) => (k === i ? { ...x, type: e.target.value } : x)))}
                      aria-invalid={i === 0 && errors.joint ? true : undefined}
                      aria-describedby={i === 0 && errors.joint ? 'field-joint-error' : undefined}
                      className={cx(INPUT, 'h-11', i === 0 && errors.joint && INVALID)}
                      placeholder="Tab & Slot"
                    />
                  </div>
                  <div>
                    <label htmlFor={`field-joint-tip-${i}`} className="mb-1.5 block text-[14px] font-medium">
                      How it goes together
                    </label>
                    <textarea
                      id={`field-joint-tip-${i}`}
                      rows={2}
                      maxLength={600}
                      value={j.tip}
                      onChange={(e) => set('joints', form.joints.map((x, k) => (k === i ? { ...x, tip: e.target.value } : x)))}
                      aria-invalid={i === 0 && errors.joint ? true : undefined}
                      className={cx(INPUT, 'min-h-[4.5rem] resize-y py-2', i === 0 && errors.joint && INVALID)}
                      placeholder={i === 0 ? 'Leave tabs on the roof panels that drop into slots on the gables.' : ''}
                    />
                  </div>
                </div>
              ))}
            </div>
            {errors.joint ? (
              <p id="field-joint-error" role="alert" className="mt-2 text-[14px] font-medium text-orange-ink">
                {errors.joint}
              </p>
            ) : null}
          </section>

          <section aria-labelledby="custom-notes">
            <SectionLabel id="custom-notes" as="h3">
              Guardrail and safety
            </SectionLabel>
            <div className="mt-4 grid gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="field-thickness" className="mb-1.5 block text-[14px] font-medium">
                  Cardboard thickness note <span className="font-normal text-ink-mute">(optional)</span>
                </label>
                <textarea
                  id="field-thickness"
                  rows={3}
                  maxLength={600}
                  value={form.thicknessNote}
                  onChange={(e) => set('thicknessNote', e.target.value)}
                  className={cx(INPUT, 'min-h-[5rem] resize-y py-2')}
                  placeholder="Single-wall cardboard 3 mm or thinner for the ChompSaw; double-wall flaps go to the Safe-Saw."
                />
              </div>
              <div>
                <label htmlFor="field-safety" className="mb-1.5 block text-[14px] font-medium">
                  Safety note <span className="font-normal text-ink-mute">(optional)</span>
                </label>
                <textarea
                  id="field-safety"
                  rows={3}
                  maxLength={900}
                  value={form.safetyNote}
                  onChange={(e) => set('safetyNote', e.target.value)}
                  aria-describedby="field-safety-hint"
                  className={cx(INPUT, 'min-h-[5rem] resize-y py-2')}
                />
                <p id="field-safety-hint" className="mt-1.5 text-[13px] leading-[1.5] text-ink-mute">
                  {form.safetyNote.trim() || !guardrailNote
                    ? 'Left blank, the note is built from the thickness guardrails of the tools you pick.'
                    : `Left blank, the card will read: "Guardrail for the tools you picked: ${guardrailNote}"`}
                </p>
              </div>
            </div>
          </section>

          <section aria-labelledby="custom-printables">
            <SectionLabel id="custom-printables" as="h3">
              Linked 3D printables <span className="font-sans normal-case tracking-normal text-ink-mute">(optional)</span>
            </SectionLabel>
            <div className="mt-4 flex flex-wrap gap-2">
              {printables.map((p) => (
                <Chip
                  key={p.id}
                  checked={form.printableIds.includes(p.id)}
                  onChange={(on) => set('printableIds', on ? [...form.printableIds, p.id] : form.printableIds.filter((x) => x !== p.id))}
                  label={p.name}
                />
              ))}
            </div>
          </section>

          <section aria-labelledby="custom-motif">
            <SectionLabel id="custom-motif" as="h3">
              Thumbnail sketch
            </SectionLabel>
            <p className="mt-2 text-[14px] text-ink-mute">Pick the drawing that looks closest, or keep the materials sketch.</p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" role="radiogroup" aria-labelledby="custom-motif">
              {MOTIFS.map((m) => {
                const checked = form.motif === m;
                return (
                  <label key={m} className="relative block">
                    <input type="radio" name="custom-motif" value={m} checked={checked} onChange={() => set('motif', m)} className="peer sr-only" />
                    <span className={cx('block border bg-paper transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-orange', checked ? 'border-draft shadow-[2px_2px_0_0_var(--color-draft)]' : 'border-rule-strong hover:border-draft')}>
                      <BlueprintDrawing motif={m} />
                      <span className="eyebrow block border-t border-rule px-2 py-1.5 leading-tight text-ink-soft">{m}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        <footer className="no-print sticky bottom-0 flex flex-wrap items-center justify-end gap-2 border-t-2 border-draft bg-sheet px-5 py-3 sm:px-8">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submit}>
            Save card
          </Button>
        </footer>
      </div>
    </dialog>
  );
}
