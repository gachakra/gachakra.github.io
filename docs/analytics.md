# 操作と閲覧の計測

「どこまで表示されたか」「何を操作したか」「もう一度試したか」を分けて見る。

## イベント

| イベント | 記録するタイミング | 固有のパラメータ |
| --- | --- | --- |
| `theme_change` | 配色を別の色に変更 | `from_theme`, `to_theme` |
| `language_change` | 表示言語を変更 | `from_language`, `to_language` |
| `signature_interact` | ヘッダーの「の」に直接ホバー、または QR ページへのリンクを操作 | `interaction_type` = hover / open_qr |
| `contact_interact` | デスクトップの連絡先にホバーし、アドレスの表示条件（`is-address-active` と `has-address-space`）がともに成立 | `interaction_type` = hover |
| `contact_click` | メールリンクの起動操作。送信完了は判定できない | `contact_control` = desktop / mobile_envelope / mobile_plane |
| `qr_interact` | 粒子が動く QR にホバー、またはタッチして離した時。外部カメラでのスキャンは対象外 | `interaction_type` = hover / press |
| `business_card_open` | 名刺を拡大表示 | `card_side` = front / back |
| `artwork_open` | イラストをビューアで開く | `artwork_id` |
| `artwork_zoom` | 操作で倍率が実際に変化 | `artwork_id`, `zoom_direction` = in / out |
| `sample_open` | 図やコードのダイアログを開く | `project_id`, `sample_id` |
| `sample_playback` | 再生ボタンを操作 | `project_id`, `sample_id`, `playback_action` = pause / resume / replay |
| `sample_copy` | クリップボードへの書き込みに成功 | `project_id`, `sample_id` |
| `section_view` | トップページの見出しなどの目印が 50% 以上、連続 1 秒表示された時。同じページで計測を続けている間は各箇所 1 回 | `section_id` |

ホバーは領域内でポインターが動いてから 500 ms 留まった場合に、領域を離れるまで 1 回だけ数える。通過、スクロールで中断したホバー、タッチによる疑似ホバー、装飾の連動は含めない。ホバーからユーザーの意図までは断定できない。

連絡先の表示スペースが足りない場合はホバーを記録せず、同じ領域に留まっていても次のポインター移動から再び判定できる。メールリンクの起動操作は別に数える。計測を再開した時点でポインターが「の」・連絡先・QR の上にある場合、その領域を一度離れて入り直すまでホバーを数えない。

操作イベントには同じページで同名のイベントが初めてなら `interaction_stage=first`、2 回目以降は `repeat` を付ける。たとえば、別の絵を順番に開いても 2 枚目は repeat になる。別ページへの移動、再読込、計測停止でリセットする。履歴からページが復元された時（`pageshow.persisted` が true）も、次の操作はイベント名ごとに first から始まる。再訪者を表す値ではない。

`section_view` は表示の目安として操作と分ける。バックグラウンド、ダイアログや拡大画像で隠れている時間を除外する。本文を読了したかは判定しない。

## GA4 で見る時

- 探索で「イベント名」を行に、「総ユーザー数」「イベント数」を値に設定する。複数の操作をした人数を集計する時は、対象のイベント名をまとめて絞り込む。各行のユーザー数を足すと、両方の操作をした人を重複して数える。
- 見たい内訳を[イベント スコープのカスタム ディメンション](https://support.google.com/analytics/answer/14239696?hl=ja)に登録する。繰り返しは `interaction_stage`、色は `to_theme`、作品は `artwork_id`、コードは `sample_id` と `playback_action` で比較できる。
- SNS、GitHub、Packagist など外部リンクのクリックは [拡張計測機能](https://support.google.com/analytics/answer/9216061?hl=ja)の離脱クリックが有効か確認し、`click` のリンク先で見る。サイト側からの追加送信は行わない。

## 実装と回帰確認

`src/contexts/Analytics/events.ts` が送信項目、`tracking.ts` が操作別の入口、`googleAnalytics.ts` が既存タグとの接続を担う。React の操作は成立箇所から直接呼ぶ。移行中の JavaScript は操作結果のみを通知し、`observeInteractions.ts` が固定値を確認する。名刺を差し替える時は、拡大を開く画像の `data-card-side` と `notonza:image-open` の対応を維持する。

検証は静的出力を使う。本番オリジンの条件を模擬する場合も、最初のリクエストから外部通信を遮断し、タグをスタブに置き換えて `dataLayer` のコマンドを確認する。

1. ローカル、プレビュー、停止済み、保存設定を読めない環境ではタグもイベントも発生しない。本番相当の模擬環境では初期化は 1 回。
2. 設定復元、同じ色や言語の再選択、サンプルの自動再生、画像の初期表示やリサイズ、コピー失敗、QR のスクロール・複数指・キャンセルでは対応する操作イベントが発生しない。
3. 手動操作とキーボード操作で二重送信しない。カスタムパラメータにメールアドレス、リンク先、生の DOM テキスト、コピー内容、利用者 ID を入れない。Google タグの自動収集項目は別途確認する。
4. 見出し表示直後にモーダルを開き、閉じた位置で 1 秒待つと 1 件。再度同じ見出しを表示しても増えない。
5. 同一ページと別タブからの停止で監視を解除する。停止前から継続中だったホバー、QR 押下、コピーの結果を再開後に送信しない。停止中の操作は保存しない。
6. 「の」・連絡先・QR にポインターを置いたまま停止・再開し、同じ領域内で 1 px 動かして 500 ms 待っても 0 件。離れて入り直した時は first。連絡先は表示スペースがない時に 0 件、その後初めて表示できた時に first。
7. トップと QR で配色を変更して履歴を往復する。BFCache からの復元自体では操作を記録せず、各復元後の手動変更は first、repeat の順に各 1 件。タグの再初期化や監視の重複がないことも確認する。

## 名刺・イラストの確認

- 名刺の表裏は `BusinessCardImages` のキーで区別する。タイピング、印刷された QR の出現、再生の中断・再開では操作イベントを送らない。QR ページのタッチ操作だけが `qr_interact` の press になる。
- 作品は画像 URL やタイトルに依存せず、`sheep`、`monkey`、`rabbit`、`dragon` で区別する。画像生成時は `scripts/optimize-artwork.py` が作品ごとの ID とタイトルの対応をチェックする。
- 作品の登場時、スクロール時、150 ms 以上の長押し、拡大解除後のタイトル表示は 0 件。短いタップやキーボードで実際にビューアを開くと 1 件。高解像度画像に切り替わっても追加しない。
