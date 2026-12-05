#!/usr/bin/env bash
# Installation PARTICIPANT — à lancer une fois, dans le repo cloné :
#   git clone <url> && cd <repo> && bash participant.sh <ton pseudo>
# - met à jour le repo
# - masque chez toi seulement les fichiers chef (rien n'est supprimé sur GitHub)
# - crée ton CLAUDE.local.md (rôle participant)
set -e
WHO=${1:-}
cd "$(dirname "$0")"
[ -n "$WHO" ] || { echo "Usage : bash participant.sh <ton pseudo>   (ex : bash participant.sh MrLeMaire)"; exit 1; }
[ -d .git ] || { echo "Lance ce script dans le repo cloné (git clone <url> d'abord)."; exit 1; }
case "$WHO" in t3a1|Gin_Thomas|rorolalcolo|MrLeMaire|sojournerfr|Anoelle) ;; *) echo "ATTENTION : « $WHO » n'est pas un pseudo de l'équipe (vérifie la casse)";; esac

git checkout -q main 2>/dev/null || true
git pull -q --rebase origin main
git sparse-checkout set --no-cone '/*' '!/roles/chef.md' '!/chef.sh'
sed "s/<ton pseudo>/$WHO/g" roles/participant.md > CLAUDE.local.md
echo "OK : repo à jour, CLAUDE.local.md créé (PARTICIPANT, $WHO), fichiers chef masqués chez toi"

command -v gh >/dev/null && gh auth status >/dev/null 2>&1 && echo "OK : gh connecté" || echo "ATTENTION : installe gh puis lance « gh auth login »"
command -v claude >/dev/null && echo "OK : Claude Code installé" || echo "ATTENTION : Claude Code introuvable"
echo
echo "Quand le chef dit « c'est parti » : lance « claude » ici (Sonnet), puis /next. Après chaque tâche : /clear puis /next."
