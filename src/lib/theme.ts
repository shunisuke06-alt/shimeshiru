import { Platform, useWindowDimensions } from 'react-native';

// 配色：白地に青を基調。赤（コーラル）は「締切が迫っている」ことだけに使う
export const C = {
  ink: '#2d3138',
  sub: '#666c75',
  faint: '#9aa0a8',
  line: '#e6e9ee',
  paper: '#ffffff',
  card: '#ffffff',
  shu: '#ef5350',
  shuSoft: '#fff1f0',
  ai: '#1a6dff',
  aiSoft: '#edf4ff',
  green: '#11a46e',
  greenSoft: '#e9f8f1',
  wash: '#f5f7fa',
};
export const FONT = Platform.select({
  web: '"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic UI",Meiryo,system-ui,sans-serif',
  default: undefined,
});

export const shadow: object = Platform.select({
  web: { boxShadow: '0 1px 3px rgba(30,45,70,.06)' },
  default: { shadowColor: '#16181d', shadowOpacity: 0.05, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
}) as object;

// 900px以上：左にメニュー。1180px以上：右に補助欄を並べる
export function useLayout() {
  const { width } = useWindowDimensions();
  return { side: width >= 900, aside: width >= 1180, width };
}

// 個別面談の予約ページ（Spir）。URLが決まったら差し替える
export const BOOKING_URL = 'https://spirinc.com/';
