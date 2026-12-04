import { Platform, useWindowDimensions } from 'react-native';

// 配色：墨・紙・朱・藍。朱は「締切が迫っている」ことだけに使う
export const C = {
  ink: '#16181d',
  sub: '#5f636b',
  faint: '#8b8f97',
  line: '#e6e1d8',
  paper: '#f6f3ee',
  card: '#ffffff',
  shu: '#d2412c',
  shuSoft: '#fcebe7',
  ai: '#1f3d73',
  aiSoft: '#e8edf6',
  wash: '#efebe4',
};

export const FONT = Platform.select({
  web: '"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic UI",Meiryo,system-ui,sans-serif',
  default: undefined,
});

export const shadow: object = Platform.select({
  web: { boxShadow: '0 1px 2px rgba(22,24,29,.04), 0 8px 24px rgba(22,24,29,.06)' },
  default: { shadowColor: '#16181d', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
}) as object;

// 900px以上：左にメニュー。1180px以上：右に補助欄を並べる
export function useLayout() {
  const { width } = useWindowDimensions();
  return { side: width >= 900, aside: width >= 1180, width };
}

// 個別面談の予約ページ（Spir）。URLが決まったら差し替える
export const BOOKING_URL = 'https://spirinc.com/';
