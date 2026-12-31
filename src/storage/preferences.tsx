import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { z } from 'zod';
import type { Depth, LessonId } from '../types';

const ids = z.enum(['refrigerator', 'toilet', 'light-switch']);
const progressSchema = z.object({ step: z.number().int().min(0).max(7), completed: z.boolean(), answers: z.record(z.string(), z.number().int().min(0).max(3)), updated: z.string() });
export const preferencesSchema = z.object({
  version: z.literal(1), theme: z.enum(['light', 'dark', 'system']), depth: z.enum(['simple', 'mechanism', 'engineering']),
  reducedMotion: z.boolean(), bookmarks: z.array(ids).max(3), progress: z.partialRecord(ids, progressSchema),
});
export type Preferences = z.infer<typeof preferencesSchema>;
export const defaultPreferences: Preferences = { version: 1, theme: 'system', depth: 'simple', reducedMotion: false, bookmarks: [], progress: {} };
const key = 'how-it-works:v1';

function load(): { data: Preferences; unavailable: boolean } {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { data: defaultPreferences, unavailable: false };
    const result = preferencesSchema.safeParse(JSON.parse(raw));
    return { data: result.success ? result.data : defaultPreferences, unavailable: !result.success };
  } catch { return { data: defaultPreferences, unavailable: true }; }
}

type Store = {
  data: Preferences; unavailable: boolean;
  update: (patch: Partial<Pick<Preferences, 'theme' | 'depth' | 'reducedMotion'>>) => void;
  bookmark: (id: LessonId) => void;
  progress: (id: LessonId, patch: Partial<Preferences['progress'][LessonId]>) => void;
  replace: (data: unknown) => void;
};
const Context = createContext<Store | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(load);
  const [data, setData] = useState(initial.data);
  const [unavailable, setUnavailable] = useState(initial.unavailable);
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(data)); } catch { setUnavailable(true); }
  }, [data]);
  useEffect(() => {
    const query = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => document.documentElement.dataset.theme = data.theme === 'system' ? (query.matches ? 'dark' : 'light') : data.theme;
    apply(); query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, [data.theme]);
  return <Context.Provider value={{
    data, unavailable,
    update: patch => setData(current => ({ ...current, ...patch })),
    bookmark: id => setData(current => ({ ...current, bookmarks: current.bookmarks.includes(id) ? current.bookmarks.filter(v => v !== id) : [...current.bookmarks, id] })),
    progress: (id, patch) => setData(current => ({ ...current, progress: { ...current.progress, [id]: { step: 0, completed: false, answers: {}, ...current.progress[id], ...patch, updated: new Date().toISOString() } } })),
    replace: input => { const next = preferencesSchema.parse(input); setData(next); setUnavailable(false); },
  }}>{children}</Context.Provider>;
}

export function usePreferences() { const value = useContext(Context); if (!value) throw new Error('PreferencesProvider missing'); return value; }

export const depthLabels: Record<Depth, string> = { simple: 'Explain simply', mechanism: 'The mechanism', engineering: 'Engineering view' };
