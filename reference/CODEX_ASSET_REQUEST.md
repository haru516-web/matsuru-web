# matsuru ホームデザイン用 画像素材の制作依頼

あなた（Codex）には、iOS アプリ「matsuru」（Expo / React Native、リポジトリ `D:\matsuri`、アプリ本体は `matsuru-app/`）に追加するホームデザインの**画像素材だけ**を作ってもらいます。画面の実装は別の担当が行います。

## 1. 作業ブランチ（最初に必ず実行）

画像素材の生成専用ブランチ `codex/theme-assets` を作り、**そのブランチ上だけで作業してください**。`D:\matsuri` は別の作業が `main` で使っているので、そこでブランチを切り替えてはいけません。別フォルダの worktree を使います。

```powershell
git -C D:\matsuri worktree add D:\matsuri-assets -b codex/theme-assets main
```

- 以後の作業はすべて `D:\matsuri-assets` で行う。
- ブランチや worktree がすでにある場合は、作り直さずに中身を確認して続きから行う。
- `D:\matsuri-assets` に書き込めない場合は、`main` で作業せず、止まって報告する。
- 区切りごとにこのブランチへコミットする。**push、merge、pull request はしない**（リポジトリは公開設定です）。

## 2. 触ってよい場所

- 追加するのは `matsuru-app/assets/themes/` の中だけ。
- `src/`、`App.tsx`、`app.json`、`package.json` など、既存のファイルは変更しない。
- ビルド（`eas build`、`expo run:*` など）は実行しない。

## 3. 見本

