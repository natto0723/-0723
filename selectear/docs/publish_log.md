# 公開記録(Artifact)

| 日付 | 用途 | タイトル | slug | 版 | URL | 元ソース |
|---|---|---|---|---|---|---|
| 2026-12-06 | 正式版(既存・変更なし) | SELECTEAR 3Dバトルスタジオ | 66ad1cf4-d847-4586-bcba-35ced3e04eb5 | 1796535446-c5d1 | https://claude.ai/artifact/DgNp6n9uu6phWuGkMuCW9S | snapshot/c5d1 |
| 2026-12-06 | **実機確認用(非正式・06.5-A 未採用)** | SELECTEAR 06.5-A TEST | b5ea02d8-f360-4a8f-8f43-1d03c4f3968a | 1796577940-ff2d | https://claude.ai/artifact/PTtK8y7tbiwNj7r5evVPr9 | snapshot/06.5A-wip(無改変) |

## 06.5-A TEST(MISSION 06.5-A 実機確認用ビルド公開)
- 公開ファイル13件(index.html + a/ 12件)。サーバー側 SHA-256 はローカルと全件一致(index.html `06afce3a…`)。`<title>` の書き換えも無し。
- 公開範囲: 作成者のみ(private)。共有はユーザーが判断。
- ページ内の表示タイトル(タブ名)は `UI_TEXT.title` により「SELECTEAR 3Dバトルスタジオ」のまま(ソース無改変のため)。Artifact 名で区別する。
- 公開前テスト: 初期状態画素差分 4サイズ全一致(c5d1 基準)/ 簡易操作確認 3サイズ(1280×720・844×390・390×844)全合格 / コンソールエラーはフォント遮断1件のみ / 旧テスト互換実行(2026-12-06, docs/test_reports)は同一バイトで実施済み・回帰なし。
- 正式版 c5d1 は公開後も 1796535446-c5d1 のまま(get_artifact で確認)。
- 2026-12-06 実機確認: ユーザーが iPhone で確認、正常・「一旦いい感じ」・追加修正なし(docs/SELECTEAR_dev_record.md)。
