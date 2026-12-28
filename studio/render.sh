#!/bin/sh
# Renders every picture on the site. Finished files are skipped, so it can be stopped and run again.
set -e
cd "$(dirname "$0")"
mkdir -p out/seq
[ -f oak.png ] || python tex.py
python full.py
for n in seam ledger identity world; do [ -f out/w_$n.done ] || { python work.py $n 1920 1200 36 && touch out/w_$n.done && echo "DONE work $n"; }; done
python seq.py 1920 1200 28 out/seq 71; python seq.py 1280 800 18 out/seq
python pack.py
