# Artifact → Claude Code 引き継ぎ記録(2026-12-06)

出典: ユーザーの移行指示(以下「引き継ぎ文」)と、本セッションで Artifact から読み取った実物。
引き継ぎ文にしか根拠が無い記述は【引き継ぎ文】と明記する。実物で確認したものは【確認済み】。

## 1. Artifact(読み取りのみ。変更していない)
- slug `66ad1cf4-d847-4586-bcba-35ced3e04eb5` / タイトル「SELECTEAR 3Dバトルスタジオ」/ 公開範囲 owner【確認済み】
- 最新版 `1796535446-c5d1`(MISSION 06 実装)【確認済み: get_artifact / list_files】
- 13ファイル。サーバーの sha256 と `snapshot/c5d1.sha256` は全件一致、取得したファイルも全件一致【確認済み】
- 外部読み込み: three.js r128(cdnjs)と Google Fonts のみ【確認済み】
- `index.html` にタイトル/ホーム/ガチャ画面の記述は 0 件【確認済み】。それらは別の Artifact にある(`docs/references.md`)。
- 版履歴(新しい順): c5d1(M06) / 5666(M05修正) / ab16(M05) / 45ab(M04) / 42f1(M03) / 248f / 2625 / 9250 / c189【引き継ぎ文】。248f 以前と MISSION 01/02 の対応は**未確認**。

## 2. 前セッションからの回収(2026-12-06 完了)
- 前セッション(claude.ai チャット、作業領域 `/home/claude/m3/`)で新しい非公開 Artifact「SELECTEAR handover materials」(slug `bb70a73f-0aaa-4f7f-bc91-a58e9469e97d`、版 `1796542047-7677`)に51件を公開してもらい、こちらで取得。
- 照合: 前セッションの最初の報告の18件・サーバー値・こちらで計算した値が全件一致。pub8 の素材12件は c5d1 と同一(06.5-A は `index.html` のみ変更)。照合表は `handover_materials.sha256`。
- 配置: pub8 → `snapshot/06.5A-wip/`、開発記録 → `docs/`、backup 6件 → `backup/`、テスト10本 → `tests/legacy/`、結果 JSON 21件 → `tests/baseline/results/legacy/`。既存ファイルの上書きなし。`src/` へは未適用。
- 版と MISSION: backup 名から 248f(M03 直前)/42f1(M03)/45ab(M04)/ab16(M05)/5666(M05修正)/c5d1(M06)。248f と M01/02/02.5 の対応、2625・9250・c189 は未確認。
- 前セッション側の手違い: 許可外の一時ファイル `/home/claude/handover_list.tmp` を作成→即削除(本人報告。素材への影響なし)。
- 前セッションの環境: Python 3.13.18 / playwright(Python)1.63.0 / Pillow 13.0.0.post1 / numpy 2.5.3 / ブラウザ `/opt/pw-browsers/chromium`。この環境も Python・Pillow・numpy・ブラウザは同じ。Python の playwright は未導入。

## 3. 新環境の構築結果【確認済み】
- `vendor/three/three.min.js` = npm `three@0.128.0` の `build/three.min.js`。sha256 `9274bbce…2c1ce2`。cdnjs r128 の実ファイルと**バイト一致**(環境差なし)。
- 配信 `python3 -m http.server`、Node 版 Playwright + 事前導入 Chromium(SwiftShader)。
- 旧テストは Python 製の可能性が高い(拡張子 .py)。この環境の Python には Playwright が**未導入**。旧テスト入手後に導入方法を決める(`playwright install` はしない。既存ブラウザ `/opt/pw-browsers/chromium` を指定する)。
- `window.__studio` のキー(c5d1): `failed, info, mv, screen, sel, time`。`mv` のキー: `busy, cur, home, inRange, moveOf, pos, rangeVisible, region, spriteAt, toScreen, tooClose`。`handStow` は c5d1 には無い(06.5-A で追加と引き継ぎ文にある)。

## 4. 基準線(c5d1)【確認済み】
- 初期状態スクリーンショット 4サイズ → `tests/baseline/initial/`(`SHA256SUMS` 付き)
- 撮影条件: three=vendor / Google Fonts 遮断 / `prefers-reduced-motion: reduce` / deviceScaleFactor 1 / 読み込み完了後 1500ms。
  - 前セッションの撮影条件は**未確認**。旧テスト入手後、条件の違いがあれば記録する。
- `src/` 配信を2回、`snapshot/c5d1/` 配信を1回撮影 → 4サイズとも全画素一致(決定的に再現)。
- コンソール: 4サイズともエラーはフォント遮断による `net::ERR_FAILED` 1件のみ。ページ例外 0、素材読み込み失敗 0。
- **旧 Artifact(claude.ai 上の表示)との画素比較は未実施**: claude.ai の表示はログインが必要でこの環境から撮影できない。ファイルは公開版とバイト一致まで確認済み。claude.ai のビューア内(iframe・表示枠の大きさ)での見た目の一致は**未確認**。
- アニメーション有効(通常設定)の状態の撮影・検証は今回未実施(時間で画面が変わるため画素基準には使わない)。
