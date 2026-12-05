---
description: Prendre et faire la prochaine tâche de TASKS.md
---
Ton nom = celui de `CLAUDE.local.md`. N'édite jamais `TASKS.md`/`BOARD.md` à la main : uniquement `bash scripts/coord.sh`.
1. `bash scripts/coord.sh sync` puis `bash scripts/coord.sh status <nom>`. Retiens du board seulement ce qui te concerne.
2. Prochaine tâche dispo = la ligne sous « PROCHAINE TACHE DISPO ». Si « (aucune) » :
   - une de tes tâches « attend » une dépendance en `[r]` → dis à l'humain « Txx attend la relecture/merge de la PR Tyy » et arrête-toi ;
   - sinon ajoute au plus 2 tâches utiles pour la démo (tests du parcours principal, bug repéré, finition UI, données de démo) avec `coord.sh add "- [ ] Txx | (proposée) titre | pour: <nom> | ..."` (Txx = « PROCHAIN ID LIBRE », puis +1), puis `coord.sh board <nom> "plus de tâche, proposé Txx/Tyy"`, dis à l'humain « plus de tâche : préviens le chef » et arrête-toi.
3. Si son `modèle` n'est pas le modèle actuel : dis « passe en <modèle> puis relance /next » et arrête-toi.
4. `bash scripts/coord.sh claim <ID> <nom>`. Refusé → retour à l'étape 1.
5. `git fetch -q && git checkout -b <ID> origin/main`. Charge le `skill` indiqué, fais la tâche dans sa `zone` uniquement, commits petits au format `type(zone): description` (voir CLAUDE.md). Info utile aux autres → `coord.sh board`.
6. Fini : `git push -u origin <ID>`, `gh pr create --base main --title "type(zone): description (<ID>)" --body "<1-3 lignes : quoi + comment tester>"`, puis `bash scripts/coord.sh set <ID> r`.
7. `bash scripts/coord.sh status <nom> | tail -3` puis réponds en une ligne : « <ID> en PR <lien> → fais-la relire. Prochaine : <ID suivant> en <modèle> → change de modèle si besoin, puis /clear et /next ».
