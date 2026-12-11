#!/usr/bin/env bash
# snapshot/c5d1 を c5d1 の SHA-256(snapshot/c5d1.sha256)と、src/ を現行正式版の SHA-256(src.sha256)と照合する。
# 使い方: bash tests/verify_hashes.sh [src|snapshot|all]   (既定 all)
# 2026-12-06 MISSION 06.5-A 正式採用で src/ は 06.5-A になった。src.sha256 は正式版を公開するたびに更新する。
# 注意: MISSION の作業中は src/index.html の不一致が「正常」になる(公開時に src.sha256 を更新)。
set -u
cd "$(dirname "$0")/.."
rc=0
for t in ${1:-all}; do
  case $t in
    all) dirs="snapshot/c5d1 src";; snapshot) dirs="snapshot/c5d1";; src) dirs="src";; *) echo "unknown: $t"; exit 2;;
  esac
  for d in $dirs; do
    LIST=snapshot/c5d1.sha256; [ "$d" = src ] && LIST=src.sha256
    echo "== $d ($LIST)"; (cd "$d" && sha256sum -c "$OLDPWD/$LIST") || rc=1
    n=$(cd "$d" && find . -type f | wc -l); echo "files: $n (expected 13)"; [ "$n" = 13 ] || rc=1
  done
done
exit $rc
