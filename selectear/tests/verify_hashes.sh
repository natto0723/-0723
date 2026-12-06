#!/usr/bin/env bash
# snapshot/c5d1 と src/ を、Artifact 公開版 c5d1 の SHA-256 と照合する。
# 使い方: bash tests/verify_hashes.sh [src|snapshot|all]   (既定 all)
# 注意: src/ は MISSION で index.html が変わるため、変更後は index.html の不一致が「正常」になる。
set -u
cd "$(dirname "$0")/.."
LIST=snapshot/c5d1.sha256
rc=0
for t in ${1:-all}; do
  case $t in
    all) dirs="snapshot/c5d1 src";; snapshot) dirs="snapshot/c5d1";; src) dirs="src";; *) echo "unknown: $t"; exit 2;;
  esac
  for d in $dirs; do
    echo "== $d"; (cd "$d" && sha256sum -c "$OLDPWD/$LIST") || rc=1
    n=$(cd "$d" && find . -type f | wc -l); echo "files: $n (expected 13)"; [ "$n" = 13 ] || rc=1
  done
done
exit $rc
