"""旧テストの結果 JSON(観測値)を項目ごとに比較する。判定はせず、違う項目を列挙するだけ。
使い方: python3 tests/compat/compare_results.py <旧.json> <新.json> [表示件数]
数値は差が 1e-6 以下なら同じとみなす。片方にしか無い項目も列挙する。
"""
import json, sys

def flat(o, p="", out=None):
    out = {} if out is None else out
    if isinstance(o, dict):
        for k, v in o.items(): flat(v, f"{p}.{k}" if p else str(k), out)
    elif isinstance(o, list):
        if not o: out[p] = []
        for i, v in enumerate(o): flat(v, f"{p}[{i}]", out)
    else: out[p] = o
    return out

def same(a, b):
    if isinstance(a, bool) or isinstance(b, bool): return a == b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)): return abs(a - b) <= 1e-6
    return a == b

old, new = (flat(json.load(open(f))) for f in sys.argv[1:3])
limit = int(sys.argv[3]) if len(sys.argv) > 3 else 40
diff = [k for k in old if k in new and not same(old[k], new[k])]
only_old = [k for k in old if k not in new]; only_new = [k for k in new if k not in old]
print(f"項目: 旧 {len(old)} / 新 {len(new)} / 共通 {len(old) - len(only_old)} / 値が違う {len(diff)} / 旧のみ {len(only_old)} / 新のみ {len(only_new)}")
for k in diff[:limit]: print(f"  DIFF {k}: {json.dumps(old[k], ensure_ascii=False)} -> {json.dumps(new[k], ensure_ascii=False)}")
for k in only_old[:limit]: print(f"  旧のみ {k}: {json.dumps(old[k], ensure_ascii=False)[:80]}")
for k in only_new[:limit]: print(f"  新のみ {k}: {json.dumps(new[k], ensure_ascii=False)[:80]}")
