import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

// 絞り込み条件とフォローは端末に保存し、次に開いたときも同じ状態で表示する。
// ログイン機能を付けたら、フォローはサーバーにも保存して通知の宛先にする。
const KEY = 'shimeshiru:prefs:v1';

export type Prefs = { inds: string[]; follow: string[]; onlyFollow: boolean; kind: string };
const DEFAULT: Prefs = { inds: [], follow: [], onlyFollow: false, kind: 'すべて' };

type Ctx = {
  p: Prefs;
  ready: boolean;
  set: (patch: Partial<Prefs>) => void;
  toggleInd: (i: string) => void;
  toggleFollow: (slug: string) => void;
  isFollowed: (slug: string) => boolean;
  clearFilters: () => void;
};
const PrefsCtx = createContext<Ctx | null>(null);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [p, setP] = useState<Prefs>(DEFAULT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((s) => {
        if (s) setP({ ...DEFAULT, ...JSON.parse(s) });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const set = (patch: Partial<Prefs>) =>
    setP((cur) => {
      const next = { ...cur, ...patch };
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });

  const flip = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const value: Ctx = {
    p,
    ready,
    set,
    toggleInd: (i) => set({ inds: flip(p.inds, i) }),
    toggleFollow: (slug) => set({ follow: flip(p.follow, slug) }),
    isFollowed: (slug) => p.follow.includes(slug),
    clearFilters: () => set({ inds: [], onlyFollow: false }),
  };
  return <PrefsCtx.Provider value={value}>{children}</PrefsCtx.Provider>;
}

export function usePrefs() {
  const c = useContext(PrefsCtx);
  if (!c) throw new Error('PrefsProvider is missing');
  return c;
}
