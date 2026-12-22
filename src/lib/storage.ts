import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';

const PREFIX = 'cardboard-creations.v1.';

export const KEYS = {
  custom: 'custom-cards',
  checklists: 'checklists',
  favorites: 'favorites',
  labels: 'maker-labels',
} as const;

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(PREFIX + key);
  } catch {
    return null; // storage blocked (private mode, file:// policy) - fall back to in-memory state
  }
}

function writeRaw(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(PREFIX + key, value);
    return true;
  } catch {
    return false;
  }
}

/**
 * React state mirrored to localStorage under a namespaced key.
 * `sanitize` validates whatever was read back from disk and must be a stable
 * (module-level) function; `onSaveFail` fires when a write is rejected.
 */
export function useStoredState<T>(
  key: string,
  fallback: T,
  sanitize: (raw: unknown) => T,
  onSaveFail?: () => void,
): [T, Dispatch<SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    const raw = readRaw(key);
    if (raw == null) return fallback;
    try {
      return sanitize(JSON.parse(raw));
    } catch {
      return fallback;
    }
  });
  const failRef = useRef(onSaveFail);
  failRef.current = onSaveFail;

  // Only write when the value really changed, so a first visit that changes nothing leaves no empty keys behind.
  useEffect(() => {
    const next = JSON.stringify(state);
    if (readRaw(key) === next) return;
    if (!writeRaw(key, next)) failRef.current?.();
  }, [key, state]);

  // Keep tabs in sync when another tab changes the same key.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== PREFIX + key || e.newValue == null) return;
      try {
        setState(sanitize(JSON.parse(e.newValue)));
      } catch {
        /* a malformed value from another tab is ignored */
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key, sanitize]);

  return [state, setState];
}
