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

## 絶対ルール
1. Artifact(slug `66ad1cf4-d847-4586-bcba-35ced3e04eb5`)は**読み取りのみ**。削除・上書き・公開変更をしない。公開はユーザーの明示承認があるときだけ。
2. Three.js 3D戦闘画面(カメラ `placeCamera`/`LAND_PAN`・照明・背景・床・キャラ配置 `SLOT`・2Dスプライト方式)を変えない。変更が必要なら MAX モードで提案のみ。
3. 仕様を推測で補わない。記録に無いものは「不明/未確認」と書いてユーザーに聞く。
4. 未検証のものを「完成」「動作確認済み」と書かない。実機未検証は常に明記。
5. 外部ライブラリを増やさない(three.js r128 のみ)。3Dモデル化はしない。Web 版のコードは Unity 前提にしない(Unity は別工程)。
6. 時短してよいのは「読む範囲」「出力の長さ」「再実行の重複」だけ。検証の省略は禁止。
7. MISSION の完了報告後は停止し、承認を待つ。MISSION の途中は、細かく止まらずに進める。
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
- `snapshot/c5d1/` 公開版 c5d1 の不変原本(13ファイル)。`snapshot/c5d1.sha256` が照合表。**編集禁止**。
  - このコンテナは root 実行のため `chmod a-w` では書き込みを防げない。保護は SHA-256 照合と git で担保する。
- `snapshot/06.5A-wip/` 06.5-A 作業版(前セッションの pub8)。未公開・未承認。c5d1 との差分は `docs/diff_c5d1_to_065A.diff`。
- `src/` 作業用。初期値は c5d1 と同一。
- `vendor/three/three.min.js` three@0.128.0(テスト専用。cdnjs r128 とバイト一致を確認済み)。本番の `index.html` は cdnjs を読むまま。
- `docs/` 開発記録 `SELECTEAR_dev_record.md`(MISSION 06 まで。06.5/06.5-A は未追記)、引き継ぎ・既知の問題・仕様要約。
- `handover_materials.sha256` 前セッションから回収した51件の照合表。
- `tests/` テスト。`tests/legacy/` は前セッションのテスト10本(原本のまま。パス固定あり、未改修)。`tests/baseline/` は c5d1 の基準、`tests/baseline/results/legacy/` は前セッションの結果 JSON 21件。`tests/shots/` は作業出力(git 管理外)。
- `backup/` 各 MISSION 開始前の `index_before_<mission>_<版>.html`。

## コマンド
```bash
cd selectear
bash tests/verify_hashes.sh                 # snapshot と src を c5d1 の SHA-256 と照合
(cd src && python3 -m http.server 8765 --bind 127.0.0.1) &   # 配信(ビルド不要)
node tests/baseline_shots.mjs http://127.0.0.1:8765 tests/shots/<名前>   # 4サイズ撮影+コンソール/フック確認
node tests/compare_shots.mjs tests/baseline/initial tests/shots/<名前>    # 基準との画素一致判定
```
撮影条件: three は vendor を返す / Google Fonts 遮断(コンソールの `net::ERR_FAILED` 1件は既知で無害)/ `prefers-reduced-motion: reduce`(静止描画)/ deviceScaleFactor 1 / Chromium + SwiftShader。

## 回帰の最小セット(全モード共通の下限)
1. 初期状態の画素差分(4サイズ: 1280×720 / 844×390 / 667×375 / 390×844)
2. MISSION 05 選択(`m5_test`)  3. MISSION 06 移動・調整UI(`m8_test`, `m8_unit`)
4. 手札/詳細(`m4_test`)、06.5-A 以降は `m10_test`/`m10b_test`
5. コンソールエラー(フォント取得失敗以外ゼロ)
※ `tests/legacy/` の Python テストは未改修で、この環境ではまだ動かない(Python の playwright 1.63.0 未導入、パスが `/home/claude/m3` 固定)。最初に回帰が必要になった MISSION で整える。

## 守る契約
- 確認用フック `window.__studio.{info,time,screen,sel,mv}`(06.5-A で `handStow` 追加)を消さない。
- z-index(c5d1 実物で確認): `#hud 20 < #selMark 25 < #hand 30 < #tuneUI 35 < #cardDetail 40 < #note 55 < #loading/#fail 60`。
  - 06.5-A で `#handBtn` 30 が加わる(`#hand` と同じ層)。`#tuneUI` は 06.5-A でも 35 のまま(引き継ぎ文の「28→35」は誤記と確認済み)。
- イベント: `hand:select` / `hand:clear` / `card:use-request`(受け手は未実装)/ `actor:select` / `actor:move`。

## MISSION 終了時
開発記録へ10項目(番号/状態/版/変更ファイル/機能/検証済み/未検証・未解決/次への引き継ぎ/既存への影響/承認状態)を追記。提案と確定仕様は分けて書く。
