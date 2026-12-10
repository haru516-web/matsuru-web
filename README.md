# matsuru-web

matsuru（iPhone アプリ）の公式サイトを作るための作業フォルダです。制作の依頼文は `PROMPT.md` です。

## 中身

| 場所 | 内容 |
|---|---|
| `PROMPT.md` | サイト制作の依頼文（そのまま AI に渡せる） |
| `assets/brand/` | ロゴ一式（縦組み・横組み・マーク・SVG）。規則は `DESIGN.md` |
| `assets/app-icon/` | アプリアイコン、文字なしのマーク（`mark.png`）、favicon |
| `assets/splash/` | スプラッシュ用の部品（点、弧、`matsuru` の1文字ずつ） |
| `assets/home-previews/` | ホームのデザイン見本 16枚（8テイスト × 整列型 `grid`・主役型 `hero`） |
| `assets/themes/` | アプリで使っている画像素材（背景、チェキ枠など）。約24MB。使うものだけ最適化して使う |
| `assets/social/` | SNS 投稿（カルーセル）の画像と、キャプション |
| `legal/` | 利用規約、プライバシーポリシー、特定商取引法の表記、サポート。運営者情報は反映済み。黄色い印（`.todo`）は、公開日など |
| `reference/app-code/` | アプリのコード（参考）。`themes.ts`/`designs.ts`＝色とデザインの定義、`fonts.ts`＝書体、`Splash.tsx`＝スプラッシュの動き、`motion.tsx`＝ブルっと動く演出、`plan.ts`＝料金（仮）、`strings.ts`＝日韓英の文言 |
| `reference/store-copy/` | App Store 用の説明文・プライバシー回答（`app-store.md`）と、リリース前チェックリスト |
| `reference/CODEX_ASSET_REQUEST.md` | 画像素材の発注文（見本の作り方の参考） |

## 元の場所

- アプリ本体：`D:\matsuri\matsuru-app`（ここにあるのは、そのコピー）
- 画像デザインの試作（約640MB、梱包していない）：`D:\matsuri\home-designs\`
- ホームの見本の原本：`D:\matsuri\design-refs\`

## 注意

- 見本画像の中の文字は「MATSURU」。ほかの綴りは使わない。
- アプリは App Store に未公開。公開前のサイトは、メール登録フォームを表示（`WAITLIST.md`）。
- 価格は仮なので、サイトには書かない。
- コピーなので、ここを直しても、アプリ側には反映されません。

---

## 作ったサイト（`public/`）

ページは静的サイト（`public/`）で、メール登録の受付だけ Vercel Functions（`api/`）で動きます。公開先は Vercel です。

| 場所 | 内容 |
|---|---|
| `public/index.html` | トップ（`tools/build-pages.mjs` が生成） |
| `public/legal/*.html` | 規約4ページ＋案内。文面は `legal/` の原本から、見た目だけ差し替えて生成 |
| `content/ja.json` | トップの文言（日本語）。`/en/` `/ko/` は、ここに `en.json` `ko.json` を足し、`build-pages.mjs` の出力先を増やす |
| `public/js/config.js` | **App Store の URL を入れる場所（1か所）** |
| `tools/` | `build-images.mjs`（画像の最適化）、`build-pages.mjs`（HTML 生成）、`serve.mjs`（確認用サーバー） |

作り直し：`cd tools && npm install && npm run images`、そのあと `node tools/build-pages.mjs`。
確認：`node tools/serve.mjs` → http://localhost:4173（`?splash` を付けるとスプラッシュを強制表示）。

ホーム画面体験は `/experience/` です。写真はブラウザ内で処理し、曲名とジャケットは音楽サービスの公開APIから直接取得します。画像共有には、HTTPS または localhost で開き、端末の共有機能に対応したブラウザを使います。

ホーム体験の16デザインは iOS アプリの JSX と画像素材から書き出します。アプリ側のデザインを更新したら、Web 側で `npm install --prefix tools` を実行し、`node tools/build-experience-designs.mjs D:/matsuri/matsuru-app` で画像と配置データを再生成します。TypeScript はアプリ側にインストールされているものを使います。

**規約を直すときは `legal/` の原本を直して `build-pages.mjs` を実行**（`public/legal/` を直接直さない）。

## 公開前にやること

1. **公開日の記入**：`legal/*.html` の黄色い印（`.todo`）を埋める。`terms.html` ほか。埋めたら `node tools/build-pages.mjs`。
2. **App Store の URL**：公開後に `public/js/config.js` の `appStoreUrl` を入れる。フォームが「App Store でダウンロード」ボタンに変わる。
3. **ドメイン**：`SITE_URL=https://（実際のドメイン） node tools/build-pages.mjs` で、canonical・OGP・`sitemap.xml`・`robots.txt` に反映（今は `https://matsuru.mobby.online`）。
4. **Google Fonts**：`legal/privacy.html` に追記済み。
5. **デプロイ**（まだ実行していません）：Vercel で公開します。手順は `WAITLIST.md`（公開お知らせの登録・スプレッドシート連携の設定も同じ手順書）。
6. App Store Connect のサポート／マーケティング／プライバシー URL を、公開後の URL に合わせる（`reference/store-copy/app-store.md`）。
