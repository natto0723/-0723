# 公開記録(Artifact)

| 日付 | 用途 | タイトル | slug | 版 | URL | 元ソース |
|---|---|---|---|---|---|---|
| (〜2026-12-06) | 正式版 旧版(c5d1) | SELECTEAR 3Dバトルスタジオ | 66ad1cf4-d847-4586-bcba-35ced3e04eb5 | 1796535446-c5d1 | https://claude.ai/artifact/DgNp6n9uu6phWuGkMuCW9S | snapshot/c5d1 |
| 2026-12-06 | **実機確認用(非正式・06.5-A 未採用)** | SELECTEAR 06.5-A TEST | b5ea02d8-f360-4a8f-8f43-1d03c4f3968a | 1796577940-ff2d | https://claude.ai/artifact/PTtK8y7tbiwNj7r5evVPr9 | snapshot/06.5A-wip(無改変) |
| 2026-12-06 | **正式版(現行)= MISSION 06.5-A 正式採用** | SELECTEAR 3Dバトルスタジオ | 66ad1cf4-d847-4586-bcba-35ced3e04eb5 | **1796598514-7c24** | https://claude.ai/artifact/DgNp6n9uu6phWuGkMuCW9S | src/(= snapshot/06.5A-wip) |

## 正式版 1796598514-7c24(MISSION 06.5-A 正式採用)
- 公開方法: base_version 1796535446-c5d1 の上に index.html の1ファイルだけ差し替え(素材12件は既存のまま)。
- 公開後、サーバー13ファイルの SHA-256 が `src.sha256` と全件一致(index.html 06afce3a…)。
- 公開前テスト: 初期表示 4サイズ画素一致 / m4・m5・m10・m10b 基準と一致 / m8 は時刻依存項目のみ差 / コンソールはフォント遮断のみ。
- **復元方法**: `snapshot/c5d1/index.html`(= backup/index_before_mission065A_v1796535446-c5d1.html、SHA-256 d59bfaae…)を同じ Artifact へ index.html として再公開すれば c5d1 の内容に戻る(素材は共通)。Artifact の版履歴にも 1796535446-c5d1 が残っている。
- テスト Artifact「SELECTEAR 06.5-A TEST」は残置(扱いはユーザー判断)。

## 06.5-A TEST(MISSION 06.5-A 実機確認用ビルド公開)
- 公開ファイル13件(index.html + a/ 12件)。サーバー側 SHA-256 はローカルと全件一致(index.html `06afce3a…`)。`<title>` の書き換えも無し。
- 公開範囲: 作成者のみ(private)。共有はユーザーが判断。
- ページ内の表示タイトル(タブ名)は `UI_TEXT.title` により「SELECTEAR 3Dバトルスタジオ」のまま(ソース無改変のため)。Artifact 名で区別する。
- 公開前テスト: 初期状態画素差分 4サイズ全一致(c5d1 基準)/ 簡易操作確認 3サイズ(1280×720・844×390・390×844)全合格 / コンソールエラーはフォント遮断1件のみ / 旧テスト互換実行(2026-12-06, docs/test_reports)は同一バイトで実施済み・回帰なし。
- 正式版 c5d1 は公開後も 1796535446-c5d1 のまま(get_artifact で確認)。
- 2026-12-06 実機確認: ユーザーが iPhone で確認、正常・「一旦いい感じ」・追加修正なし(docs/SELECTEAR_dev_record.md)。

## 2026-12-07 プレビュー公開: SELECTEAR HEAT — 熱量プレビュー(正式版とは別 Artifact)
- slug 2db70ef3-aa58-4b12-ba5c-67520e32ab3f / 版 1796680736-3e0f / https://claude.ai/artifact/6eR6BiYpQoiVRVLdiRUXAe
- 内容: src(06.5-A + MISSION 07 + HEAT、index.html SHA-256 a6e73eda…)+ 素材12件。正式版 66ad1cf4 は 1796598514-7c24 のまま

## 2026-12-07 プレビュー更新(VISION)
- 同 slug 2db70ef3… / 版 1796683841-b5eb / index.html SHA-256 edc4d7fa… + a/fx/kazano_cut.webp(新規)。正式版は変更なし

## 2026-12-07 2.5D バトル試作(新規 Artifact)
- slug 7a8c0ed3-6ec6-45c9-95be-ac1172a59f91 / 版 1796684820-8968 / https://claude.ai/artifact/G8hCN7t8qZiVh45WwMXzCY
- 内容: selectear/proto25/(index.html + 素材12件)。本体・正式版とは別

## 2026-12-07 2.5D バトル試作 更新(仕様書ルール版)
- 同 slug 7a8c0ed3… / 版 1796685911-9a9c / index.html SHA-256 6cdad5e6… + 素材20件(mode replace。旧 oni_front・kazano_front・pf_a*/pf_e* は削除)。正式版 66ad1cf4 は変更なし

- 2026-12-07 proto25 UI素材反映: artifact 7a8c0ed3 版 1796687739-4223(前 1796685911-9a9c)https://claude.ai/artifact/G8hCN7t8qZiVh45WwMXzCY 公開範囲 owner。正式版 66ad1cf4 は未変更。commit 31f6ab9
- 2026-12-08 proto25 カメラワーク・疑似モーション: artifact 7a8c0ed3 版 1796690397-6095(前 1796687739-4223)公開範囲 owner。正式版 66ad1cf4 は未変更。commit 38a3bd8
- 2026-12-08 proto25 風野 待機ポーズ差し替え: artifact 7a8c0ed3 版 1796705872-253c(前 1796690397-6095)公開範囲 owner。正式版は未変更。commit f0483b9
- 2026-12-08 proto25 ステージ立体化: artifact 7a8c0ed3 版 1796723958-93f6(前 1796705872-253c)公開範囲 owner。正式版は未変更。commit 1e71265
- 2026-12-08 proto25 風野 白フチに戻す: artifact 7a8c0ed3 版 1796767725-0af9(前 1796723958-93f6)公開範囲 owner。commit bd39927
- 2026-12-09 proto25 小福田 追加: artifact 7a8c0ed3 版 1796838587-a10b(前 1796767725-0af9)公開範囲 owner。正式版 66ad1cf4 は未変更。commit 6216221
- 2026-12-09 proto25 小福田の裏コマンド: artifact 7a8c0ed3 版 1796839413-f1d5(前 1796838587-a10b)公開範囲 owner。正式版は未変更。commit c6e641b
- 2026-12-09 proto25 右上メニュー(イベントコード・開発者モード): artifact 7a8c0ed3 版 1796843258-d156(前 1796839413-f1d5)公開範囲 owner。正式版は未変更。commit 346236b
