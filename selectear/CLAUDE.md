# SELECTEAR 3Dバトルスタジオ — Claude Code 作業ルール

このフォルダ(`selectear/`)だけが SELECTEAR の作業範囲。リポジトリ直下の `index.html` などは**別プロジェクト**なので触らない。
応答は日本語。セッションが切れたら、この CLAUDE.md と `docs/` から再開し、記録に無いことは再確認する。

## 絶対ルール
1. Artifact(slug `66ad1cf4-d847-4586-bcba-35ced3e04eb5`)は**読み取りのみ**。削除・上書き・公開変更をしない。公開はユーザーの明示承認があるときだけ。
2. Three.js 3D戦闘画面(カメラ `placeCamera`/`LAND_PAN`・照明・背景・床・キャラ配置 `SLOT`・2Dスプライト方式)を変えない。変更が必要なら MAX モードで提案のみ。
3. 仕様を推測で補わない。記録に無いものは「不明/未確認」と書いてユーザーに聞く。
4. 未検証のものを「完成」「動作確認済み」と書かない。実機未検証は常に明記。
5. 外部ライブラリを増やさない(three.js r128 のみ)。3Dモデル化・Unity 前提にしない。
6. 時短してよいのは「読む範囲」「出力の長さ」「再実行の重複」だけ。検証の省略は禁止。
7. 各 MISSION の完了報告後は停止し、ユーザーの承認を待つ。
8. 変更は `src/index.html` のみ(既定)。無関係なリファクタリング・分割・バンドラ導入はしない。

## 開発モード(作業の最初に「モード+一行の理由」を宣言。迷ったら重い方)
- **LIGHT**: 文言・色・数値・1箇所のCSS/小バグ。該当箇所のみ読む。バックアップ必須。検証=変更箇所+初期状態の画素差分+コンソール。
- **STANDARD**: 通常の 1 MISSION。開発記録+関連コードを読み、方針を3行で提示。検証=回帰の最小セット+関係する全サイズ。
- **MAX**: 設計変更・カメラ/照明/床/構造・公開版差し替え・構成変更。調査と設計→**承認後に**実装。代替案・リスク・復旧手順を出す。

## フォルダ
- `snapshot/c5d1/` 公開版 c5d1 の不変原本(13ファイル)。`snapshot/c5d1.sha256` が照合表。**編集禁止**。
  - このコンテナは root 実行のため `chmod a-w` では書き込みを防げない。保護は SHA-256 照合と git で担保する。
- `snapshot/06.5A-wip/` 06.5-A 作業版(pub8)の置き場。**現時点で未入手**(README 参照)。
- `src/` 作業用。初期値は c5d1 と同一。
- `vendor/three/three.min.js` three@0.128.0(テスト専用。cdnjs r128 とバイト一致を確認済み)。本番の `index.html` は cdnjs を読むまま。
- `docs/` 引き継ぎ事実・既知の問題・仕様要約(確定/提案を区別)。
- `tests/` テスト。`tests/baseline/` は c5d1 の基準。`tests/shots/` は作業出力(git 管理外)。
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
※ 2〜4 のテスト一式は**未入手**(docs/handover.md)。入手するまで実行できない。

## 守る契約
- 確認用フック `window.__studio.{info,time,screen,sel,mv}`(06.5-A で `handStow` 追加)を消さない。
- z-index(c5d1 実物で確認): `#hud 20 < #selMark 25 < #hand 30 < #tuneUI 35 < #cardDetail 40 < #note 55 < #loading/#fail 60`。
  - 引き継ぎ文の「06.5-A で `#tuneUI` 28→35」は c5d1 実物と食い違う(c5d1 で既に 35)。06.5-A 側の値は作業版未入手のため**未確認**(docs/known-issues.md)。
- イベント: `hand:select` / `hand:clear` / `card:use-request`(受け手は未実装)/ `actor:select` / `actor:move`。

## MISSION 終了時
開発記録へ10項目(番号/状態/版/変更ファイル/機能/検証済み/未検証・未解決/次への引き継ぎ/既存への影響/承認状態)を追記。提案と確定仕様は分けて書く。
