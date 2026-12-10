const steps = ['デザイン', '推しの写真', '好きな曲', 'チェキ'];
const heading = text => `<h2 class="editor-title" tabindex="-1">${text}</h2>`;
const upload = (key, label) => `<div class="upload-row" data-photo="${key}">
  <img class="upload-thumb" alt="" hidden>
  <div class="upload-copy"><strong>${label}</strong><span data-filename>未追加</span></div>
  <input type="file" id="photo-${key}" class="exp-file" accept="image/*" aria-label="${label}を選ぶ" ${key === '0' ? 'multiple' : ''}>
  <label for="photo-${key}" class="exp-button exp-small" data-upload-label>選ぶ</label>
  <button type="button" class="exp-remove" aria-label="${label}を削除" hidden>削除</button>
</div>`;

export function experiencePage({ head, header, footer, designs, modes, esc }) {
  const root = '../';
  const title = 'ホーム画面をつくる';
  return `<!doctype html>
<html lang="ja">
${head({ root, title: `${title} | matsuru`, description: 'お気に入りの写真、曲、チェキを飾って、matsuruのホーム画面づくりを体験。完成したホームは画像で保存・共有できます。', canonical: '/experience/', extra: '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,800;1,800&display=swap"><link rel="stylesheet" href="../css/experience.css">' })}
<body class="experience">
<a class="skip" href="#main">本文へ移動</a>
${header(root)}
<main id="main" class="experience-main">
  <div class="experience-intro">
    <h1>${title}</h1>
    <p>推しの写真と、好きな曲と思い出を。<br>あなただけのホームを飾ってみよう。</p>
  </div>
  <noscript><p>ホーム画面づくりにはJavaScriptが必要です。</p></noscript>
  <div class="experience-workspace" hidden>
    <nav class="experience-steps" aria-label="ホームを作る手順">
      <ol>${steps.map((label, index) => `<li><button type="button" data-step="${index}" ${index === 0 ? 'aria-current="step"' : ''}><span aria-hidden="true">${index + 1}</span>${label}</button></li>`).join('')}</ol>
    </nav>
    <section class="experience-editor" aria-label="ホーム画面の編集">
      <div data-panel="0">
        ${heading('ホームのデザインを選ぶ')}
        <div class="layout-options" role="group" aria-label="ホーム画面の配置">
          ${modes.map((mode, index) => `<button type="button" data-layout="${mode.key}" aria-pressed="${index === 0}">${esc(mode.label)}</button>`).join('')}
        </div>
        <div class="theme-options" role="group" aria-label="デザイン">
          ${designs.map((theme, index) => `<button type="button" data-theme="${theme.key}" aria-pressed="${index === 0}"><span class="theme-swatch" aria-hidden="true"></span><span>${esc(theme.name)}</span></button>`).join('')}
        </div>
      </div>
      <div data-panel="1" hidden>
        ${heading('一番お気に入りの写真を飾る')}
        <p class="editor-help">ホームのいちばん大きな枠に飾る、推しの写真を1枚選んでください。</p>
        ${upload('favorite', 'お気に入りの写真')}
        <label class="oshi-name" for="oshi-name">推しの名前（任意）<input type="text" id="oshi-name" maxlength="40" placeholder="推し"></label>
      </div>
      <div data-panel="2" hidden>
        ${heading('好きな曲を飾る')}
        <p class="editor-help">Spotify または Apple Music で曲のリンクをコピーして貼り付けると、ジャケットが表示されます。</p>
        <form id="experience-music">
          <label for="music-url">曲・アルバムのリンク</label>
          <div class="music-fields"><input id="music-url" type="text" inputmode="url" maxlength="2000" autocomplete="off" spellcheck="false" placeholder="https://…" required><button class="exp-button exp-small" type="submit">追加</button></div>
        </form>
        <p class="editor-status" id="music-status" role="status"></p>
        <button type="button" id="remove-music" class="exp-remove" hidden>曲を削除</button>
      </div>
      <div data-panel="3" hidden>
        ${heading('思い出をチェキにする')}
        <p class="editor-help">写真を3枚まで飾れます。「チェキ 1」からまとめて選ぶこともできます。</p>
        <p class="editor-help" id="cheki-layout-note" hidden>このデザインはアプリと同じく、ホームに先頭のチェキ1枚を表示します。</p>
        <div class="cheki-uploads">${[0, 1, 2].map(index => upload(String(index), `チェキ ${index + 1}`)).join('')}</div>
      </div>
      <div data-panel="4" hidden>
        ${heading('わたしのホームが完成')}
        <p class="editor-help">完成したホームを、縦長の画像で保存・共有できます。</p>
      </div>
      <button type="button" class="exp-button exp-small" id="adjust-open" aria-haspopup="dialog" hidden>写真の位置を調整</button>
      <p id="photo-status" class="editor-status" role="status"></p>
      <div class="editor-actions">
        <a class="exp-remove preview-jump" href="#home-preview">プレビューを見る</a>
        <button type="button" class="exp-button" id="experience-back" hidden>戻る</button>
        <button type="button" class="exp-button exp-primary" id="experience-next">次へ</button>
        <button type="button" class="exp-button exp-primary" id="experience-share" hidden>共有・保存</button>
      </div>
      <p class="experience-privacy">選んだ写真はブラウザ内で処理します。ページを閉じる前に完成画像を保存してください。</p>
    </section>
    <figure class="experience-preview" id="home-preview" tabindex="-1">
      <figcaption>ホーム画面のプレビュー</figcaption>
      <p id="preview-status" role="status" class="editor-status" hidden></p>
      <div class="preview-frame">
        <canvas id="experience-card" width="1080" height="1920" aria-label="選んだデザインで写真、曲、チェキを飾ったホーム画面"></canvas>
        <a id="preview-music-link" hidden target="_blank" rel="noopener noreferrer"></a>
      </div>
    </figure>
  </div>
</main>
<dialog class="adjust-dialog" id="experience-adjust" aria-label="写真の位置を調整">
  <div class="adjust-stage">
    <canvas width="1080" height="1920" role="img" aria-label="写真を指で動かす"></canvas>
  </div>
  <div class="adjust-bar">
    <button type="button" class="exp-button exp-small" data-adjust="cancel">やめる</button>
    <p><span class="adjust-touch">なぞって移動<br>2本指で拡大</span><span class="adjust-mouse">ドラッグで移動<br>ホイールで拡大</span></p>
    <button type="button" class="exp-button exp-small exp-primary" data-adjust="done">完了</button>
  </div>
</dialog>
<dialog class="experience-dialog" id="experience-export" aria-labelledby="export-title">
  <h2 id="export-title">ホームを共有・保存</h2>
  <p>縦長の画像（1080 × 1920）を保存できます。</p>
  <p id="export-status" class="editor-status" role="status"></p>
  <div class="export-actions">
    <a class="exp-button exp-primary" id="export-download" download="matsuru-home.png" hidden>画像を保存</a>
    <button class="exp-button" type="button" id="export-share" hidden>画像を共有</button>
  </div>
  <form method="dialog"><button class="exp-remove">閉じる</button></form>
</dialog>
${footer(root)}
<script type="module" src="../js/experience.js"></script>
</body>
</html>
`;
}
