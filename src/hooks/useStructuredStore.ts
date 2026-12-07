import { useCallback, useEffect, useRef, useState } from 'react';
import { readStructuredJSON, writeStructuredJSON } from '../lib/indexedDb';

interface UseStructuredStoreOptions<T> {
  sanitize?: (raw: unknown) => T | null;
  onHydrate?: (value: T) => void;
}

export function useStructuredStore<T>(
  key: string,
  fallback: T,
  options?: UseStructuredStoreOptions<T>
) {
  const [state, setState] = useState<T>(fallback);
  const stateRef = useRef<T>(fallback);
  const hasLocalMutationRef = useRef(false);
  const [isHydrated, setIsHydrated] = useState(false);

  const sanitizeRef = useRef(options?.sanitize);
  sanitizeRef.current = options?.sanitize;
  const onHydrateRef = useRef(options?.onHydrate);
  onHydrateRef.current = options?.onHydrate;
  const fallbackRef = useRef(fallback);

  useEffect(() => {
    let cancelled = false;
    hasLocalMutationRef.current = false;

    readStructuredJSON<T>(key, fallbackRef.current, sanitizeRef.current).then((res) => {
      if (cancelled) return;
      if (!hasLocalMutationRef.current && res.source !== 'fallback') {
        stateRef.current = res.value;
        setState(res.value);
        onHydrateRef.current?.(res.value);
      }
      setIsHydrated(true);
    });

    return () => {
      cancelled = true;
    };
  }, [key]);

  const updateState = useCallback(
    (updater: T | ((prev: T) => T)) => {
      hasLocalMutationRef.current = true;
      const next =
        typeof updater === 'function'
          ? (updater as (prev: T) => T)(stateRef.current)
          : updater;
      stateRef.current = next;
      setState(next);
      void writeStructuredJSON(key, next);
    },
    [key]
  );

  return [state, updateState, isHydrated] as const;
}
