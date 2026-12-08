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

## 締切の自動巡回（crawler/）

GitHub の Actions タブで「Run workflow」を押したときだけ、`src/data/companies.json` の全社を巡回します（自動の定期実行は止めています）。

1. 各社の `recruitUrl` から、インターン・募集要項・イベント・コース詳細などのリンクを2階層までたどる（1社最大12ページ）
2. 日程が書かれていそうなPDF（最大3件）と画像（最大3件）も取得
3. Claude API で「28卒の応募締切」だけを抽出（明記された日付のみ。推測はしない）
4. 追加・変更をまとめたプルリクエストを作成 → **マージ＝公開の承認**

- robots.txt で禁止されたページ、マイページ、ログイン、就活サイト、SNSは開きません
- 前回から内容が変わっていない企業は、Claude を呼ばずに前回の結果を使います（費用を抑えるため）
- **企業を増やすと巡回対象も自動で増えます。** 20社ごとに1ジョブを自動で追加します

### 企業を追加するとき

`src/data/companies.json` の `companies` に1社追加するだけです。

```json
{ "rank": 101, "name": "会社名", "slug": "英数字の識別子", "industry": "業界", "recruitUrl": "公式の新卒採用ページ", "site": "会社のドメイン", "summary": "", "events": [] }
```

任意の設定（`crawl`）:
- `"extraUrls": ["..."]` 採用サイトが複数あるとき、追加で巡回するページ
- `"strong": true` 読み違いが続く企業だけ上位モデルで読む
- `"skip": true` 巡回しない

### 手動で動かす

GitHub の Actions タブ →「締切の自動巡回」→ Run workflow。特定の企業だけなら slug を入力します。

手元でのテスト（APIキー不要）: `cd crawler && npm install && npx playwright install chromium && npm test`
