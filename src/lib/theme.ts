import { Platform, useWindowDimensions } from 'react-native';

// 配色：白地にオレンジ（メイン）と緑（サブ）。
// 締切の近さはオレンジの濃さで、受付中・受付前などの状態は緑で示す
export const C = {
  ink: '#2d3138',
  sub: '#666c75',
  faint: '#9aa0a8',
  line: '#e8e6e3',
  paper: '#ffffff',
  card: '#ffffff',
  shu: '#f27a1a', // メイン：オレンジ
  shuDeep: '#d9600a',
  shuSoft: '#fff3e8',
  shuLine: '#ffd3ad',
  ai: '#16a06c', // サブ：緑
  aiSoft: '#e9f7f0',
  aiLine: '#bfe6d2',
  green: '#16a06c',
  greenSoft: '#e9f7f0',
  wash: '#f6f6f4',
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
