# のとんざ商會の操作を React のコードで追う

最初に、JP を押したときと、ブラウザーの「戻る」で日本語に戻ったときを比べてみる。どちらも画面には日本語が出る。どちらを「言語を変更した」と数えるべきだろうか。

[ローカルで静的出力を開く](react-migration.md#local-verification)と、本番と同じページ構成で試せる。各節では操作の入口、保持する値、画面を離れるときの後始末に注目する。

## 1. 言語切替で、操作と表示を分ける

[LanguageSwitch.tsx](../src/ui/components/LanguageSwitch/LanguageSwitch.tsx) の `select` と `display` を読み比べる。`useState` の値はボタンの選択表示に使う。初期値の `null` は「まだブラウザーの保存値を確認していない」という意味で、この間はボタンを隠す。ビルド時に出力した英語の HTML とブラウザーでの最初の描画が揃う。

| きっかけ | 表示 | 保存 | 変更の計測 |
| --- | --- | --- | --- |
| 初回の `useEffect` | 保存値があればその言語、なければ英語 | なし | なし |
| JP / EN を押す | 選んだ言語 | 同じ言語でも保存を試みる | 変更したときだけ |
| `pageshow.persisted` で復元 | 有効な保存値があるときだけ更新 | なし | なし |

`display` は文書の `lang` を設定し、[showSelectedLanguage](../src/ui/components/LanguageSwitch/showSelectedLanguage.ts) で出力済みの日英の本文を切り替える。ボタンだけが選択状態を React の描画に使うので、ここでは Context を増やしていない。保存できないときも表示は切り替わる。

**試す**　JP を二度押す。[tracking.ts](../src/contexts/Analytics/tracking.ts) の `trackLanguageChange` にブレークポイントを置くと、二度目に `from` と `to` が一致する。変更の計測を `language` に依存する Effect に移すと、初回や履歴復元をどう区別するかも考えてみる。

## 2. プロフィールの文字位置を測る

[Profile.tsx](../src/ui/components/Profile/Profile.tsx) はビルド時に本文を組み立てる。ブラウザーで実際の字幅を測る部分だけを [ProfileAlignment.tsx](../src/ui/components/Profile/ProfileAlignment.tsx) に切り出した。`return null` でも `useLayoutEffect` は実行される。

屋号を一文字ずつ別の要素に分けると字間に影響しうる。そこで `Range` で既存の文字列の末尾の a、商、會を測り、CSS 変数に位置を渡す。幅が変われば `ResizeObserver` が測り直す。解除できない `document.fonts.ready` の完了処理には、終了後の書き込みを避ける判定がある。

**試す**　PC で幅を変え、開発者ツールで `.container` の `--wordmark-about-offset` と `--wordmark-kai-offset` を確認する。座標を表示のたびに JSX に渡さずに済む理由が見える。

## 3. 封筒の開閉で、直前の状態を使う

[useMobileContact.ts](../src/ui/widgets/ContactMail/useMobileContact.ts) の `linkRef` は動かない操作領域を指す。測る対象を固定しておくと、中で紙飛行機が浮いても判定が揺れない。封筒は次の一行で開閉する。

```ts
setActive(open => rect.top <= top + (open ? 48 : 36))
```

`open` は更新直前の状態。固定ヘッダー下端までの距離が 36px 以下で開き、戻りは 48px を超えて閉じる。監視の登録と解除は [observeContactLayout.ts](../src/ui/widgets/ContactMail/observeContactLayout.ts)、実際のメール操作は [activateContactMail.ts](../src/ui/widgets/ContactMail/activateContactMail.ts) で追える。

**試す**　距離を 50 → 40 → 35 → 40 → 50px と変える。同じ 40px でも往路は閉じ、復路は開いたままになる。

## 4. 名刺とイラストを拡大する

[ImageViewer.tsx](../src/ui/widgets/ImageViewer/ImageViewer.tsx) の `selection` が `null` なら拡大表示はない。画像を選ぶと `createPortal` で表示先を `document.body` 直下にする。選択状態の管理は、元の名刺やギャラリーの配下に残る。

名刺の拡大を閉じるときだけ `flushSync` がある。同じクリックが `document` に届いたとき、[名刺側](../src/ui/components/BusinessCard/BusinessCardImages.tsx) はポインターの下にある要素を調べる。その時点で拡大画像が残っていると、元の名刺を判定できない。

イラストは [bindArtworkDialog.ts](../src/ui/widgets/ImageViewer/bindArtworkDialog.ts) がネイティブの `dialog` とフォーカスを、[bindArtworkZoom.ts](../src/ui/widgets/ImageViewer/bindArtworkZoom.ts) が倍率と移動を扱う。

**試す**　Tab でイラストを選び、Enter で開いて Esc で閉じる。元の画像にフォーカスが戻ることを確認する。次に再生中の名刺を開閉し、時計がどう動くか比べる。

## 5. QR の粒子をどこで動かすか

[QRArtwork.tsx](../src/ui/widgets/QRArtwork/QRArtwork.tsx) が静止状態の SVG を作り、[QRArtworkLink.tsx](../src/ui/widgets/QRArtwork/QRArtworkLink.tsx) に `children` として渡す。ここではテーマを他の UI と共有するので `useTheme` を使う。

- React が保持する `linked` は、図柄にリンク先を付けるかどうかを決める。
- [bindQRInteraction.ts](../src/ui/widgets/QRArtwork/bindQRInteraction.ts) はホバー、押下、キャンセル、履歴復元を判定する。
- [createQRParticles.ts](../src/ui/widgets/QRArtwork/createQRParticles.ts) は各粒子の位置を保持し、`requestAnimationFrame` で SVG に反映する。静止したら描画ループを止める。

初期化した Effect の戻り値で入力監視を外して描画を終了する。テーマ変更は別の Effect で既存の粒子に渡すので、押したまま配色が変わっても時計を作り直さずに済む。

**試す**　PC で図柄からポインターを外すと 230ms で集まる。拡散中に図柄からホームへ進み、「戻る」で同じ文書が BFCache から復元されれば、遷移時の位置から 960ms で集まる。再読込では静止状態から始まる。[読み込み中のタップと失敗時の扱い](qr-code.md) も確認する。
