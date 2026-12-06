# Artifact → Claude Code 引き継ぎ記録(2026-12-06)

出典: ユーザーの移行指示(以下「引き継ぎ文」)と、本セッションで Artifact から読み取った実物。
引き継ぎ文にしか根拠が無い記述は【引き継ぎ文】と明記する。実物で確認したものは【確認済み】。

## 1. Artifact(読み取りのみ。変更していない)
- slug `66ad1cf4-d847-4586-bcba-35ced3e04eb5` / タイトル「SELECTEAR 3Dバトルスタジオ」/ 公開範囲 owner【確認済み】
- 最新版 `1796535446-c5d1`(MISSION 06 実装)【確認済み: get_artifact / list_files】
- 13ファイル。サーバーの sha256 と `snapshot/c5d1.sha256` は全件一致、取得したファイルも全件一致【確認済み】
- 外部読み込み: three.js r128(cdnjs)と Google Fonts のみ【確認済み】
- `index.html` にタイトル/ホーム/ガチャ画面の記述は 0 件【確認済み】。それらの所在は**不明**(ユーザー確認待ち。探索していない)。
- 版履歴(新しい順): c5d1(M06) / 5666(M05修正) / ab16(M05) / 45ab(M04) / 42f1(M03) / 248f / 2625 / 9250 / c189【引き継ぎ文】。248f 以前と MISSION 01/02 の対応は**未確認**。

## 2. 入手できた素材 / 入手できなかった素材
| 素材 | 状態 |
|---|---|
| 公開版 c5d1 全13ファイル | **入手済み**(Artifact ツールで取得、SHA-256 一致)→ `snapshot/c5d1/` |
| 06.5-A 作業版 pub8 `index.html` | **未入手**(`/home/claude/m3/` はこの環境に存在しない。Artifact にも未保存) |
| `SELECTEAR_dev_record.md` | **未入手** |
| `backup/index_before_mission03/04/05/05fix/06/065A_*.html` | **未入手** |
| テスト一式 `m4_test.py m5_test.py m7_test.py m8_test.py m8_unit.py m10_test.py m10b_test.py m8_diff.py m10_diff.py m9_probe.py` | **未入手** |

未入手分は推測で再作成していない。ユーザーから受け取り次第、§2 の手順で取り込む。
- pub8 → `snapshot/06.5A-wip/index.html`(c5d1 との差分を `docs/diff_c5d1_to_065A.diff` に出す。`src/` へは適用しない)
- 開発記録 → `docs/SELECTEAR_dev_record.md`(06.5 / 06.5-A は「未承認・未公開」として追記)
- バックアップ → `backup/`
- テスト → `tests/legacy/`(パス依存のみ引数化。ロジックは変えない)→ c5d1 に対して実行し `tests/baseline/results/` へ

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
