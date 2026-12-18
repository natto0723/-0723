"""Turn the recorded motions (tools/spec/capture.js) into selectear_gacha/spec/data.json + frame thumbnails.

usage: python3 tools/spec/build_spec.py <capture dir> <text.json> selectear_gacha
"""
import glob
import json
import os
import sys

from PIL import Image

cap, text_path, out = sys.argv[1], sys.argv[2], sys.argv[3]
texts = json.load(open(text_path, encoding="utf-8"))

# sound files: key -> (file, 効果音ラボ title, 使いどころ)
SEFILE = {
    "hitS": ("se_b_hit_s.mp3", "打撃2", "小ダメージ"),
    "hitM": ("se_b_hit_m.mp3", "打撃3", "中ダメージ"),
    "hitL": ("se_b_hit_l.mp3", "打撃4", "大ダメージ・ヒットストップ"),
    "crit": ("se_b_crit.mp3", "K.O.", "会心の一撃（6以上）"),
    "heavy": ("se_b_heavy.mp3", "爆発2", "重い一撃（全体攻撃）"),
    "fire": ("se_b_fire.mp3", "ドラゴンが火を吐く", "龍炎"),
    "clang": ("se_b_guard.mp3", "ロボットを強く殴る", "装甲で防ぐ"),
    "guard": ("se_b_guard.mp3", "ロボットを強く殴る", "装甲・分析で防ぐ"),
    "kyuin": ("se_b_skill.mp3", "居合抜き1", "skillカットイン"),
    "skillcut": ("se_b_skill.mp3", "居合抜き1", "skillカットイン"),
    "shatter": ("se_b_shatter.mp3", "ガラスが割れる1", "シールド割れ"),
    "barrierBreak": ("se_b_shatter.mp3", "ガラスが割れる1", "シールド割れ"),
    "abil": ("se_b_ability.mp3", "敵ユニット出現", "abilityカットイン"),
    "power": ("se_b_power.mp3", "火炎魔法1", "パワーアップ系"),
    "powerUp": ("se_b_power.mp3", "火炎魔法1", "パワーアップ系"),
    "buff": ("se_b_power.mp3", "火炎魔法1", "パワーアップ系"),
    "barrier": ("se_b_barrier.mp3", "氷魔法1", "バリア系"),
    "barrierUp": ("se_b_barrier.mp3", "氷魔法1", "バリア系"),
    "ice": ("se_b_ice.mp3", "氷魔法で凍結", "凍結"),
}
# synthesised sounds (no file yet)
SYNTH = {
    "crowd": "ざわめき", "siren": "サイレン", "whoosh": "風切り", "dodon": "ドドン", "count": "カウント", "heal": "回復チャイム",
    "poison": "毒のゴボゴボ", "chain": "鎖", "drop": "落下", "deathHit": "致命打", "death": "ロスト", "cute": "キラキラ",
    "evade": "回避のシュッ", "stampPon": "ハンコ", "coinsDown": "コインがこぼれる", "coin": "コイン", "tear": "破れる",
    "register": "レジ", "cleanse": "浄化", "heartbeat": "心音", "revive": "蘇生", "bigheal": "大回復", "stab": "ジャキン",
    "flick": "はじく", "fanfare": "ファンファーレ", "lose": "敗北", "knock": "ノック", "snap": "パチン", "roar": "咆哮",
    "gurgle": "ゴボゴボ", "rainbow": "虹", "steps": "足音", "glitch": "グリッチ", "drone": "低い持続音", "tick2": "チクタク",
    "munch": "もぐもぐ", "glug": "ゴクゴク", "eerie": "不気味", "vault": "金庫", "pagin": "パキン", "shakin": "シャキン",
    "gachakon": "ガチャコン", "turn": "ターン", "click": "クリック", "win": "勝利", "charge": "チャージ",
    "hitS": "打撃（小）", "hitM": "打撃（中）", "hitL": "打撃（大）", "kyuin": "キュイン", "buff": "バフ", "barrier": "バリア",
    "power": "パワー", "ice": "氷", "fire": "炎", "shatter": "割れる", "abil": "ability", "heavy": "重い一撃", "crit": "会心",
}
# animation steps
STEP = {
    "hit": "被弾（揺れ・赤フラッシュ・数字）", "atk": "攻撃", "multi": "連続攻撃", "heal": "回復の光と数字", "buff": "バフ表示", "poison": "毒",
    "restrain": "拘束の鎖", "lost": "ロスト（カードが砕ける）", "debt": "借金", "repay": "返済", "mana": "◆の増減", "cleanse": "浄化",
    "revive": "蘇生", "bigheal": "大回復", "guard": "ガード", "dodge": "回避（ダッシュ）", "powerhit": "強打", "cover": "かばう",
    "turn": "ターン開始カットイン", "stuck": "動けない", "cast": "カードを出す", "collect": "取り立て", "endure": "耐える", "rage": "激怒",
    "vomit": "吐く", "home": "帰る", "reveal": "正体がバレる", "ikasama": "イカサマ", "resultScreen": "結果画面", "weaken": "ダウン",
    "confuse": "パニック", "fear": "恐怖", "regen": "再生", "focus": "集中", "abilityCut": "abilityカットイン", "word": "文字",
    "flash": "画面フラッシュ", "shake": "画面揺れ", "banner": "バナー", "sparks": "火花", "useAbility": "ability発動", "useSkill": "skill発動",
    "rise": "浮き上がる", "reachFx": "リーチ演出", "miniRoul": "ミニルーレット", "ikaSpot": "イカサマのスポット", "luckyWheel": "ルーレット",
    "bubble": "吹き出し", "bankFlash": "所持金が光る", "approach": "近づく", "streak": "光の軌跡", "spawn": "出現", "debtChip": "借金チップ",
    "fly": "飛ぶ",
    # battle page's own effects
    "abFull": "全画面abilityカットイン", "camera": "カメラが寄る（＋集中線）", "heavy": "重い一撃（画面全体）", "dmg": "ダメージ", "cut": "カットイン",
    "roul": "ルーレット", "combo": "掛け合い", "lunge": "踏み込み", "siren": "サイレン", "redout": "赤い画面", "shield": "シールド", "st": "状態表示",
    "money": "◆の増減", "line": "セリフ", "snd": "効果音",
}
SKIP_STEP = {"word", "bubble", "snd", "streak", "sparks", "rise", "fly"}


