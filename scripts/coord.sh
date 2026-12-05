#!/usr/bin/env bash
# Coordination TASKS.md / BOARD.md sans conflit, sur la branche séparée `coord`
# (main reste propre : seuls les commits de code y apparaissent).
# Chaque écriture repart de origin/main, commit sans toucher ton dossier de travail,
# et réessaie si quelqu'un a poussé entre-temps (push refusé = on recommence).
#
#   coord.sh status NOM            board (15 dernières lignes) + tes tâches + prochaine tâche dispo
#   coord.sh claim  ID NOM         prend une tâche libre ([ ] -> [~], pour: NOM)
#   coord.sh set    ID STATUT      STATUT = ' ' | ~ | r | x
#   coord.sh add    "LIGNE"        ajoute une tâche (ligne complète "- [ ] Txx | ...")
#   coord.sh edit   ID "LIGNE"     remplace la ligne de la tâche ID (chef)
#   coord.sh board  NOM "MESSAGE"  ajoute "[HH:MM] NOM: MESSAGE" au board
#   coord.sh sync                  passe en [x] les tâches [r] dont la PR (branche ID) est mergée
#   coord.sh tasks                 affiche tout TASKS.md
#   coord.sh init                  (chef, une fois) crée la branche coord
set -u
R=origin; B=coord; T=TASKS.md; M=BOARD.md

fetch() { local k; for k in 1 2 3 4 5 6 7 8 9 10; do git fetch -q "$R" "$B" 2>/dev/null && return 0; sleep "0.$((RANDOM % 9 + 1))"; done
          echo "ERREUR: fetch impossible (réseau ?)"; exit 1; }
show()  { git show "$R/$B:$1" 2>/dev/null; }

# update FICHIER MESSAGE FONCTION [args...] : FONCTION lit stdin, écrit stdout, code 2 = refus
update() {
  local f=$1 msg=$2; shift 2
  local i tmp idx blob tree c
  for i in $(seq 1 25); do
    fetch
    tmp=$(mktemp); idx=$(mktemp)
    if ! show "$f" | "$@" > "$tmp"; then rm -f "$tmp" "$idx"; exit 2; fi
    blob=$(git hash-object -w "$tmp")
    GIT_INDEX_FILE=$idx git read-tree "$R/$B"
    GIT_INDEX_FILE=$idx git update-index --add --cacheinfo "100644,$blob,$f"
    tree=$(GIT_INDEX_FILE=$idx git write-tree)
    c=$(git commit-tree "$tree" -p "$R/$B" -m "$msg")
    rm -f "$tmp" "$idx"
    if git push -q "$R" "$c:refs/heads/$B" 2>/dev/null; then
      git fetch -q "$R" "$B" 2>/dev/null
      echo "OK: $msg"; return 0
    fi
    sleep "$((i / 5)).$((RANDOM % 9 + 1))"
  done
  echo "ERREUR: push impossible après 25 essais, réessaie"; exit 1
}

