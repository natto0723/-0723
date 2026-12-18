/* SELECTEAR SHOP — 商品データ（表示画面とは分けて管理する）
   price は チップ。kind：
     pack       … 購入すると所持品に「未開封パック」が入り、開封するとキャラクターカードが count 枚出る（重複あり）
     once       … 1回だけ買える（キャラ・スキン）。所持済みなら再購入不可
     consumable … 何回でも買える（消費アイテム）
   stock：-1＝無制限／数字＝このセーブデータで買える回数
   enabled：false＝準備中（並ぶが買えない）
   pop：棚に貼るPOP札 [種類, 文字]。種類は rec（ピンク）／hot（オレンジ）／new（黄）／lim（赤）。なければ貼らない
   FOOD はアジトで仲間へのプレゼントに使える（1個ずつ減る）
   ※ FOOD 以外の商品の効果はまだ本編へ反映しない（所持品に入るだけ） */
window.SHOP_CATS = [
  { id: "ALL", jp: "すべて" },
  { id: "CARD", jp: "カード・パック" },
  { id: "CHARACTER", jp: "キャラクター" },
  { id: "COSMETIC", jp: "スキン・装飾" },
  { id: "ITEM", jp: "消費アイテム" },
  { id: "FOOD", jp: "フード・ドリンク" },
  { id: "SPECIAL", jp: "限定・イベント" },
  { id: "EXCHANGE", jp: "ポイント交換" }
];
window.SHOP_PRODUCTS = [
  { product_id: "card_pack_001", name: "STANDARD PACK", jp: "スタンダードパック", category: "CARD", kind: "pack", count: 3, price: 500, currency: "CHIP", rarity: "NORMAL", stock: -1, enabled: true, pop: ["rec", "ヌルのおすすめ！"],
    desc: "キャラクターカードが3枚入ったパック。同じカードが出ることもある。", art: "img/back_charge.webp" },
  { product_id: "card_pack_002", name: "PREMIUM PACK", jp: "プレミアムパック", category: "CARD", kind: "pack", count: 5, price: 1500, currency: "CHIP", rarity: "RARE", stock: -1, enabled: true,
    desc: "キャラクターカードが5枚入ったパック。", art: "img/back_gold.webp" },
  { product_id: "chara_utsugi", name: "UTSUGI", jp: "卯都木 海渡", category: "CHARACTER", kind: "once", price: 10000, currency: "CHIP", rarity: "EPIC", stock: -1, enabled: true,
    desc: "キャラクター（仮）。購入すると所持品に入る。", art: "img/f_utsugi.webp" },
  { product_id: "chara_kobukuda", name: "KOBUKUDA", jp: "小福田 彪流", category: "CHARACTER", kind: "once", price: 10000, currency: "CHIP", rarity: "EPIC", stock: -1, enabled: true,
    desc: "キャラクター（仮）。購入すると所持品に入る。", art: "img/f_kobukuda.webp" },
  { product_id: "skin_frame_gold", name: "GOLD FRAME", jp: "カード枠：ゴールド", category: "COSMETIC", kind: "once", price: 2500, currency: "CHIP", rarity: "RARE", stock: -1, enabled: true,
    desc: "カードの枠を金色にする装飾（仮）。", art: "img/back_gold.webp" },
  { product_id: "skin_frame_holo", name: "HOLO FRAME", jp: "カード枠：ホログラム", category: "COSMETIC", kind: "once", price: 3000, currency: "CHIP", rarity: "EPIC", stock: -1, enabled: true,
    desc: "カードの枠をホログラムにする装飾（仮）。", art: "img/back_custom.webp" },
  { product_id: "item_potion", name: "POTION", jp: "回復薬", category: "ITEM", kind: "consumable", price: 100, currency: "CHIP", rarity: "NORMAL", stock: -1, enabled: true,
    desc: "消費アイテム（仮）。何個でも買える。", art: "img/back_heal.webp" },
  { product_id: "item_boost", name: "BOOST", jp: "チップブースト", category: "ITEM", kind: "consumable", price: 200, currency: "CHIP", rarity: "NORMAL", stock: -1, enabled: true,
    desc: "消費アイテム（仮）。何個でも買える。", art: "img/back_spd.webp" },
  { product_id: "food_gummi", name: "ELIX GUMMI", jp: "エリクスグミ", category: "FOOD", kind: "consumable", price: 100, currency: "CHIP", rarity: "NORMAL", stock: -1, enabled: true,
    desc: "ぶどう味のグミ。アジトで仲間にプレゼントできる。", art: "img/food_gummi.webp" },
  { product_id: "food_soda", name: "ELIX SODA", jp: "エリクスソーダ", category: "FOOD", kind: "consumable", price: 120, currency: "CHIP", rarity: "NORMAL", stock: -1, enabled: true,
    desc: "紫のソーダ。アジトで仲間にプレゼントできる。", art: "img/food_soda.webp" },
  { product_id: "food_chips", name: "ELIX CHIPS", jp: "エリクスチップス", category: "FOOD", kind: "consumable", price: 150, currency: "CHIP", rarity: "NORMAL", stock: -1, enabled: true, pop: ["new", "NEW"],
    desc: "ポテトチップス。アジトで仲間にプレゼントできる。", art: "img/food_chips.webp" },
  { product_id: "food_ice", name: "SELECT ICE", jp: "セレクトアイス 紫芋", category: "FOOD", kind: "consumable", price: 150, currency: "CHIP", rarity: "NORMAL", stock: -1, enabled: true,
    desc: "紫芋のアイスバー。アジトで仲間にプレゼントできる。", art: "img/food_ice.webp" },
  { product_id: "food_noodle", name: "ELIX NOODLE", jp: "エリクスヌードル", category: "FOOD", kind: "consumable", price: 180, currency: "CHIP", rarity: "NORMAL", stock: -1, enabled: true,
    desc: "カップ麺。アジトで仲間にプレゼントできる。", art: "img/food_noodle.webp" },
  { product_id: "food_energy", name: "ELIX ENERGY", jp: "エリクスエナジー", category: "FOOD", kind: "consumable", price: 200, currency: "CHIP", rarity: "NORMAL", stock: -1, enabled: true, pop: ["hot", "人気No.1"],
    desc: "エナジードリンク。アジトで仲間にプレゼントできる。", art: "img/food_energy.webp" },
  { product_id: "food_chiki", name: "TIER CHIKI", jp: "ティアチキ", category: "FOOD", kind: "consumable", price: 220, currency: "CHIP", rarity: "NORMAL", stock: -1, enabled: true,
    desc: "レジ横のフライドチキン。アジトで仲間にプレゼントできる。", art: "img/food_chiki.webp" },
  { product_id: "food_choco", name: "ELIX TOWN", jp: "エリクスの街", category: "FOOD", kind: "consumable", price: 250, currency: "CHIP", rarity: "NORMAL", stock: -1, enabled: true,
    desc: "星形のチョコレート菓子。アジトで仲間にプレゼントできる。", art: "img/food_choco.webp" },
  { product_id: "food_smoke", name: "ELIX SMOKE", jp: "エリクススモーク", category: "FOOD", kind: "consumable", price: 300, currency: "CHIP", rarity: "NORMAL", stock: -1, enabled: true,
    desc: "タバコ。アジトで仲間にプレゼントできる。", art: "img/food_smoke.webp" },
  { product_id: "food_whisky", name: "ELIX WHISKY Clear", jp: "エリクスウイスキー", category: "FOOD", kind: "consumable", price: 800, currency: "CHIP", rarity: "RARE", stock: -1, enabled: true,
    desc: "ウイスキー。アジトで仲間にプレゼントできる。", art: "img/food_whisky.webp" },
  { product_id: "sp_winter_pack", name: "WINTER PACK", jp: "ウィンターパック", category: "SPECIAL", kind: "pack", count: 4, price: 800, currency: "CHIP", rarity: "LIMITED", stock: 3, enabled: true, pop: ["lim", "限定"],
    desc: "限定パック（仮）。このセーブデータで3回まで買える。", art: "img/back_memory.webp" },
  { product_id: "ex_title_001", name: "TITLE", jp: "称号：はじめての交換", category: "EXCHANGE", kind: "once", price: 0, currency: "POINT", rarity: "NORMAL", stock: -1, enabled: false,
    desc: "ポイント交換は準備中。", art: "img/back_sup.webp" }
];
