#!/bin/sh
# Tous les essais, quatre à la fois (au-delà, l'ordinateur s'essouffle et les essais ratent pour rien) :
#   sh tests/tout.sh [seulement ces suites]      Sort en erreur si un seul rate.
cd "$(dirname "$0")/.." && export T=$(mktemp -d) && E=0 && Q=${1:-.}
{ echo "habits X=1 node tests/habits.cjs"; for i in 1 2; do echo "reveil$i PART=$i/2 node tests/reveil.cjs"; done; for i in 4 3 2 1; do echo "ecran$i PART=$i/4 node tests/ecran.cjs"; done; for i in 1 2; do echo "travail$i PART=$i/2 node tests/travail.cjs"; done
  for f in matin style avenir reprise connexion meteo resto formations potes reglages accueil cours salon entrees; do [ -f tests/$f.cjs ] && echo "$f X=1 node tests/$f.cjs"; done; echo "serveur X=1 node tests/serveur.mjs"; for f in plan dates calcul moyenne copie recherche listes; do echo "$f X=1 node tests/$f.cjs"; done; } | grep -E "^[^ ]*($Q)[^ ]* " |
  xargs -P 4 -L 1 sh -c 'n=$1; shift; d=$(date +%s); env "$@" > "$T/$n" 2>&1; echo $? > "$T/$n.code"; echo $(($(date +%s) - d)) > "$T/$n.s"' _
for c in "$T"/*.code; do f=${c%.code}; [ "$(cat "$c")" = 0 ] || E=1; echo "[$(basename "$f"), $(cat "$f.s") s] $(cut -c1-420 "$f")"; done; rm -rf "$T"; exit $E
