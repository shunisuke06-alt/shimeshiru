# シメシル（Web・iPhone・Android 共通アプリ）

Expo（React Native）+ Expo Router で作っています。1つのコードから Web 版と iPhone・Android アプリを出せます。

## 画面

| タブ | 内容 |
|---|---|
| 締切 | 受付中・受付前の締切を近い順に表示。業界・種類・フォロー中で絞り込み |
| カレンダー | 月表示。日付を押すとその日が締切の選考を表示 |
| 企業 | 掲載企業の一覧とフォローボタン |
| フォロー | フォロー中の企業の締切と、日程が未公開の企業 |
| 企業ページ | 締切・日程、公式ページへのリンク、個別面談の予約ボタン |

絞り込み条件とフォローは端末に保存され、次に開いたときも同じ状態で表示されます。

## 動かし方

```sh
npm install
npx expo start          # 手元のスマホで Expo Go を使って確認
npm run build:web       # Web版を dist/ に書き出す
```

## Vercel への公開（Web版）

- Build Command: `npm run build:web`
- Output Directory: `dist`
- すべてのパスを `index.html` に返す設定（`vercel.json` 同梱）

## 差し替えが必要な箇所

- `src/lib/theme.ts` の `BOOKING_URL`：Spir の予約ページURL
- `src/data/companies.json`：締切データ（今後は自動巡回で更新）

## 今後追加するもの

1. Apple・Google ログインと、フォローのサーバー保存（Supabase）
2. プッシュ通知（Expo Notifications）。同じ日の更新は1通にまとめる
3. 締切データの自動巡回と、公開前の確認・承認画面
