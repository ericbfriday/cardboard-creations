import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_FILTERS, matchesFilters, orderBlueprints, type Filters } from './lib/filters';
import { blockMap, blocks, defaultLabels, plans, printables, starterBlueprints } from './lib/data';
import {
  buildExport,
  parseImport,
  sameCard,
  sanitizeBlueprint,
  sanitizeChecklists,
  sanitizeCustomList,
  sanitizeFavorites,
  sanitizeLabels,
  withUniqueCodes,
  type ImportPayload,
} from './lib/custom';
import { toggleItem } from './lib/checklist';
import { isoDate } from './lib/format';
import { KEYS, useStoredState } from './lib/storage';
import { useHashRoute } from './hooks/useHashRoute';
import type { Blueprint, MakerLabels } from './types';
import { Header } from './components/Header';
import { DeckView } from './components/DeckView';
import { LibraryView } from './components/LibraryView';
import { ToolsView } from './components/ToolsView';
import { BlueprintSheet, type Toast } from './components/BlueprintSheet';
import { CustomCardModal } from './components/CustomCardModal';
import { Footer } from './components/Footer';
import { Toast as ToastView } from './components/Toast';
import { BlocksView } from './components/BlocksView';
import { BlockSheet } from './components/modular/BlockSheet';
import { PlanSheet } from './components/modular/PlanSheet';

