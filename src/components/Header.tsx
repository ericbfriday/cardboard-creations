import type { CSSProperties } from 'react';
import { Sheet } from './blueprint/kit';
import { AFrameShapes } from './blueprint/motifs/aFrame';
import { cx } from '../lib/format';
import type { Tab } from '../hooks/useHashRoute';

const TABS: ReadonlyArray<{ tab: Tab; label: string; short: string }> = [
  { tab: 'deck', label: 'Blueprint Deck', short: 'Deck' },
  { tab: 'library', label: '3D-Print Library', short: '3D Prints' },
  { tab: 'tools', label: 'Tools & Joinery', short: 'Tools' },
  { tab: 'blocks', label: 'Modular Blocks', short: 'Blocks' },
];

interface HeaderProps {
  tab: Tab;
  blueprintCount: number;
  printableCount: number;
  blockCount: number;
}

/** The drafting-blue band: title, a sample drawing pinned to it, and the view tabs. */
export function Header({ tab, blueprintCount, printableCount, blockCount }: HeaderProps) {
  return (
    <header className="no-print pegboard-light relative overflow-hidden border-b-4 border-orange bg-draft text-white">
      <div className="mx-auto flex max-w-[1360px] items-end justify-between gap-8 px-4 pb-4 pt-6 sm:px-6 lg:px-8">
        <div className="max-w-[46rem]">
          <p className="eyebrow text-white/80">
            Recycling-bin engineering · {blueprintCount} blueprints · {printableCount} printables · {blockCount} block templates
          </p>
          <h1 className="mt-3 text-[32px] leading-[1.08] tracking-[-0.02em] text-white sm:text-[40px]">
            The Cardboard Engineering <span className="text-amber">Blueprint Generator</span>
          </h1>
          <p className="mt-3 max-w-[58ch] text-[16px] leading-[1.55] text-white/85">
            Kid-safe builds from shipping boxes, paper towel tubes and egg cartons — cut with the Makedo Safe-Saw and
            the ChompShop ChompSaw.
          </p>
        </div>

        {/* A sample card pinned to the band, drawn white on blue like a true cyanotype. */}
        <figure
          aria-hidden="true"
          className="hidden w-[360px] shrink-0 translate-y-3 border border-white/40 bg-[#1F4279] text-white xl:block"
          style={{ '--sheet-bg': '#1F4279', '--wash': '#FFFFFF', '--wash-opacity': '0.13' } as CSSProperties}
        >
          <Sheet viewBox="0 0 320 200" title="">
            <AFrameShapes />
          </Sheet>
          <figcaption className="eyebrow flex justify-between border-t border-white/40 px-3 py-1.5 text-white/80">
            <span>BP-007 · A-Frame Reading Nook Fort</span>
            <span>N.T.S.</span>
          </figcaption>
        </figure>
      </div>

      <nav aria-label="Views" className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <ul className="flex gap-1 sm:gap-2">
          {TABS.map(({ tab: t, label, short }) => {
            const current = t === tab;
            return (
              <li key={t}>
                <a
                  href={t === 'deck' ? '#' : `#${t}`}
                  aria-current={current ? 'page' : undefined}
                  className={cx(
                    'flex h-12 items-center whitespace-nowrap rounded-t-[3px] border-b-[3px] px-1.5 text-[14px] font-medium tracking-[0.02em] transition-colors sm:px-3 sm:text-[15px]',
                    current
                      ? 'border-orange bg-[#1F4279] text-white'
                      : 'border-transparent text-white/80 hover:border-white/50 hover:text-white',
                  )}
                >
                  {/* Short names keep all four tabs on one row at phone widths. */}
                  <span className="sm:hidden">{short}</span>
                  <span className="hidden sm:inline">{label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