f_claim() { awk -v id="$1" -v who="$2" '
  { if ($0 ~ "^- \\[.\\] "id" \\|") { found=1
      if ($0 !~ "^- \\[ \\]") { print "DEJA PRISE: " $0 > "/dev/stderr"; bad=1 }
      else if ($0 ~ /\(proposée\)/) { print "PAS VALIDEE PAR LE CHEF: " $0 > "/dev/stderr"; bad=1 }
      else if ($0 !~ "pour: (-|"who") ") { print "ASSIGNEE A QUELQU UN D AUTRE: " $0 > "/dev/stderr"; bad=1 }
      sub(/^- \[ \]/, "- [~]"); sub(/pour: - /, "pour: " who " ") }
    print }
  END { if (!found) { print "TACHE INTROUVABLE: " id > "/dev/stderr"; exit 2 } if (bad) exit 2 }'; }
f_set() { awk -v id="$1" -v st="$2" '
  { if ($0 ~ "^- \\[.\\] "id" \\|") { found=1; $0 = "- [" st "]" substr($0, 6) } print }
  END { if (!found) { print "TACHE INTROUVABLE: " id > "/dev/stderr"; exit 2 } }'; }
f_edit() { LINE="$2" awk -v id="$1" '
  { if ($0 ~ "^- \\[.\\] "id" \\|") { found=1; print ENVIRON["LINE"]; next } print }
  END { if (!found) { print "TACHE INTROUVABLE: " id > "/dev/stderr"; exit 2 } }'; }
f_append() { cat; printf '%s\n' "$1"; }
f_add() {
  local id; id=$(printf '%s' "$1" | grep -oE '^- \[ \] T[0-9]+ \|' | grep -oE 'T[0-9]+') \
    || { echo "FORMAT INVALIDE (attendu: - [ ] Txx | titre | pour: .. | modèle: .. | skill: .. | zone: .. | dep: ..)" >&2; return 2; }
  local cur; cur=$(cat)
  if printf '%s\n' "$cur" | grep -qE "^- \[.\] $id \|"; then echo "ID DEJA UTILISE: $id (prends le suivant)" >&2; return 2; fi
  printf '%s\n%s\n' "$cur" "$1"; }

cmd=${1:-}; shift || true
case "$cmd" in
  status)
    fetch; who=${1:?nom}
    echo "== BOARD (15 dernières) =="; show "$M" | tail -15
    show "$T" | awk -v who="$who" '
      /^- \[.\] T[0-9]+ \|/ { split($0, p, " \\| "); id=substr(p[1], 7); st[id]=substr($0,4,1); line[id]=$0; order[++n]=id
                              num=substr(id,2)+0; if (num>max) max=num }
      END {
        print "== TES TACHES =="; mine=0
        for (k=1;k<=n;k++) { id=order[k]; l=line[id]; if (l !~ "pour: "who" ") continue; mine=1
          d=l; sub(/.*dep: /, "", d); wait=""
          if (st[id]==" " && d!="-") { m=split(d, ds, /[ ,]+/); for (j=1;j<=m;j++) if (ds[j]!="" && st[ds[j]]!="x") wait=wait " " ds[j] "[" st[ds[j]] "]" }
          print l (wait!="" ? "   <- attend:" wait : "") }
        if (!mine) print "(aucune)"
        print "== PROCHAINE TACHE DISPO =="
        for (k=1;k<=n;k++) { id=order[k]; l=line[id]
          if (st[id]!=" " || l ~ /\(proposée\)/) continue
          d=l; sub(/.*dep: /, "", d); ok=1
          if (d!="-") { m=split(d, ds, /[ ,]+/); for (j=1;j<=m;j++) if (ds[j]!="" && st[ds[j]]!="x") ok=0 }
          if (!ok) continue
          if (l ~ "pour: "who" ") { print l; found=1; break }
          if (!other && l ~ /pour: - /) other=l }
        if (!found) print (other ? other : "(aucune)")
        printf "== PROCHAIN ID LIBRE == T%02d\n", max+1 }' ;;
  claim) update "$T" "chore(tasks): claim $1 ($2)" f_claim "$1" "$2" ;;
  set)   update "$T" "chore(tasks): $1 -> [$2]"   f_set   "$1" "$2" ;;
  add)   update "$T" "chore(tasks): add task"     f_add   "$1" ;;
  edit)  update "$T" "chore(tasks): edit $1"      f_edit  "$1" "$2" ;;
  board) update "$M" "chore(board): message $1"     f_append "[$(date +%H:%M)] $1: $2" ;;
  sync)
    merged=$(gh pr list --state merged --limit 50 --json headRefName -q '.[].headRefName' 2>/dev/null) || { echo "ERREUR: gh"; exit 1; }
    fetch; n=0
    for id in $(show "$T" | grep -oE '^- \[r\] T[0-9]+' | grep -oE 'T[0-9]+'); do
      if printf '%s\n' "$merged" | grep -qx "$id"; then update "$T" "chore(tasks): $id -> [x]" f_set "$id" x >/dev/null && n=$((n+1)); fi
    done
    echo "OK: $n tâche(s) passée(s) en [x]" ;;
  tasks) fetch; show "$T" ;;
  init)
    if git ls-remote --exit-code --heads "$R" "$B" >/dev/null 2>&1; then echo "OK: branche $B déjà là"; exit 0; fi
    git fetch -q "$R" main 2>/dev/null || true
    tmp=$(mktemp -d)
    git show "$R/main:$T" > "$tmp/$T" 2>/dev/null || printf '%s\n' '# Tâches' '`[ ]` libre · `[~]` en cours · `[r]` PR ouverte · `[x]` mergée (modifié uniquement via scripts/coord.sh)' 'Format : - [ ] ID | titre | pour: pseudo ou - | modèle: haiku/sonnet/opus | skill: nom ou - | zone: dossier | dep: IDs ou -' '' > "$tmp/$T"
    git show "$R/main:$M" > "$tmp/$M" 2>/dev/null || printf '%s\n' '# Board (une ligne par message, ajout en bas uniquement)' > "$tmp/$M"
    idx=$(mktemp)
    GIT_INDEX_FILE=$idx git read-tree --empty
    for f in "$T" "$M"; do GIT_INDEX_FILE=$idx git update-index --add --cacheinfo "100644,$(git hash-object -w "$tmp/$f"),$f"; done
    c=$(git commit-tree "$(GIT_INDEX_FILE=$idx git write-tree)" -m "chore(tasks): init coordination branch")
    rm -rf "$tmp" "$idx"
    git push -q "$R" "$c:refs/heads/$B" && echo "OK: branche $B créée (TASKS.md + BOARD.md)" ;;
  *) sed -n '2,17p' "$0"; exit 1 ;;
esac
