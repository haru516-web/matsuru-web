# 公開の手順と、お知らせ登録の設定

- **サイトの表示**：Vercel
- **お知らせ登録の受付と保存**：Cloudflare（`https://matsuru.pages.dev/api/waitlist` → D1 `matsuru-waitlist`）→ Google スプレッドシート（1時間ごと）

Vercel のサイトのフォームから送られた内容は、`vercel.json` の設定で Cloudflare に回されます。

## 1. サイトの公開（Vercel のアカウントを持っている人）

1. Vercel の「Add New → Project」で、GitHub の `haru516-web/matsuru-web` を取り込む。設定は `vercel.json` のとおりで、環境変数やデータベースの追加は不要です。
2. 公開されたサイトで自分のアドレスを登録し、「登録しました」と出ることを確認する。

注意：Vercel の無料プラン（Hobby）は非商用向けです。公開前に料金プランを確認してください。

## 2. ドメイン

Vercel のプロジェクトの「Settings → Domains」で `matsuru.mobby.online` を追加し、画面に表示される CNAME を、`mobby.online` の DNS を管理している画面に足します。

別のドメインにする場合は、`SITE_URL` を指定してページを作り直し、`functions/api/waitlist.js` の `SITE_ORIGINS` も直します。

## 3. 受付側（Cloudflare）の更新

データベースと合言葉（`EXPORT_TOKEN`）は設定済みの前提です。`functions/` を直したときだけ、matsuru で使っている Cloudflare アカウントで実行します。

```powershell
npx wrangler pages deploy --branch main
```

Cloudflare の `matsuru` プロジェクトと D1 は、登録の受付に使っているので削除しないでください。

## 4. スプレッドシート

1. Google スプレッドシートを新しく作る。共有は自分（と必要な人）だけにする。
2. 「拡張機能」→「Apps Script」を開き、`integrations/sheet-sync.gs` の中身を貼って保存する。
3. 「プロジェクトの設定」→「スクリプト プロパティ」に2つ追加する。
   - `EXPORT_URL`：`https://matsuru.pages.dev/api/export`
   - `EXPORT_TOKEN`：Cloudflare に登録した合言葉
4. エディタで関数 `installTrigger` を選んで実行し、権限を許可する。

`waitlist` タブは毎回書き直されます。メモは別のタブに書いてください。

## 運用

**登録の取り消し依頼が来たら**（アドレスは小文字で指定）。シートには次の反映で消えます。

```powershell
npx wrangler d1 execute matsuru-waitlist --remote --command "DELETE FROM waitlist WHERE email='someone@example.com'"
```

**アプリを公開したら**

1. `public/js/config.js` の `appStoreUrl` を入れて公開する（フォームが App Store ボタンに変わります）。
2. お知らせメールを送る。配信に別のサービスを使う場合は、先にプライバシーポリシーへ追記する。メールには、運営者名と配信停止の方法を入れる。
3. 30日以内に、登録情報を削除する（ポリシーに書いた約束です）。D1 を空にすると、シートも次の反映で空になります。スプレッドシートの版の履歴にも残るので、ファイルごと削除してください。

## 手元で試す

`.dev.vars` に `EXPORT_TOKEN=（32文字以上の適当な文字列）` を書きます。

```powershell
npx wrangler d1 execute matsuru-waitlist --local --file=db/schema.sql
```

```powershell
npx wrangler pages dev
```
