#!/bin/sh
# Tous les essais, côte à côte : sh tests/tout.sh [seulement ces suites]. Sort en erreur si un seul rate.
cd "$(dirname "$0")/.." && T=$(mktemp -d) && E=0 && Q=${1:-.}
lance() { n=$1; shift; echo "$n" | grep -Eq "$Q" || return 0; (d=$(date +%s); "$@" > "$T/$n" 2>&1; echo $? > "$T/$n.code"; echo $(($(date +%s) - d)) > "$T/$n.s") & }
lance plan node tests/plan.cjs; lance moyenne node tests/moyenne.cjs; lance serveur node tests/serveur.mjs
for i in 1 2 3 4; do lance ecran$i env PART=$i/4 node tests/ecran.cjs; done
for f in style reveil travail avenir habits commun; do [ -f tests/$f.cjs ] && lance $f node tests/$f.cjs; done
wait; for c in "$T"/*.code; do f=${c%.code}; [ "$(cat "$c")" = 0 ] || E=1; echo "[$(basename "$f"), $(cat "$f.s") s] $(cut -c1-420 "$f")"; done; rm -rf "$T"; exit $E
