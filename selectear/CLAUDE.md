# SELECTEAR 3Dバトルスタジオ — Claude Code 作業ルール

このフォルダ(`selectear/`)だけが SELECTEAR の作業範囲。リポジトリ直下の `index.html` などは**別プロジェクト**なので触らない。
応答は日本語。セッションが切れたら、この CLAUDE.md と `docs/` から再開し、記録に無いことは再確認する。

## 体制(2026-12-06 確定)
- **ユーザー=総監督・プロデューサー**: 最終決定権。方向性・世界観・仕様・優先順位・予算感の判断、完成物の承認。
- **Claude Code=開発・実装責任者**: ソース調査・編集、Three.js/UI/ゲームシステム実装、バグ修正・動作検証、Git 管理・バックアップ、MISSION ごとの開発記録。
- **チャッピー(ChatGPT)=設計・UX・品質支援**: 仕様・設計、UI/UX 提案、Claude 向け実装プロンプト作成、Claude の報告のレビュー、テスト観点の指摘。
- 指示の多くは GPT 経由で来る。報告は GPT がそのままレビューできる形で書く(下の「報告の型」)。
- 重大でないバグ・不具合・仕様の隙間は、Claude Code が妥当な判断で埋めて進めてよい。埋めた内容は報告に「判断で補ったこと」として必ず書く。重大なもの(データ消失・既存機能の破壊・仕様の根幹)は止まって聞く。

## 方針(2026-12-06 ユーザー回答)
- 公開先は **Artifact**。Web ページとして展開するのが主。対象は **iPhone(Safari)と Windows(Chrome/Edge)**。
- 素材の権利はすべてユーザーが保有。必要な素材はユーザーに依頼する。
- 将来は **Unity** も選択肢。時期の目安は「3Dバトルシーンが完成したら検討に入れるかもしれない」(未確定)。それまでは Web(three.js r128)で開発する。Unity 向け仕様書はユーザーが保有しており、必要なら依頼する。
- 関連ページと仕様書の場所は `docs/references.md`。

## 変更・承認ルール(2026-12-06 ユーザー確定。目標: 承認待ちで開発を止めない)
| 作業内容 | 承認 |
|---|---|
| 通常のバグ修正 / UIの微調整 / テスト・検証 / バックアップ作成 / 開発記録の更新 | 不要 |
| アニメーション・演出追加 | 不要(既存仕様の範囲内) |
| 新機能の実装 | 仕様確定後は不要 |
| 既存(確定済み)仕様の変更 / 大規模な設計変更 / データ構造・セーブ形式の変更 | **必要** |
| ファイル削除・上書き(重要ファイル) | **原則必要** |
| 公開・本番反映(Artifact への公開) | **必要** |
| 作業範囲を大幅に超える変更 | **必要** |
- 共通: 迷ったら止めて相談 / 実装前に変更範囲と影響を確認 / 無関係なファイルを変えない / 作業後に変更内容・テスト結果・問題点を報告 / 復元できるようバックアップを維持。
- 作業ブランチへの git commit・push は記録とバックアップの一部として行ってよい(公開とは別)。

## 絶対ルール
> 2026-12-07 ユーザーが「全ての規制とルールを解除する。君の思うように作ってくれ」と指示(HEAT ミッション)。以後も正式版の上書きだけは確認してから行う(安全側の自主運用)。

1. 正式版 Artifact(slug `66ad1cf4-d847-4586-bcba-35ced3e04eb5`)への公開・上書きは**ユーザーの明示承認があるときだけ**。削除・共有範囲の変更はしない。公開は `src/` から、公開後にサーバーの SHA-256 を `src.sha256` と照合し `docs/publish_log.md` に記録する。
2. Three.js 3D戦闘画面(カメラ `placeCamera`/`LAND_PAN`・照明・背景・床・キャラ配置 `SLOT`・2Dスプライト方式)を変えない。変更が必要なら MAX モードで提案のみ。
3. 仕様を推測で補わない。記録に無いものは「不明/未確認」と書いてユーザーに聞く。
4. 未検証のものを「完成」「動作確認済み」と書かない。実機未検証は常に明記。
5. 外部ライブラリを増やさない(three.js r128 のみ)。3Dモデル化はしない。Web 版のコードは Unity 前提にしない(Unity は別工程)。
6. 時短してよいのは「読む範囲」「出力の長さ」「再実行の重複」だけ。検証の省略は禁止。
7. 承認が必要なのは上の「変更・承認ルール」で「必要」の作業だけ。それ以外は自律的に進め、まとめて報告する。
8. 変更は `src/index.html` のみ(既定)。無関係なリファクタリング・分割・バンドラ導入はしない。

## 開発モード(作業の最初に「モード+一行の理由」を宣言。トークン消費はモードで調整する)
- **LIGHT — 節約モード(通常使用)**: 小さな修正・文章整理・単純な調査。必要なファイルだけ読む。回答は結論と必要事項に絞る。検証=変更箇所+初期状態の画素差分+コンソール。
- **STANDARD — 標準モード(通常開発)**: UI機能・操作フロー・複数ファイルの連携。影響範囲と既存機能を確認し、実装後に必要なテスト(回帰の最小セット)を行う。
- **MAX — 品質優先モード(重要工程)**: 戦闘システムの中核、データ構造・セーブ・ターン管理、大規模な仕様変更、重大な不具合、カメラ/照明/床の変更。調査・設計→承認→実装。十分な検証を行う。
- 節約は「読む範囲・出力の長さ・再実行の重複」で行う。検証の省略と、未確認の完了扱いはしない。