def steps_of(ev):
    out, last = [], None
    for t, kind, n in ev:
        if kind not in ("L", "X"):
            continue
        base, _, arg = n.partition(":")
        if base in SKIP_STEP and not arg:
            continue
        label = STEP.get(base, base)
        if base in ("buff", "word", "banner") and arg:
            label = f"{label}「{arg}」" if base != "buff" else f"バフ「{arg}」"
        elif base in ("word", "bubble"):
            continue
        if label == last:
            continue
        out.append([t, label]); last = label
    return out[:24]


def se_of(ev):
    out = []
    for t, kind, n in ev:
        if kind == "F":
            f = SEFILE.get(n)
            out.append([t, n, "file", f[1] if f else n, f[0] if f else ""])
        elif kind == "S":
            out.append([t, n, "synth", SYNTH.get(n, n), ""])
    # collapse rapid repeats (tick, coin...) into one with a count
    res = []
    for e in out:
        if res and res[-1][1] == e[1] and e[0] - res[-1][0] - res[-1][5] * 0 < 1500:
            res[-1][5] += 1
            continue
        res.append(e + [1])
    return res


recs = []
for f in sorted(glob.glob(os.path.join(cap, "rec_*.json"))):
    recs += json.load(open(f, encoding="utf-8"))
ORDER = ["ability", "skill", "special", "charge", "buff", "debuff", "cutin"]
recs.sort(key=lambda r: (ORDER.index(r["tab"]), r["i"]))

os.makedirs(os.path.join(out, "spec"), exist_ok=True)
items = []
for r in recs:
    text = ""
    if r["tab"] in texts and r["i"] < len(texts[r["tab"]]):
        text = texts[r["tab"]][r["i"]]
    # the frames of one motion go into one strip image (fewer files to publish)
    ims = []
    for j in range(r["frames"]):
        src = os.path.join(cap, "frames", f'{r["id"]}_{j}.jpg')
        if os.path.exists(src):
            im = Image.open(src).convert("RGB"); im.thumbnail((400, 400)); ims.append(im)
    strip, nfr = None, len(ims)
    if ims:
        w, h = ims[0].size
        sheet = Image.new("RGB", (w * nfr, h))
        for j, im in enumerate(ims): sheet.paste(im, (w * j, 0))
        strip = f'spec/{r["id"]}.webp'
        sheet.save(os.path.join(out, strip), "WEBP", quality=62, method=6)
    items.append({"id": r["id"], "tab": r["tab"], "tabName": r["tabName"], "i": r["i"], "name": r["name"], "sub": r["sub"], "text": text,
                  "dur": r["dur"], "strip": strip, "nfr": nfr, "steps": steps_of(r["ev"]), "se": se_of(r["ev"])})

# per sound: which animations use it
use = {}
for it in items:
    for s in it["se"]:
        use.setdefault((s[2], s[1]), []).append(it["id"])
sounds = []
seen_files = set()
for k, (f, title, what) in SEFILE.items():
    if f in seen_files:
        continue
    seen_files.add(f)
    keys = [kk for kk, v in SEFILE.items() if v[0] == f]
    ids = sorted({i for kk in keys for i in use.get(("file", kk), [])}, key=lambda x: [it["id"] for it in items].index(x))
    sounds.append({"kind": "file", "file": f, "title": title, "what": what, "keys": keys, "used": ids})
for (kind, k), ids in sorted(use.items(), key=lambda x: -len(x[1])):
    if kind == "synth":
        sounds.append({"kind": "synth", "key": k, "title": SYNTH.get(k, k), "used": sorted(set(ids), key=lambda x: [it["id"] for it in items].index(x))})

json.dump({"items": items, "sounds": sounds}, open(os.path.join(out, "spec", "data.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(items), "motions,", sum(i["nfr"] for i in items), "frames,", len(sounds), "sounds")
