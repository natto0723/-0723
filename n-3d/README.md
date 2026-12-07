# N — 3Dキャラクターモデル

キャラクターシート（`ref-sheet-1.png`, `ref-sheet-2.png`）を元に、Three.js でプロシージャルに組み立てたトゥーン調の3Dモデルです。

| ファイル | 内容 |
|---|---|
| `index.html` | ビューア（アニメーション切替・ボーン表示・カラー変更・GLB書き出し） |
| `N.glb` | リグ・スキン・アニメーション入り glTF 2.0 バイナリ（gltf-validator：エラー 0） |

## 仕様
- 単位：メートル、Y軸が上、+Z が正面。身長は約 1.80m（髪と厚底ソールを含む。設定身長 178cm）
- 三角形 約 32,700、頂点 約 21,900、マテリアル別のスキンメッシュ 18 個、1頂点あたり最大4ウェイト
- ボーン 27 本（Unity Humanoid 準拠の名前）
  `Hips > Spine > Chest > Neck > Head`、`Left/RightShoulder > UpperArm > LowerArm > Hand`、
  `Left/RightUpperLeg > LowerLeg > Foot > Toes`
- 表情ボーン：`Left/RightEye`（scale.y で瞬き・ウインク）、`Left/RightBrow`（rotation.z で眉の角度）、`Mouth`（scale.y で口の開き）

## アニメーション（30fps、その場モーション）
| クリップ | 秒 | 内容 |
|---|---|---|
| Idle | 4.0 | 呼吸・視線・瞬き |
| Walk | 1.0 | 歩きループ |
| Run | 0.7 | 走りループ |
| Wave | 2.4 | 右手を振る |
| Irritated | 2.0 | 腕組み・首振り・つま先トントン（シートの💢） |
| HappyWink | 2.0 | ウインクして揺れる（シートの♪） |
| Pockets | 3.0 | ポケットに手を入れた立ち姿 |

## エンジンへの取り込み
- **Unity**：`N.glb` を glTFast か UniGLTF で読み込み、Rig を Humanoid に設定。表情ボーンはオプション扱い。
- **Godot 4**：そのまま `.glb` をインポート。AnimationPlayer に7クリップが入ります。
- **Unreal / Blender**：glTF インポートで Skeletal Mesh とアニメーションとして読み込めます。

書き出し時のマテリアルは PBR（MeshStandard）です。トゥーン調の見た目はエンジン側のトゥーンシェーダーとアウトライン（反転ハル）で再現してください。
