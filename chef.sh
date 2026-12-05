#!/usr/bin/env bash
# Installation CHEF — à lancer UNE fois, dans le dossier du kit dézippé :
#   bash chef.sh <url-du-repo-github-vide> [pseudo]
# Exemple : bash chef.sh https://github.com/t3a1/vca-2026.git t3a1
# - pousse tout le kit sur le repo (les participants en ont besoin)
# - crée la branche coord (TASKS.md + BOARD.md), main reste propre
# - repo déjà créé avec l'ancien kit ? copie les nouveaux fichiers dedans, commit, puis relance ce script
# - masque chez toi seulement les fichiers participant (rien n'est supprimé sur GitHub)
# - crée ton CLAUDE.local.md (rôle chef)
set -e
URL=${1:-}; WHO=${2:-t3a1}
cd "$(dirname "$0")"
[ -f CLAUDE.md ] && [ -f roles/chef.md ] || { echo "Lance ce script depuis le dossier du kit."; exit 1; }

if [ ! -d .git ]; then
  [ -n "$URL" ] || { echo "Usage : bash chef.sh <url-du-repo-github-vide> [pseudo]"; exit 1; }
  git init -q -b main
  git remote add origin "$URL"
  chmod +x scripts/coord.sh chef.sh participant.sh 2>/dev/null || true
  git add -A
  git commit -qm "chore: ajouter le kit de coordination"
  git push -q -u origin main
  echo "OK : kit poussé sur $URL"
else
  git pull -q --rebase origin main 2>/dev/null || true
fi

# suivi des tâches sur la branche coord (main reste propre pour le jury)
bash scripts/coord.sh init
if git ls-files --error-unmatch TASKS.md >/dev/null 2>&1 || git ls-files --error-unmatch BOARD.md >/dev/null 2>&1; then
  git rm -q --ignore-unmatch TASKS.md BOARD.md
  git commit -qm "chore: déplacer le suivi des tâches sur la branche coord"
  git push -q origin main
  echo "OK : TASKS.md/BOARD.md retirés de main (ils sont sur la branche coord)"
fi

# masque localement les fichiers de l'autre rôle (pas de suppression dans le repo)
git sparse-checkout set --no-cone '/*' '!/roles/participant.md' '!/participant.sh'
sed "s/<ton pseudo>/$WHO/g" roles/chef.md > CLAUDE.local.md
echo "OK : CLAUDE.local.md créé (CHEF, $WHO), fichiers participant masqués chez toi"

command -v gh >/dev/null && gh auth status >/dev/null 2>&1 && echo "OK : gh connecté" || echo "ATTENTION : installe gh puis lance « gh auth login »"
command -v claude >/dev/null && echo "OK : Claude Code installé" || echo "ATTENTION : Claude Code introuvable"
echo
echo "Ensuite :"
echo " 1. Sur GitHub : Settings > Collaborators, invite les 5 autres."
echo " 2. Envoie-leur : git clone $(git remote get-url origin) && cd $(basename "$(git remote get-url origin)" .git) && bash participant.sh <leur pseudo>"
echo " 3. Demain après le thème : lance « claude » ici, en Opus : « Thème : … Idée : … Découpe le projet. »"
