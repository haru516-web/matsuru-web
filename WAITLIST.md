# 公開の手順（Vercel）と、お知らせ登録の設定

サイトのフォーム → Vercel（`api/waitlist`）→ Neon のデータベース → Google スプレッドシート（1時間ごと）。

公開は、Vercel のアカウントを持っている人が行います。

## 1. Vercel

1. Vercel の「Add New → Project」で、GitHub の `haru516-web/matsuru-web` を取り込む。設定は `vercel.json` のとおりで、変更は不要です。
2. プロジェクトの「Storage」で **Neon**（Postgres）を追加し、このプロジェクトにつなぐ。`DATABASE_URL` が自動で入ります。
3. Neon の「SQL Editor」で、`db/schema.sql` の中身を一度だけ実行する。
4. 合言葉を作る（出力はパスワード管理ツールなどに控え、リポジトリには書かない）。

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

5. プロジェクトの「Settings → Environment Variables」に、`EXPORT_TOKEN` として合言葉を登録する。
6. 「Deployments」で再デプロイする（環境変数は、次のデプロイから反映されます）。
7. 公開されたサイトで自分のアドレスを登録し、「登録しました」と出ることを確認する。

注意：Vercel の無料プラン（Hobby）は非商用向けです。公開前に料金プランを確認してください。

## 2. ドメイン

プロジェクトの「Settings → Domains」で `matsuru.mobby.online` を追加し、画面に表示される CNAME を、`mobby.online` の DNS を管理している画面に足します。

別のドメインにする場合は、`SITE_URL` を指定してページを作り直してから、コミットします。

## 3. スプレッドシート

1. Google スプレッドシートを新しく作る。共有は自分（と必要な人）だけにする。
2. 「拡張機能」→「Apps Script」を開き、`integrations/sheet-sync.gs` の中身を貼って保存する。
3. 「プロジェクトの設定」→「スクリプト プロパティ」に2つ追加する。
   - `EXPORT_URL`：`https://matsuru.mobby.online/api/export`
   - `EXPORT_TOKEN`：1 の手順で作った合言葉
4. エディタで関数 `installTrigger` を選んで実行し、権限を許可する。

`waitlist` タブは毎回書き直されます。メモは別のタブに書いてください。

## 運用

**登録の取り消し依頼が来たら**、Neon の「SQL Editor」で実行します（アドレスは小文字で指定）。シートには次の反映で消えます。

```sql
DELETE FROM waitlist WHERE email = 'someone@example.com';
```

**アプリを公開したら**

1. `public/js/config.js` の `appStoreUrl` を入れて公開する（フォームが App Store ボタンに変わります）。
2. お知らせメールを送る。配信に別のサービスを使う場合は、先にプライバシーポリシーへ追記する。メールには、運営者名と配信停止の方法を入れる。
3. 30日以内に、登録情報を削除する（ポリシーに書いた約束です）。データベースを空にすると、シートも次の反映で空になります。スプレッドシートの版の履歴にも残るので、ファイルごと削除してください。

## 手元で試す

画面の確認は `node tools/serve.mjs` でできます（この方法では、登録は送信できません）。

登録まで試すときは、Vercel のプロジェクトにつないだうえで実行します。本番のデータベースに書き込まないよう、開発用の環境変数を使ってください。

```powershell
npx vercel link
```

```powershell
npx vercel dev
```
