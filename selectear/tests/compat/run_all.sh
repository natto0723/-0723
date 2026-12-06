#!/usr/bin/env bash
# 旧テスト10本(参照先だけ新環境向けに置換した版)を、c5d1 と 06.5-A に対して実行する。
# 使い方: bash tests/compat/run_all.sh [出力ディレクトリ]   (既定 tests/shots/compat_<日時>)
# 必要: Python 3.13 + playwright 1.63.0(pip)、Pillow、numpy。ブラウザは /usr/bin/google-chrome(→/opt/pw-browsers/chromium)。
# 対象: pub7=snapshot/c5d1、pub8=snapshot/06.5A-wip、pub6=backup の M05修正版 index.html + c5d1 素材(出力先に組み立てる。素材は c5d1 と同一と照合済み)
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(cd "$HERE/../.." && pwd)"
OUT="${1:-$ROOT/tests/shots/compat_$(date -u +%Y%m%d_%H%M%S)}"
mkdir -p "$OUT/shots" "$OUT/pub6"
cp "$ROOT/backup/index_before_mission06_v1796531817-5666.html" "$OUT/pub6/index.html"
cp -r "$ROOT/snapshot/c5d1/a" "$OUT/pub6/a"
export SELECTEAR_THREE="$ROOT/vendor/three/three.min.js"
export SELECTEAR_PUB6="$OUT/pub6" SELECTEAR_PUB7="$ROOT/snapshot/c5d1" SELECTEAR_PUB8="$ROOT/snapshot/06.5A-wip"
C5="$ROOT/snapshot/c5d1"; WIP="$ROOT/snapshot/06.5A-wip"
cd "$OUT"   # 旧テストは相対パス shots/ に出力する
run() { local name="$1"; shift; local t0=$(date +%s); echo "== $name: $*"; python3 "$HERE/$1" "${@:2}" > "log_$name.txt" 2>&1; local rc=$?; echo "   rc=$rc $(( $(date +%s)-t0 ))s"; echo "$name rc=$rc" >> status.txt; }
run m4_c5d1   m4_test.py   "$C5"  c5d1
run m4_wip    m4_test.py   "$WIP" wip
run m5_c5d1   m5_test.py   "$C5"  c5d1
run m5_wip    m5_test.py   "$WIP" wip
run m8_c5d1   m8_test.py   "$C5"  c5d1
run m8_wip    m8_test.py   "$WIP" wip
run m10_wip   m10_test.py  "$WIP" wip
run m10b_wip  m10b_test.py "$WIP"
run m7_pub6   m7_test.py
run m8_unit   m8_unit.py
run m9_probe  m9_probe.py
run m8_diff   m8_diff.py
run m10_diff  m10_diff.py
echo "ALL DONE" >> status.txt
echo "出力: $OUT"