`D:\matsuri\design-refs\` に16枚あります（このフォルダは読むだけ。ブランチにコピーもコミットもしない）。8コンセプト × 2パターンで、`*-grid.webp` は整列型、`*-hero.webp` は主役型です。**作業前に16枚すべてを開いて確認してください。** 見本は 909×1731 px 前後です。

| コンセプトID | 見本内の名前 | 雰囲気 |
|---|---|---|
| gothic | NOEL | 月夜のゴシック。紫紺と銀の唐草 |
| street | RINA | ピンクと黒のストリート |
| ruby | JIA | 深紅、宝石、黒ガラス |
| scrapbook | MINA | 手帳、ギンガムチェック、フィルム |
| bloom | YUNA | 花、レース、真珠の淡いラベンダー |
| graffiti | JUNO | 赤と黄緑のグラフィティ |
| concrete | DAN | コンクリートと銀紺 |
| letter | HANEUL | 青空とエアメール |

下の一覧は見本から洗い出したものです。見本を見て抜けに気づいたら、同じ規則で追加し、報告に書いてください。

## 4. すべての素材に共通する規則

1. **入れてはいけないもの:** 文字・数字（アプリ名、推しの名前、見出し、日付、金額、切手の中の文字を含む）、人物や体の一部、ジャケット画像、Spotify などのサービスのロゴ、実在のブランドや商標。文字はすべてアプリ側で表示し、写真はユーザーの写真が入ります。
2. 見本を切り抜いて使わず、素材として新しく生成する。色、質感、光の向きは見本に合わせる。
3. **背景は「地」だけ。** 画面の角や端に置く飾りは、背景に描き込まず、別の透過 PNG にする（端末の縦横比と、共有用の 9:16 画像に合わせて位置を調整するため）。
4. 透過素材は本物のアルファチャンネルを持つ PNG。市松模様や白地を描き込まない。縁に背景色のにじみを残さない。生成ツールが透過に対応しない場合は単色背景で作ってから抜き、抜けを確認する。
5. 写真が入る枠（フレーム類）は、写真の部分を完全に透明にする。
6. 大きさ（長辺の目安）:
   - 背景: 1290×2796 の JPG、1枚 700KB 以下
   - 大きな枠や紙（画面幅いっぱい）: 幅 1200 px 以上の透過 PNG
   - カード内の飾り: 400〜800 px
   - 小さな飾り: 200〜400 px
   - 繰り返し使う質感（texture）: 1024×1024 の継ぎ目のない画像（JPG）
7. 透過 PNG は1枚 400KB 以下を目安に圧縮する。素材全体で 30MB 以内。
8. カードは端末によって縦横の比が少し変わる。紙の質感は引き伸ばしても不自然にならないように作る。
9. ファイル名は下の表のとおり。置き場所は `matsuru-app/assets/themes/<コンセプトID>/`、共通のものは `themes/shared/`。
10. 画像生成ができない、または品質が出ない素材は、図形の描画で代用せず、その旨を報告する。

## 5. 素材一覧

「型」は使う画面です（G = 整列型、H = 主役型）。

### shared（共通）

| ファイル | 型 | 内容 |
|---|---|---|
| cheki-white-tall.png | G | 白いチェキの枠。縦長で下の余白が広い（外形の幅:高さ ≈ 0.55:1）。写真部分は透明。紙の微かな質感と影 |
| cheki-white.png | H | 白いチェキの枠。一般的な比（≈ 0.78:1）。写真部分は透明 |
| cheki-ivory-tall.png | G | 上の tall の生成り色版（gothic、concrete 用） |
| cheki-ivory.png | H | 生成り色の一般的な比 |
| paper-grain.jpg | G/H | 無彩色に近い、ごく薄い紙の目（texture） |

### gothic（NOEL）

| ファイル | 型 | 内容 |
|---|---|---|
| bg-grid.jpg | G | 紫紺の夜空と雲の地 |
| moon-cathedral.png | G | 上部右寄りの満月と尖塔の大聖堂のシルエット。下端は空に溶ける |
| bg-hero.jpg | H | 紫から濃紺の夜空（月なし） |
| moon-clouds.png | H | 上部中央の満月と雲 |
| corner-screen.png | G | 画面の角の大きい銀の唐草（左上向き1点。反転して4隅に使う） |
| corner-card.png | G | カードの角の細い銀の唐草（左上向き1点） |
| corner-card-bold.png | H | 二重線の枠に合う、少し太い角飾り（左上向き1点） |
| flourish-large.png | G | SPENT / LIVE の左下に置く大きめの唐草 |
| books-petal.png | G | HOURS の左下の古い革の本の背と、紫の花びら |
| petal.png | G | 紫の花びら1枚 |
| arch-frame.png | H | 写真を囲む銀のアーチ枠。左右上の唐草と下の角飾りまで含む。内側は透明 |
| candelabra.png | H | 火の灯ったろうそくの燭台（写真の左下に重ねる） |
| books-stack.png | H | 装飾された古書の山（写真の右下に重ねる） |
| divider-star.png | H | 細い線と四芒星の飾り罫（片側1点。反転して見出しと名前の左右に使う） |
| texture-velvet.jpg | G/H | カードの地。濃い紫紺の細かな質感（texture） |

### street（RINA）

| ファイル | 型 | 内容 |
|---|---|---|
| bg-grid.jpg | G | くすんだピンクの紙の地 |
| brush-top-right.png | G | 右上の黒と赤の太い斜めの刷毛跡 |
| brush-left.png | G | 左端の黒と赤の刷毛跡 |
| brush-bottom.png | G | 下部の赤い刷毛跡 |
| bg-hero.jpg | H | ピンクからグレーへの、ぼかした地 |
| star-outline.png | G/H | ピンクの手描きの星（一筆書き、大） |
| star-outline-small.png | G | 小さい手描きの星の2個組 |
| star-sticker.png | H | 赤い塗りつぶしの星（白い手描きの縁） |
| tape-star.png | H | しわのある銀のテープ片に黒い星 |
| brush-underline.png | H | 名前の下に引くピンクの刷毛の線 |
| ticket-red.png | H | しわのある赤い紙のチケット。左右の半円の切り欠き、ミシン目、角の欠け。文字もバーコードもなし |
| foil-corner.png | H | チケット右下の、めくれた銀の箔 |
| paper-crumpled-white.jpg | H | しわのある白い紙（texture） |
| paper-crumpled-pink.jpg | H | しわのある薄ピンクの紙（texture） |

### ruby（JIA）

| ファイル | 型 | 内容 |
|---|---|---|
| bg-grid.jpg | G | 黒に近い地に、深紅の布の光沢がぼんやり |
| ruby-top.png | G | 右上の大きなカットルビーと、弧を描くガラスの縁 |
| ruby-bottom.png | G | 左下の透明な宝石とルビー |
| perfume.png | G | 右下の赤い液体の香水瓶（銘柄のない形） |
| reflection-floor.png | G | 下端の鏡面の皿と水面のような反射 |
| bg-hero.jpg | H | 黒の地に、右上を流れる深紅の絹の帯 |
| crystal-shard.png | H | 写真の左下に重ねる、手前のぼけたガラスの結晶の帯と光の粒 |
| glass-sheen.png | G/H | 黒いガラスのカードに重ねる斜めの白い反射（半透明） |

### scrapbook（MINA）

| ファイル | 型 | 内容 |
|---|---|---|
| bg-grid.jpg | G | 生成りの紙の地 |
| gingham-left.png | G | 左上端の、ちぎった青いギンガムチェックの紙 |
| gingham-bottom-left.png | G | 左下の同じ紙 |
| gingham-bottom-right.png | G | 右下の同じ紙 |
| lace-corner.png | G | 右上の生成りのレース |
| film-negative.png | G | 右上の斜めのフィルムネガ（コマは無地か淡い空） |
| flower-sprig.png | G | 白い小花の一枝 |
| flower-bunch.png | G | 右下の白い小花の束 |
| washi-gingham.png | G | 青いギンガムのマスキングテープ |
| washi-green.png | G | 黄緑のマスキングテープ |
| film-sky.png | G | 青空と雲が写ったフィルム2コマ（ON REPEAT の右） |
| grid-scrap.png | G | 緑の方眼紙の切れ端 |
| doodle-heart.png | G/H | 黄緑の手描きのハート |
| doodle-stars-blue.png | G | 青い手描きの星2個 |
| paper-card.jpg | G | カードの地の生成りの厚紙（texture） |
| bg-hero.jpg | H | 上が水色の空、下がくすんだ緑へ移る地 |
| leaves-top.png | H | 右上のぼけた葉の枝 |
| clover-field.png | H | 下端の白いシロツメクサ |
| notebook.png | H | 左にリング金具のある手帳のページ（重なった紙の厚みと、後ろからのぞく緑のギンガム布を含む）。ページは無地 |
| film-perforation.png | H | 写真の左端に重ねる縦のフィルムの穴の列 |
| torn-label.png | H | 名前を載せる、ちぎった生成りの紙 |
| washi-pink.png | H | ピンクの無地のマスキングテープ（MY FAVORITE の下地） |
| washi-pink-grid.png | H | ピンクの格子のマスキングテープ（CHEKI の下地） |
| washi-sage.png | H | くすんだ緑のしわのテープ（SPENT の下地） |
| washi-blue.png | H | 水色のしわのテープ（LIVE の下地） |
| washi-beige.png | H | 半透明のベージュのテープ（ON REPEAT の上端） |
| clover-sticker.png | H | 白縁の四つ葉のクローバーのシール |
| star-sticker.png | H | 白縁の黄色い星のシール |
| doodle-pins.png | H | 緑の手描きの斜め線と丸（右上の飾り） |
| doodle-underline.png | H | 名前の下の緑の走り書きの線 |
| doodle-smile.png | H | 手描きのにこちゃん |
| doodle-double-line.png | H | 手描きの二重線 |
| doodle-mic.png | H | 手描きのマイクとハートの線 |
| doodle-spark.png | H | 手描きの3本の強調線 |
| kraft-card.png | H | ふちをちぎった生成りの紙（ON REPEAT の地） |
| memo-blue.png | H | 上に綴じ穴、下をちぎった水色のメモ紙 |
| lined-ticket.png | H | 左に綴じ穴、中央にミシン目のある罫線の紙（横長） |
| paperclip.png | H | 銀のクリップ |
| ticket-stub.png | H | 小さな古い半券（文字なし） |
| gingham-patch.png | H | 緑のギンガム布の切れ端（下のカードの後ろ） |

### bloom（YUNA）

| ファイル | 型 | 内容 |
|---|---|---|
| bg-grid.jpg | G | 淡いピンクとラベンダーの真珠光沢の地 |
| lace-top.png | G | 左上から上端の白いレース |
| lace-side.png | G | 左右の端のレース（片側1点、反転して使う） |
| lace-bottom.png | G | 下端のレース |
| ribbon-pearl.png | G | 右上の大きなピンクのリボン（中央に真珠、薄布の帯） |
| sparkles.png | G | 光の粒を散らしたもの |
| pearl.png | G/H | 真珠1粒 |
| pearl-pair.png | G | 真珠2粒 |
| sakura-branch.png | G | 淡い桜の枝（HOURS の中） |
| petals.png | G | 散る花びら数枚 |
| flowers-bottom-left.png | G | 左下の淡い紫の花 |
| flowers-bottom-right.png | G | 右下の小花 |
| bg-hero.jpg | H | ラベンダーからピンクのやわらかい地 |
| hero-card.png | H | 主役の写真の下に敷く淡紫のカード。左上と左下にレース |
| pearl-string.png | H | 右上の真珠の連 |
| flowers-hero-top.png | H | カード右上の淡い花 |
| flowers-hero-bottom.png | H | カード左下の淡い花 |
| oval-frame.png | H | 横に少し広い楕円の、真珠色の細い枠。内側は透明 |
| ribbon-bow.png | H | チェキの右下に重ねる藤色のサテンのリボン（長い垂れ） |
| divider-sparkle.png | H | 細い線とひし形の光の飾り罫（片側1点） |
| divider-swirl.png | H | 名前の左右の曲線の飾り（片側1点） |
| stats-frame.png | H | 3区画に分かれた、角が内側にえぐれた真珠色の枠（区切りに四芒星）。横長 |
| texture-holo.jpg | G/H | 白〜淡紫の虹色の光沢（texture） |

### graffiti（JUNO）

| ファイル | 型 | 内容 |
|---|---|---|
| bg-grid.jpg | G | 黒いざらついたコンクリート壁 |
| spray-red-top.png | G | 右上の赤いスプレーの飛沫と垂れ |
| crown-lime.png | G | 黄緑のスプレーで描いた王冠（垂れ付き） |
| scratch-lime.png | G | 黄緑の走り書きの斜線 |
| tag-gray.png | G | 灰色の抽象的なスプレーの落書き（文字に読めないもの） |
| splatter-red.png | G/H | 赤い絵の具の飛沫 |
| bg-hero.jpg | H | 明るい灰色のコンクリート壁 |
| paint-red-top.png | H | 上部右の赤い刷毛跡 |
| paint-red-bottom.png | H | 下端の左右の赤い刷毛跡 |
| underline-lime.png | H | 名前の下の黄緑の太い刷毛の線 |
| drip-lime.png | H | HOURS の右上の黄緑の垂れる塗料 |
| crowd-lights.jpg | H | ライブ会場。赤い照明と、手を上げる観客のシルエット（顔は見えない）。下と左は黒 |
| tape-red.png | H | 赤いテープ片 |
| texture-red.jpg | H | 傷のある赤い塗装面（texture） |
| texture-concrete-light.jpg | H | 薄い灰色のコンクリート（texture） |

### concrete（DAN）

| ファイル | 型 | 内容 |
|---|---|---|
| bg-grid.jpg | G | 濃紺の地 |
| slab-top.png | G | 上部を斜めに横切る、光の当たるコンクリートの壁面 |
| texture-brushed-silver.jpg | G | 銀のヘアライン加工の金属（texture） |
| texture-brushed-navy.jpg | G | 濃紺の金属・石の質感（texture） |
| light-slab-card.png | G | HOURS のカードに差す斜めの光の帯 |
| bg-hero.jpg | H | 灰色の打ち放しコンクリート建築と、斜めの光 |
| arch-hours.jpg | H | HOURS の右側に敷く、斜めの光が差すコンクリート建築。左側は濃紺に溶ける（横長） |
| corner-concrete-left.png | H | SPENT の左下の壁の角 |
| corner-concrete-right.png | H | LIVE の右上の斜めの壁 |

### letter（HANEUL）

| ファイル | 型 | 内容 |
|---|---|---|
| bg-grid.jpg | G | 鮮やかな青空と雲 |
| leaves-top-left.png | G | 左上の若葉の枝 |
| campus-bottom.png | G | 下端の芝生と、右下の石造りの校舎（紋章や文字なし）。上は空に溶ける |
| airmail-stripe.png | G/H | 青と生成りの斜めのエアメール縞の帯（左右につなげられる） |
| postmark-blue.png | G | 青い消印。飛行機の印と波線（文字なし） |
| stamp-edge.png | G | 切手のミシン目の縁（縦の帯） |
| paper-ivory.jpg | G/H | 生成りの上質紙（texture） |
| bg-hero.jpg | H | 淡い青灰色の空と雲 |
| envelope-stack.png | H | 重なった封筒と便箋（右上にエアメール縞のふた、下に縞、ふちは手漉き風）。写真の部分は透明 |
| clip-gold.png | H | 金のクリップ |
| postmark-gray.png | H | 灰色の消印と波線（文字なし） |
| tape-cream.png | H | クリーム色のマスキングテープ |
| ticket-card.png | H | 角が内側にえぐれた二重線の紙（横幅の広い、数字の一覧用） |
| ticket-card-tall.png | H | 同じ意匠の縦長（ON REPEAT 用） |
| babys-breath.png | H | 右下のかすみ草 |

## 6. 作らないもの（アプリ側で描きます）

文字と数字全般、アイコン、丸いボタン、名前のピル、下部ナビ、角丸の四角、直線、斜め縞（`///`）、単色の見出し帯、丸いシール、バーコード、音の波形、再生ボタン、単純なグラデーションと発光、斜めに切った枠の形。

## 7. 一緒に納品するもの

1. `matsuru-app/assets/themes/manifest.json` — 全素材の一覧。各項目に `file`、`width`、`height`、`transparent`、`usage`（どの見本のどこか）。写真が入る枠には `window`（透明部分の `x, y, w, h` を画像に対する 0〜1 の割合で）。角や端の飾りには `anchor`（`top-left` など）。
2. コンセプトごとの確認用の一覧画像 `matsuru-app/assets/themes/_preview/<コンセプトID>.png`（透過がわかるように市松模様の上に並べる）。
3. 完了報告: ブランチ名、素材の点数と合計サイズ、追加した素材、作れなかった・不安のある素材。

## 8. 進め方

shared → gothic → street → ruby → scrapbook → bloom → graffiti → concrete → letter の順に作り、コンセプトを1つ終えるごとに次を確認してからコミットしてください。

- 文字、人物、ロゴが入っていないか
- 透過が正しいか（白や市松が残っていないか）
- 見本の該当部分と色・質感が合っているか
- `manifest.json` に載っているか
