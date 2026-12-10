# 公開お知らせの登録：設定手順

サイトのフォーム → Cloudflare（Pages Functions → D1）→ Google スプレッドシート（1時間ごと）。

コマンドは、このフォルダ（`D:\matsuru-web`）で実行します。

## 1. Cloudflare

matsuru で使っている Cloudflare アカウントでログインします。

```powershell
npx wrangler login
```

データベースを作り、表示された `database_id` を `wrangler.toml` に貼ります。

```powershell
npx wrangler d1 create matsuru-waitlist
```

表を作ります。

```powershell
npx wrangler d1 execute matsuru-waitlist --remote --file=db/schema.sql
```

サイトを公開します（初回はプロジェクトを作るか聞かれます。本番ブランチは `main`）。

```powershell
npx wrangler pages deploy
```

合言葉を作ります（出力をパスワード管理ツールなどに控えます。リポジトリには書きません）。

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

合言葉を登録します（聞かれたら貼り付けます）。

```powershell
npx wrangler pages secret put EXPORT_TOKEN --project-name matsuru
```

登録を反映させるため、もう一度公開します。

```powershell
npx wrangler pages deploy
```

## 2. サブドメイン

順番が大事です（先に CNAME だけ足すと、エラーになります）。

1. Cloudflare の Workers & Pages → `matsuru` → Custom domains で、`matsuru.mobby.online` を追加する。
2. `mobby.online` の DNS を管理している画面で、CNAME を足す：名前 `matsuru`、値は 1 の画面に表示される `〜.pages.dev`。

別のサブドメインにする場合は、`SITE_URL` を指定してページを作り直してから、公開します。

## 3. スプレッドシート

1. Google スプレッドシートを新しく作る。共有は自分（と必要な人）だけにする。
2. 「拡張機能」→「Apps Script」を開き、`integrations/sheet-sync.gs` の中身を貼って保存する。
3. 「プロジェクトの設定」→「スクリプト プロパティ」に2つ追加する。
   - `EXPORT_URL`：`https://matsuru.mobby.online/api/export`
   - `EXPORT_TOKEN`：1 で作った合言葉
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
