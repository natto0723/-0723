SELECTEAR Unity版 ― ステップ1：タイトル＆ホーム

【入れ方】
1. この「_Project」フォルダを、Unityプロジェクトの「Assets」フォルダの中にコピーする
   （エクスプローラーで Assets フォルダへドラッグ）
2. Unityに戻ると読み込みが始まるので、終わるまで待つ
3. 上のメニュー「Selectear」→「Setup Title Scene」を押す
4. 「作りました」と出たら OK → ▶（Play）を押す

【確かめること】
・タイトル画面が出て、タイトルBGMが流れる
・画面をクリックすると、効果音が鳴ってホーム（風野）に切り替わり、BGMも変わる
・右の4つのボタンを押すと、Console に「〇〇 が押されました」と出る（シーン移動は次のステップ）

【中身】
Scenes/   … Title.unity（手順3で自動で作られる）
Scripts/  … TitleHomeController.cs（画面とBGMの切り替え）
Editor/   … SetupTitleScene.cs（シーンを自動で組み立てるメニュー）
Art/ Audio/ … 画像と音
Fonts/    … IPA Pゴシック（Web版でも日本語を表示するため。ライセンスは IPA_Font_License.txt）
