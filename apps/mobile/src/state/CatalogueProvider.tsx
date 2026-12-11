import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createCatalogueStore } from '../catalogue';
import { MAX_RECENTS, RECENTS_KEY, SAVED_KEY } from '../catalogue/constants';
import type { CatalogueMeta, CatalogueStore, GuideSummary, SourceRecord } from '../catalogue/types';

export type CatalogueLoadState = 'loading' | 'ready' | 'error';

interface CatalogueContextValue {
  state: CatalogueLoadState;
  store: CatalogueStore | null;
  meta: CatalogueMeta | null;
  error: string | null;
  saved: string[];
  recents: string[];
  isSaved: (publicId: string) => boolean;
  toggleSaved: (publicId: string) => Promise<void>;
  addRecent: (publicId: string) => Promise<void>;
  reload: () => Promise<void>;
  guides: () => Promise<GuideSummary[]>;
  sources: () => Promise<SourceRecord[]>;
}

const CatalogueContext = createContext<CatalogueContextValue | null>(null);

function parseIds(value: string | null): string[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

async function writeIds(key: string, ids: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // A failed preference write must not block catalogue use.
  }
}

export function CatalogueProvider({ children }: { children: ReactNode }) {
  const storeRef = useRef<CatalogueStore | null>(null);
  const initRef = useRef<Promise<CatalogueStore> | null>(null);
  const savedRef = useRef<string[]>([]);
  const recentsRef = useRef<string[]>([]);
  const [state, setState] = useState<CatalogueLoadState>('loading');
  const [store, setStore] = useState<CatalogueStore | null>(null);
  const [meta, setMeta] = useState<CatalogueMeta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([AsyncStorage.getItem(SAVED_KEY), AsyncStorage.getItem(RECENTS_KEY)])
      .then(([savedValue, recentsValue]) => {
        if (!active) return;
        const nextSaved = parseIds(savedValue);
        const nextRecents = parseIds(recentsValue).slice(0, MAX_RECENTS);
        savedRef.current = nextSaved;
        recentsRef.current = nextRecents;
        setSaved(nextSaved);
        setRecents(nextRecents);
      })
      .catch(() => {
        // Preferences are optional; the catalogue still opens.
      });
    return () => {
      active = false;
    };
  }, []);

  const openStore = useCallback(async (): Promise<CatalogueStore> => {
    if (storeRef.current) return storeRef.current;
    if (!initRef.current) {
      initRef.current = (async () => {
        const created = createCatalogueStore();
        await created.initialize();
        storeRef.current = created;
        return created;
      })();
    }
    try {
      return await initRef.current;
    } catch (caught) {
      initRef.current = null;
      throw caught;
    }
  }, []);

  const load = useCallback(async () => {
    setState('loading');
    setError(null);
    try {
      const opened = await openStore();
      const nextMeta = await opened.meta();
      setStore(opened);
      setMeta(nextMeta);
      setState('ready');
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'Catalogue failed to open.';
      setError(message);
      setState('error');
    }
  }, [openStore]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    return () => {
      const opened = storeRef.current;
      storeRef.current = null;
      initRef.current = null;
      if (opened) void opened.close();
    };
  }, []);

  const isSaved = useCallback((publicId: string) => saved.includes(publicId), [saved]);

  const toggleSaved = useCallback(async (publicId: string) => {
    const current = savedRef.current;
    const next = current.includes(publicId)
      ? current.filter(item => item !== publicId)
      : [publicId, ...current];
    savedRef.current = next;
    setSaved(next);
    await writeIds(SAVED_KEY, next);
  }, []);

  const addRecent = useCallback(async (publicId: string) => {
    const current = recentsRef.current;
    const next = [publicId, ...current.filter(item => item !== publicId)].slice(0, MAX_RECENTS);
    recentsRef.current = next;
    setRecents(next);
    await writeIds(RECENTS_KEY, next);
  }, []);

  const reload = useCallback(async () => {
    const opened = storeRef.current;
    storeRef.current = null;
    initRef.current = null;
    if (opened) await opened.close();
    await load();
  }, [load]);

  const guides = useCallback(async () => {
    const opened = await openStore();
    return opened.guides();
  }, [openStore]);

  const sources = useCallback(async () => {
    const opened = await openStore();
    return opened.sources();
  }, [openStore]);

  const value = useMemo<CatalogueContextValue>(
    () => ({
      state,
      store,
      meta,
      error,
      saved,
      recents,
      isSaved,
      toggleSaved,
      addRecent,
      reload,
      guides,
      sources,
    }),
    [state, store, meta, error, saved, recents, isSaved, toggleSaved, addRecent, reload, guides, sources],
  );

  return <CatalogueContext.Provider value={value}>{children}</CatalogueContext.Provider>;
}

export function useCatalogue(): CatalogueContextValue {
  const value = useContext(CatalogueContext);
  if (!value) throw new Error('useCatalogue must be used inside CatalogueProvider');
  return value;
}
