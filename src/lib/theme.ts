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

// 見出し用の書体（Webのみ読み込む）。アプリでは端末の標準書体
export const FONT_HEAD = Platform.select({
  web: '"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",system-ui,sans-serif',
  default: undefined,
});

// 業界ごとの色とアイコン。ロゴの代わりにカードを見分ける目印にする
export const INDUSTRY: Record<string, { color: string; icon: string }> = {
  商社: { color: '#2f7fc8', icon: 'earth' },
  金融: { color: '#1f9d8b', icon: 'cash' },
  航空: { color: '#3d8fe6', icon: 'airplane' },
  広告: { color: '#e5673d', icon: 'megaphone' },
  印刷: { color: '#8a6a58', icon: 'print' },
  メーカー: { color: '#6b62c9', icon: 'construct' },
  食品: { color: '#df962a', icon: 'restaurant' },
  IT: { color: '#178fb0', icon: 'laptop' },
  ゲーム: { color: '#cf4fa8', icon: 'game-controller' },
  ホテル: { color: '#a9813f', icon: 'bed' },
  出版: { color: '#c34877', icon: 'book' },
  新聞: { color: '#546e7a', icon: 'newspaper' },
  食品卸: { color: '#6fa232', icon: 'cart' },
  通信: { color: '#2b8ccf', icon: 'cellular' },
  鉄道: { color: '#3f9c5a', icon: 'train' },
  エンタメ: { color: '#b452c8', icon: 'musical-notes' },
  建設: { color: '#8f7a3a', icon: 'hammer' },
  小売: { color: '#d65f6e', icon: 'bag-handle' },
  コンサル: { color: '#4c6fd6', icon: 'bulb' },
  海運: { color: '#2f6fa6', icon: 'boat' },
  人材: { color: '#e08a3a', icon: 'people' },
  レジャー: { color: '#e05a9a', icon: 'happy' },
  玩具: { color: '#e0a21a', icon: 'cube' },
};
export const industryOf = (name: string) => INDUSTRY[name] ?? { color: '#7a7f87', icon: 'business' };