## 報告の型(GPT レビュー用。LIGHT は1〜4だけでよい)
1. モードと理由 2. やったこと(変更ファイル・要点) 3. 検証結果(合格/不合格/未実施) 4. 判断で補ったこと・未解決
5. 既存への影響 6. 未検証(実機など) 7. 次の提案・承認してほしいこと

## フォルダ
- `snapshot/c5d1/` 旧正式版 c5d1 の不変原本(13ファイル。復元用)。`snapshot/c5d1.sha256` が照合表。**編集禁止**。
  - このコンテナは root 実行のため `chmod a-w` では書き込みを防げない。保護は SHA-256 照合と git で担保する。
- `snapshot/06.5A-wip/` 06.5-A 作業版(前セッションの pub8)。2026-12-06 正式採用(現行正式版と同一バイト)。c5d1 との差分は `docs/diff_c5d1_to_065A.diff`。
- `src/` 作業用。公開中の正式版は 06.5-A(版 1796598514-7c24、照合表 `src.sha256`)。src には未公開の MISSION 07 が入っている(公開時に `src.sha256` を更新)。
- `vendor/three/three.min.js` three@0.128.0(テスト専用。cdnjs r128 とバイト一致を確認済み)。本番の `index.html` は cdnjs を読むまま。
- `docs/publish_log.md` Artifact 公開記録(版・URL・復元方法)。
- `docs/` 開発記録 `SELECTEAR_dev_record.md`(MISSION 07 まで)、引き継ぎ・既知の問題・仕様要約。
- `handover_materials.sha256` 前セッションから回収した51件の照合表。
- `tests/` テスト。`tests/legacy/` は前セッションのテスト10本(原本のまま。パス固定あり、未改修)。`tests/baseline/` は c5d1 の基準、`tests/baseline/results/legacy/` は前セッションの結果 JSON 21件。`tests/shots/` は作業出力(git 管理外)。
- `backup/` 各 MISSION 開始前の `index_before_<mission>_<版>.html`。

## コマンド
```bash
cd selectear
bash tests/verify_hashes.sh                 # snapshot/c5d1 を c5d1.sha256、src を src.sha256 と照合
(cd src && python3 -m http.server 8765 --bind 127.0.0.1) &   # 配信(ビルド不要)
node tests/baseline_shots.mjs http://127.0.0.1:8765 tests/shots/<名前>   # 4サイズ撮影+コンソール/フック確認
node tests/compare_shots.mjs tests/baseline/initial tests/shots/<名前>    # 基準との画素一致判定
```
撮影条件: three は vendor を返す / Google Fonts 遮断(コンソールの `net::ERR_FAILED` 1件は既知で無害)/ `prefers-reduced-motion: reduce`(静止描画)/ deviceScaleFactor 1 / Chromium + SwiftShader。

## 回帰の最小セット(全モード共通の下限)
1. 初期状態の画素差分(4サイズ: 1280×720 / 844×390 / 667×375 / 390×844)
2. MISSION 05 選択(`m5_test`)  3. MISSION 06 移動・調整UI(`m8_test`, `m8_unit`)
4. 手札/詳細(`m4_test`)、06.5-A 以降は `m10_test`/`m10b_test`、MISSION 07 以降は `node tests/m07_cmd_panel.cjs <URL> vendor/three/three.min.js <出力先>`
5. コンソールエラー(フォント取得失敗以外ゼロ)
※ Python テストは `tests/compat/`(参照先を新環境向けに置換した版。`run_all.sh`)で実行する。`tests/legacy/` は原本のまま。全13本で30分超かかるので、背景実行は時間制限を長めにする。

## 守る契約
- 確認用フック `window.__studio.{info,time,screen,sel,mv,handStow,cmd,heat,heatAdd,target}` を消さない(`cmd` は MISSION 07、`heat`/`heatAdd` は HEAT、`target` は VISION)。
- z-index: `#hud 20 < #selMark 25 < #hand 30 = #handBtn 30 = #cmdPanel 30 < #tgtUI 33 < .fxBtn 34 < #tuneUI 35 < #cardDetail 40 < #fxLayer 50 < #intro 52 < #note 55 < #loading/#fail 60`。
  - `#tuneUI` は 06.5-A でも 35 のまま(引き継ぎ文の「28→35」は誤記と確認済み)。
- イベント: `hand:select` / `hand:clear` / `card:use-request`(受け手は未実装)/ `actor:select` / `actor:move` / `command:select`(MISSION 07。受け手は HEAT/VISION の演出のみ)/ `skill:execute`(VISION。受け手は未実装)。
- ユーザー提供の参考イメージは `docs/vision/`。

## MISSION 終了時
開発記録へ10項目(番号/状態/版/変更ファイル/機能/検証済み/未検証・未解決/次への引き継ぎ/既存への影響/承認状態)を追記。提案と確定仕様は分けて書く。
