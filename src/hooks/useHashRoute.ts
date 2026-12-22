import { useCallback, useEffect, useState } from 'react';

export type Tab = 'deck' | 'library' | 'tools' | 'blocks';

export interface Route {
  tab: Tab;
  /** Id of the blueprint whose build sheet is open, or of a block template or plan, if any. */
  openId: string | null;
}

/** `#library`, `#tools`, `#blocks`, `#blocks/<block or plan id>`, `#<blueprint id>`; empty or anything else is the deck. */
export function parseHash(hash: string, knownIds: ReadonlySet<string>): Route {
  const path = hash.replace(/^#\/?/, '');
  if (path === 'library' || path === 'tools' || path === 'blocks') return { tab: path, openId: null };
  if (path.startsWith('blocks/')) return { tab: 'blocks', openId: path.slice('blocks/'.length) || null };
  if (path && knownIds.has(path)) return { tab: 'deck', openId: path };
  return { tab: 'deck', openId: null };
}

export function hashFor(route: Route): string {
  if (route.openId) return route.tab === 'deck' ? `#${route.openId}` : `#${route.tab}/${route.openId}`;
  return route.tab === 'deck' ? '' : `#${route.tab}`;
}

/**
 * React state is the source of truth; the URL hash mirrors it (via replaceState, so
 * opening a sheet never pollutes history) and `hashchange` events - links, back/forward,
 * a pasted deep link - flow back into state.
 */
export function useHashRoute(knownIds: ReadonlySet<string>): [Route, (next: Route) => void] {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash, knownIds));

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash, knownIds));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, [knownIds]);

  // Re-validate when the set of ids changes (a custom card was added or removed).
  useEffect(() => {
    setRoute((r) => parseHash(hashFor(r), knownIds));
  }, [knownIds]);

  const navigate = useCallback((next: Route) => {
    setRoute(next);
    const target = hashFor(next);
    if (window.location.hash !== target) {
      const url = target || `${window.location.pathname}${window.location.search}`;
      window.history.replaceState(null, '', url);
    }
  }, []);

  return [route, navigate];
}
