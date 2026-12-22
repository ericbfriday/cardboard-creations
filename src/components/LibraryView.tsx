import { useMemo, useState } from 'react';
import { blueprintsUsing, printables } from '../lib/data';
import { plural } from '../lib/format';
import type { Blueprint } from '../types';
import { Rich } from '../lib/richText';
import { PRINTABLE_ICON, PrintableIcon } from './blueprint/printableIcons';
import { ArrowOut, ButtonLink, ECOSYSTEM_VARIANT, Pill } from './ui';
import { Segmented } from './FilterBar';

const ALL = 'All ecosystems';
const ECOSYSTEMS = ['Makedo', 'ChompSaw', 'Community Remix'] as const;

export function LibraryView({ blueprints }: { blueprints: Blueprint[] }) {
  const [ecosystem, setEcosystem] = useState<string>(ALL);
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const p of printables) c[p.ecosystem] = (c[p.ecosystem] ?? 0) + 1;
    return c;
  }, []);
  const shown = ecosystem === ALL ? printables : printables.filter((p) => p.ecosystem === ecosystem);

  return (
    <section aria-labelledby="library-heading" className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8">
      <p className="eyebrow text-ink-mute">3D-print library</p>
      <h2 id="library-heading" className="mt-2 text-[28px] leading-[1.15] tracking-[-0.02em] sm:text-[32px]">
        3D-Printable Accessories Library
      </h2>
      <p className="mt-2 max-w-[64ch] text-[16px] leading-[1.55] text-ink-soft">
        {printables.length} verified free models from Makedo, ChompShop and community remixes, each linked back to the
        blueprints that use it. Licences differ between the originals and their mirrors, so check a listing before you
        print or republish. Part icons are schematic silhouettes, not the print files.
      </p>

      <div className="mt-5">
        <Segmented
          label="Filter by ecosystem"
          name="library-ecosystem"
          value={ecosystem}
          onChange={setEcosystem}
          options={[
            { value: ALL, label: `All (${printables.length})` },
            ...ECOSYSTEMS.map((e) => ({ value: e, label: `${e} (${counts[e] ?? 0})` })),
          ]}
        />
      </div>

      <p className="mt-3 text-[14px] text-ink-mute" aria-live="polite">
        Showing {shown.length} of {printables.length} {plural(printables.length, 'model')}
      </p>

      <ul className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((p) => {
          const used = blueprintsUsing(p.id, blueprints);
          return (
            <li key={p.id} className="min-w-0 border border-rule-strong bg-sheet shadow-[var(--shadow-sheet)]">
              {/* The part, hung on the pegboard */}
              <div className="pegboard flex items-center gap-4 border-b border-rule-strong px-4 py-3">
                <span className="flex size-16 shrink-0 items-center justify-center border border-rule-strong bg-paper text-draft">
                  <PrintableIcon kind={PRINTABLE_ICON[p.id] ?? 'plate'} className="h-12 w-12" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-[18px] leading-[1.2]">{p.name}</h3>
                  <p className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <Pill variant={ECOSYSTEM_VARIANT[p.ecosystem] ?? 'neutral'}>{p.ecosystem}</Pill>
                    <span className="text-[13px] leading-[1.4] text-ink-mute">
                      {p.creator} · {p.platform}
                    </span>
                  </p>
                </div>
              </div>
              <div className="space-y-4 p-4">
                <p className="text-[15px] leading-[1.55]">{p.summary}</p>
                <dl className="grid gap-x-4 gap-y-2 text-[14px] leading-[1.5] sm:grid-cols-[auto_1fr]">
                  <dt className="eyebrow pt-0.5 text-ink-mute">Hardware</dt>
                  <dd>
                    <Rich text={p.hardware} />
                  </dd>
                  <dt className="eyebrow pt-0.5 text-ink-mute">License</dt>
                  <dd>{p.license}</dd>
                  <dt className="eyebrow pt-0.5 text-ink-mute">Print tip</dt>
                  <dd>
                    <Rich text={p.printTips} />
                  </dd>
                </dl>
                <div className="flex flex-wrap gap-2">
                  <ButtonLink href={p.url} target="_blank" rel="noopener noreferrer" variant="dark" size="sm">
                    <span className="max-w-[14rem] truncate">Download from {p.platform}</span>
                    <ArrowOut />
                  </ButtonLink>
                  {p.hubUrl !== p.url ? (
                    <ButtonLink href={p.hubUrl} target="_blank" rel="noopener noreferrer" variant="outline" size="sm">
                      Hub page <ArrowOut />
                    </ButtonLink>
                  ) : null}
                </div>
                <div className="border-t border-rule pt-3">
                  <h4 className="eyebrow text-ink-mute">Used in these blueprints</h4>
                  {used.length > 0 ? (
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {used.map((bp) => (
                        <li key={bp.id}>
                          <a
                            href={`#${bp.id}`}
                            className="inline-flex items-center gap-1.5 rounded-[3px] border border-rule-strong bg-paper px-2 py-1.5 text-[12px] leading-none text-draft hover:border-draft hover:bg-draft hover:text-white"
                          >
                            <span className="font-mono">{bp.code}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-sans">{bp.title}</span>
                            {bp.custom ? <span className="eyebrow text-[9.5px]">custom</span> : null}
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1.5 text-[14px] text-ink-mute">Not linked to a starter blueprint.</p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
