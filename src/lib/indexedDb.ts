import { safeReadJSON, safeWriteJSON } from './storage';

const DB_NAME = 'scholardesk_db';
const DB_VERSION = 1;
const STORE_NAME = 'structured_data';

export type StructuredReadSource = 'indexeddb' | 'migrated-localstorage' | 'localstorage-fallback' | 'fallback';

export interface StructuredReadResult<T> {
  value: T;
  source: StructuredReadSource;
  error: boolean;
}

export interface StructuredWriteResult {
  ok: boolean;
  backend: 'indexeddb' | 'localstorage' | 'none';
}

interface StoredRecord {
  key: string;
  value: unknown;
  updatedAt: number;
}

const writeQueues = new Map<string, Promise<unknown>>();
let cachedDbPromise: Promise<IDBDatabase> | null = null;

export function isIndexedDbAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openDatabase(): Promise<IDBDatabase> {
  if (!isIndexedDbAvailable()) {
    return Promise.reject(new Error('IndexedDB is unavailable.'));
  }
  if (cachedDbPromise) {
    return cachedDbPromise;
  }

  cachedDbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        }
      };

      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          db.close();
          cachedDbPromise = null;
        };
        db.onclose = () => {
          cachedDbPromise = null;
        };
        resolve(db);
      };

      request.onerror = () => {
        cachedDbPromise = null;
        reject(request.error ?? new Error('Failed to open IndexedDB.'));
      };

      request.onblocked = () => {
        cachedDbPromise = null;
        reject(new Error('IndexedDB open blocked.'));
      };
    } catch (err) {
      cachedDbPromise = null;
      reject(err);
    }
  });

  return cachedDbPromise;
}

function idbGetRaw(key: string): Promise<StoredRecord | undefined> {
  return openDatabase().then(
    (db) =>
      new Promise<StoredRecord | undefined>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(key);
        req.onsuccess = () => resolve(req.result as StoredRecord | undefined);
        req.onerror = () => reject(req.error ?? new Error('IndexedDB read failed.'));
      })
  );
}

function idbPutRaw(key: string, value: unknown): Promise<void> {
  return openDatabase().then(
    (db) =>
      new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const record: StoredRecord = { key, value, updatedAt: Date.now() };
        store.put(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error('IndexedDB write failed.'));
        tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted.'));
      })
  );
}

function enqueueKeyWrite<T>(key: string, task: () => Promise<T>): Promise<T> {
  const prev = writeQueues.get(key) ?? Promise.resolve();
  const next = prev.catch(() => undefined).then(task);
  writeQueues.set(key, next);
  return next;
}

export async function readStructuredJSON<T>(
  key: string,
  fallback: T,
  sanitize?: (raw: unknown) => T | null
): Promise<StructuredReadResult<T>> {
  const normalize = (raw: unknown): T | null => {
    if (sanitize) return sanitize(raw);
    return raw as T;
  };

  if (isIndexedDbAvailable()) {
    try {
      const existing = await idbGetRaw(key);
      if (existing !== undefined) {
        const clean = normalize(existing.value);
        if (clean !== null) {
          return { value: clean, source: 'indexeddb', error: false };
        }
        return { value: fallback, source: 'fallback', error: true };
      }

      // Check legacy localStorage for seamless migration into IndexedDB
      if (typeof window !== 'undefined' && window.localStorage) {
        const legacyRaw = window.localStorage.getItem(key);
        if (legacyRaw !== null) {
          try {
            const parsed = JSON.parse(legacyRaw);
            const clean = normalize(parsed);
            if (clean !== null) {
              await enqueueKeyWrite(key, () => idbPutRaw(key, clean));
              try {
                window.localStorage.removeItem(key);
              } catch {
                // ignore removal error
              }
              return { value: clean, source: 'migrated-localstorage', error: false };
            }
          } catch {
            // corrupted legacy data
          }
        }
      }

      return { value: fallback, source: 'fallback', error: false };
    } catch {
      // Fall through to localStorage fallback
    }
  }

  const ls = safeReadJSON<unknown>(key, null);
  if (!ls.error && ls.value !== null) {
    const clean = normalize(ls.value);
    if (clean !== null) {
      return { value: clean, source: 'localstorage-fallback', error: false };
    }
  }

  return { value: fallback, source: 'fallback', error: ls.error };
}

export function writeStructuredJSON<T>(key: string, value: T): Promise<StructuredWriteResult> {
  return enqueueKeyWrite(key, async () => {
    if (isIndexedDbAvailable()) {
      try {
        await idbPutRaw(key, value);
        return { ok: true, backend: 'indexeddb' };
      } catch {
        // Fallback to localStorage below
      }
    }
    const ok = safeWriteJSON(key, value);
    return { ok, backend: ok ? 'localstorage' : 'none' };
  });
}

export async function clearAllStructuredData(keys: string[]): Promise<void> {
  if (typeof window !== 'undefined' && window.localStorage) {
    keys.forEach((k) => {
      try {
        window.localStorage.removeItem(k);
      } catch {
        // ignore
      }
    });
  }

  if (!isIndexedDbAvailable()) return;
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to clear IndexedDB.'));
    });
  } catch {
    // ignore unavailable IndexedDB
  }
}
