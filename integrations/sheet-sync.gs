/** @OnlyCurrentDoc */
// 公開お知らせの登録一覧を、このスプレッドシートの「waitlist」タブに反映する（Google Apps Script）。
// 使い方は WAITLIST.md。合言葉はここに書かず、「スクリプト プロパティ」に入れる。

const SHEET_NAME = 'waitlist';

function syncWaitlist() {
  const props = PropertiesService.getScriptProperties();
  const url = props.getProperty('EXPORT_URL');
  const token = props.getProperty('EXPORT_TOKEN');
  if (!url || !token) throw new Error('スクリプト プロパティの EXPORT_URL と EXPORT_TOKEN を設定してください');

  const res = UrlFetchApp.fetch(url, { headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true });
  // 取得に失敗したときは、今の一覧を消さずに終わる
  if (res.getResponseCode() !== 200) throw new Error('取得に失敗しました: HTTP ' + res.getResponseCode());

  const rows = JSON.parse(res.getContentText()).rows.map(function (r) {
    return [r.email, Utilities.formatDate(new Date(r.created_at), 'Asia/Tokyo', 'yyyy-MM-dd HH:mm')];
  });
  const values = [['メールアドレス', '登録日時（日本時間）']].concat(rows);

  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
  sheet.clearContents();
  sheet.getRange(1, 1, values.length, 2).setNumberFormat('@').setValues(values);
}

// 最初に一度だけ実行する：1時間ごとに自動で反映する
function installTrigger() {
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'syncWaitlist'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('syncWaitlist').timeBased().everyHours(1).create();
  syncWaitlist();
}