function downloadJson(name: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function mergeChecklists(current: Record<string, string[]>, incoming: Record<string, string[]>, known: ReadonlySet<string>) {
  const next: Record<string, string[]> = { ...current };
  for (const [id, items] of Object.entries(incoming)) {
    if (!known.has(id)) continue;
    next[id] = [...new Set([...(next[id] ?? []), ...items])];
  }
  return next;
}

const storageWarning = "This browser won't let the deck save, so changes will last for this session only.";

export default function App() {
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const notify = useCallback((message: string, tone: Toast['tone'] = 'info') => {
    window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, tone });
    toastTimer.current = window.setTimeout(() => setToast(null), 4600);
  }, []);
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  // Everything a family adds lives in localStorage; each value is re-validated when read back.
  const [customCards, setCustomCards] = useStoredState<Blueprint[]>(KEYS.custom, [], sanitizeCustomList, () => notify(storageWarning, 'warn'));
  const [favorites, setFavorites] = useStoredState<string[]>(KEYS.favorites, [], sanitizeFavorites, () => notify(storageWarning, 'warn'));
  const [checklists, setChecklists] = useStoredState<Record<string, string[]>>(KEYS.checklists, {}, sanitizeChecklists, () => notify(storageWarning, 'warn'));
  const [storedLabels, setStoredLabels] = useStoredState<MakerLabels | null>(KEYS.labels, null, sanitizeLabels, () => notify(storageWarning, 'warn'));
  const labels: MakerLabels = storedLabels ?? defaultLabels;

  const blueprints = useMemo(() => [...starterBlueprints, ...customCards], [customCards]);
  const knownIds = useMemo(() => new Set(blueprints.map((b) => b.id)), [blueprints]);
  const starred = useMemo(() => new Set(favorites), [favorites]);
  const [route, navigate] = useHashRoute(knownIds);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [adding, setAdding] = useState(false);
  /** Id of the sheet opened by the last spin, so it gets the stamp. */
  const [spun, setSpun] = useState<string | null>(null);

  const visible = useMemo(
    () => orderBlueprints(blueprints.filter((bp) => matchesFilters(bp, filters, starred)), filters),
    [blueprints, filters, starred],
  );
  const openBp = route.tab === 'deck' && route.openId ? (blueprints.find((b) => b.id === route.openId) ?? null) : null;
  // Under the blocks tab the same id slot carries a block template or a plan.
  const openBlock = route.tab === 'blocks' && route.openId ? (blockMap.get(route.openId) ?? null) : null;
  const openPlan = route.tab === 'blocks' && route.openId && !openBlock ? (plans.find((p) => p.def.id === route.openId) ?? null) : null;
  const closeModular = useCallback(() => navigate({ tab: 'blocks', openId: null }), [navigate]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [route.tab]);

  useEffect(() => {
    if (!route.openId) setSpun(null);
  }, [route.openId]);

  const patchFilter = useCallback((patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch })), []);

  const spin = useCallback(() => {
    if (visible.length === 0) return;
    const pick = visible[Math.floor(Math.random() * visible.length)];
    setSpun(pick.id);
    navigate({ tab: 'deck', openId: pick.id });
  }, [visible, navigate]);

  const toggleStar = useCallback(
    (id: string) => {
      const has = favorites.includes(id);
      setFavorites(has ? favorites.filter((x) => x !== id) : [...favorites, id]);
      notify(has ? 'Removed from starred.' : 'Starred - saved on this device.');
    },
    [favorites, setFavorites, notify],
  );

  const toggleCheck = useCallback(
    (bpId: string, itemId: string) => setChecklists((prev) => ({ ...prev, [bpId]: toggleItem(prev[bpId] ?? [], itemId) })),
    [setChecklists],
  );

  const saveLabels = useCallback(
    (next: MakerLabels) => {
      setStoredLabels(next);
      notify('Maker labels saved.');
    },
    [setStoredLabels, notify],
  );

  const resetFilters = useCallback(() => {
    setFilters((f) => ({ ...DEFAULT_FILTERS, printer: f.printer }));
    setSpun(null);
    if (route.openId) navigate({ tab: route.tab, openId: null });
  }, [navigate, route.openId, route.tab]);

  const exportAll = useCallback(() => {
    downloadJson(`cardboard-creations-${isoDate()}.json`, buildExport(customCards, favorites, checklists, labels));
    notify(
      customCards.length
        ? `Exported ${customCards.length} custom ${customCards.length === 1 ? 'card' : 'cards'} with stars and checklists.`
        : 'No custom cards yet - exported stars, checklists and maker labels.',
    );
  }, [customCards, favorites, checklists, labels, notify]);

  const importFile = useCallback(
    async (file: File) => {
      let payload: ImportPayload;
      try {
        payload = parseImport(await file.text());
      } catch (e) {
        notify((e as Error).message, 'warn');
        return;
      }
      const known = new Set(blueprints.map((b) => b.id));
      const accepted: Blueprint[] = [];
      let duplicates = 0;
      let unreadable = 0;
      for (const raw of payload.blueprints) {
        const card = sanitizeBlueprint(raw);
        if (!card) {
          unreadable++;
          continue;
        }
        if (known.has(card.id) || [...blueprints, ...accepted].some((b) => sameCard(b, card))) {
          duplicates++;
          continue;
        }
        accepted.push(card);
        known.add(card.id);
      }
      if (accepted.length) setCustomCards((prev) => withUniqueCodes([...prev, ...accepted], starterBlueprints.map((b) => b.code)));
      if (payload.favorites.length) setFavorites((prev) => [...new Set([...prev, ...payload.favorites])].filter((id) => known.has(id)));
      if (Object.keys(payload.checklists).length > 0) setChecklists((prev) => mergeChecklists(prev, payload.checklists, known));
      let notes = '';
      if (payload.labels && storedLabels === null) {
        setStoredLabels(payload.labels);
        notes = ' Maker labels updated.';
      }
      const s = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
      const summary = [`${s(accepted.length, 'card')} imported`];
      if (duplicates) summary.push(`${s(duplicates, 'duplicate')} skipped`);
      if (unreadable) summary.push(`${s(unreadable, 'unreadable card')} skipped`);
      notify(`${summary.join(', ')}.${notes}`, accepted.length || (!duplicates && !unreadable) ? 'info' : 'warn');
    },
    [blueprints, storedLabels, setCustomCards, setFavorites, setChecklists, setStoredLabels, notify],
  );

  const saveCustomCard = useCallback(
    (card: Blueprint) => {
      setCustomCards((prev) => withUniqueCodes([...prev, card], starterBlueprints.map((b) => b.code)));
      setAdding(false);
      setFilters((f) => ({ ...DEFAULT_FILTERS, printer: f.printer }));
      setSpun(null);
      notify(`Saved ${card.title} as a custom card.`);
      navigate({ tab: 'deck', openId: card.id });
    },
    [setCustomCards, navigate, notify],
  );

  const deleteCard = useCallback(
    (id: string) => {
      setCustomCards((prev) => prev.filter((b) => b.id !== id));
      setFavorites((prev) => prev.filter((x) => x !== id));
      setChecklists((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      navigate({ tab: 'deck', openId: null });
    },
    [setCustomCards, setFavorites, setChecklists, navigate],
  );

  return (
    <>
      <a
        href="#main"
        className="no-print sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[70] focus:border focus:border-draft focus:bg-sheet focus:px-3 focus:py-2 focus:text-[14px] focus:font-medium focus:text-draft"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        Skip to content
      </a>

      <div className="app-shell pegboard flex min-h-dvh flex-col">
        <Header tab={route.tab} blueprintCount={blueprints.length} printableCount={printables.length} blockCount={blocks.length} />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {route.tab === 'deck' ? (
            <DeckView
              cards={visible}
              all={blueprints}
              filters={filters}
              onFilter={patchFilter}
              labels={labels}
              onLabelsSave={saveLabels}
              starred={starred}
              onToggleStar={toggleStar}
              onSpin={spin}
              onReset={resetFilters}
              onToggleStarred={() => patchFilter({ starred: !filters.starred })}
              onAddCard={() => setAdding(true)}
              onExport={exportAll}
              onImportFile={importFile}
              onPrint={() => window.print()}
            />
          ) : route.tab === 'library' ? (
            <LibraryView blueprints={blueprints} />
          ) : route.tab === 'blocks' ? (
            <BlocksView />
          ) : (
            <ToolsView />
          )}
        </main>
        <Footer />
      </div>

      {openBp ? (
        <BlueprintSheet
          key={openBp.id}
          bp={openBp}
          labels={labels}
          starred={starred.has(openBp.id)}
          onToggleStar={() => toggleStar(openBp.id)}
          checked={checklists[openBp.id] ?? []}
          onToggleCheck={(itemId) => toggleCheck(openBp.id, itemId)}
          onClearChecks={() => setChecklists((prev) => ({ ...prev, [openBp.id]: [] }))}
          onClose={() => navigate({ tab: route.tab, openId: null })}
          stamp={spun === openBp.id}
          onDelete={openBp.custom ? () => deleteCard(openBp.id) : undefined}
          notify={notify}
        />
      ) : null}

      {openBlock ? <BlockSheet key={openBlock.id} block={openBlock} onClose={closeModular} notify={notify} /> : null}
      {openPlan ? (
        <PlanSheet key={openPlan.def.id} plan={openPlan} labels={labels} onClose={closeModular} />
      ) : null}

      {adding ? <CustomCardModal onClose={() => setAdding(false)} onSave={saveCustomCard} /> : null}

      <ToastView toast={toast} />
    </>
  );
}
