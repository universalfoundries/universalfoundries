#!/bin/bash
# SPDX-License-Identifier: Apache-2.0
# Run GF180MCU's public design rules on a drawing, then on three broken copies that must fail.
# Usage: tile/check_rules.sh <folder of public repositories> [python with klayout]
# KLAYOUT may point at the klayout program.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
rules=$(cd "$1" && pwd)/ws/gf180mcuD/libs.tech/klayout/tech/drc/rule_decks
python=${2:-python3}
klayout=${KLAYOUT:-klayout}
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

# The rules come in pieces. The single file beside them, gf180mcu.drc, checked only grid alignment for us.
cp "$rules/layers_def.drc" "$work/"
{ cat "$rules/main.drc"
  for f in "$rules"/*.drc; do
    case $(basename "$f") in antenna*|density*|main*|layers_def*|tail*|*_split*|dummy_metal*|*slot*) ;; *) cat "$f"; echo ;; esac
  done
  cat "$rules/tail.drc"; } > "$work/full.drc"

check() {
  (cd "$work" && "$klayout" -b -r full.drc -rd input="$1.gds" -rd report="$1.lyrdb" -rd topcell=wiring_only_array \
    -rd feol=true -rd beol=true -rd offgrid=true -rd conn_drc=true -rd density=false -rd run_mode=flat \
    -rd metal_top=11K -rd mim_option=B -rd metal_level=5LM -rd table_name=main -rd thr=4 > "$1.log" 2>&1)
  "$python" - "$work/$1.lyrdb" <<'P'
import sys
import klayout.rdb as rdb
d = rdb.ReportDatabase("")
d.load(sys.argv[1])
broken = sorted({d.category_by_id(i.category_id()).name() for i in d.each_item()})
print(sum(1 for _ in d.each_category()), "rules,", d.num_items(), "violations", *broken)
P
}

cd "$here"
"$python" draw_array.py "$work/good.gds"
result=$(check good)
echo "Array: $result"
status=0
[[ $result == *" 0 violations"* ]] || status=1
for change in "COLUMN=0.76 CO.7" "GATE=0.26 PL.2_LV" "LANDING=0.6 PL.3a"; do
  read -r edit rule <<< "$change"
  "$python" -c "import draw_array as d; d.${edit}; d.draw()[0].write('$work/broken.gds')"
  result=$(check broken)
  if [[ $result == *"$rule"* ]]; then echo "Broken on purpose ($edit): caught by $rule"; else echo "Broken on purpose ($edit): MISSED"; status=1; fi
done
exit $status
