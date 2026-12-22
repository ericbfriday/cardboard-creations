import { Recycle, RotateCcw } from 'lucide-react';
import { Cut, Face, Sheet } from './blueprint/kit';
import { activeFilterCount, type Filters } from '../lib/filters';
import type { Blueprint, MakerLabels } from '../types';
import { BlueprintCard } from './BlueprintCard';
import { Button } from './ui';
import { FilterBar, ResultsBar } from './FilterBar';

interface DeckViewProps {
  cards: Blueprint[];
  all: Blueprint[];
  filters: Filters;
  onFilter: (patch: Partial<Filters>) => void;
  labels: MakerLabels;
  onLabelsSave: (next: MakerLabels) => void;
  starred: ReadonlySet<string>;
  onToggleStar: (id: string) => void;
  onSpin: () => void;
  onReset: () => void;
  onToggleStarred: () => void;
  onAddCard: () => void;
  onExport: () => void;
  onImportFile: (file: File) => void;
  onPrint: () => void;
}

/** An empty recycling bin with one rolled-up drawing left inside. */
function EmptyBin() {
  return (
    <Sheet viewBox="0 0 200 120" title="" className="mx-auto w-[200px]">
      <Face d="M62 52h76l-8 58H70z" />
      <Cut d="M62 52h76l-8 58H70zM56 46h88v6H56zM88 40h24v6H88" />
      <Cut d="M84 52 108 18m-16 0h22" strokeDasharray="5 3.5" />
      <Cut d="M78 66v34M100 66v34M122 66v34" strokeDasharray="2.5 2.5" strokeWidth={1} />
    </Sheet>
  );
}

export function DeckView({
  cards,
  all,
  filters,
  onFilter,
  labels,
  onLabelsSave,
  starred,
  onToggleStar,
  onSpin,
  onReset,
  onToggleStarred,
  onAddCard,
  onExport,
  onImportFile,
  onPrint,
}: DeckViewProps) {
  const hasFilters = activeFilterCount(filters) > 0;
  const starredCount = all.filter((b) => starred.has(b.id)).length;
  const starredOnlyEmpty = filters.starred && starredCount === 0;

  return (
    <section aria-labelledby="deck-heading">
      <h2 id="deck-heading" className="sr-only">
        Blueprint deck
      </h2>
      <FilterBar
        filters={filters}
        onChange={onFilter}
        labels={labels}
        onLabelsSave={onLabelsSave}
        shown={cards.length}
        total={all.length}
        onSpin={onSpin}
      />
      <div className="mx-auto max-w-[1360px] px-4 py-4 sm:px-6 lg:px-8">
        <p className="print-only border-b-2 border-draft pb-2 font-mono text-[10pt] leading-[1.5] text-ink">
          THE CARDBOARD ENGINEERING BLUEPRINT GENERATOR · DECK · {cards.length} of {all.length} blueprints · N.T.S.
        </p>
        <ResultsBar
          shown={cards.length}
          total={all.length}
          hasFilters={hasFilters}
          starredOnly={filters.starred}
          starredCount={starredCount}
          onReset={onReset}
          onToggleStarred={onToggleStarred}
          onAddCard={onAddCard}
          onExport={onExport}
          onImportFile={onImportFile}
          onPrint={onPrint}
        />
        {cards.length > 0 ? (
          <ul className="deck-grid mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {cards.map((bp) => (
              <li key={bp.id} className="min-w-0">
                <BlueprintCard
                  bp={bp}
                  labels={labels}
                  starred={starred.has(bp.id)}
                  onToggleStar={() => onToggleStar(bp.id)}
                  printer={filters.printer}
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4 border border-dashed border-rule-strong bg-paper px-6 py-12 text-center">
            <div className="text-draft">
              <EmptyBin />
            </div>
            <h3 className="mt-6 text-[24px] leading-[1.2] tracking-[-0.01em]">
              {starredOnlyEmpty ? 'Nothing starred yet' : 'No blueprints match that exact bin'}
            </h3>
            <p className="mx-auto mt-2 max-w-[52ch] text-[16px] leading-[1.55] text-ink-soft">
              {starredOnlyEmpty
                ? 'Tap the star on any card to keep it in this list. Stars are saved on this device.'
                : "Try removing a material or clicking 'Any selected'."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {hasFilters ? (
                <Button variant="dark" onClick={onReset}>
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Reset filters
                </Button>
              ) : null}
              <Button
                onClick={() => {
                  onReset();
                  onSpin();
                }}
                disabled={all.length === 0}
              >
                <Recycle className="size-4" aria-hidden="true" />
                Spin the whole bin instead
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
