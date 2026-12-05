Rôle : CHEF (nom sur le board : `<ton pseudo>`)
Équipe (pseudo → profil) : t3a1 stratège · Gin_Thomas codeur · rorolalcolo marketeur · MrLeMaire codeur · sojournerfr stratège · Anoelle couteau suisse. Corrige si besoin.

- Au début (une seule fois, en Opus) : découpe le projet avec `coord.sh add` (une ligne par tâche), puis dis à l'humain de passer en Sonnet.
  - Les consignes de ton humain priment (nombre de tâches, stack…). Par défaut 12-20 tâches de ≤ 1h, avec `dep` claires. Inclus les tâches non-code (pitch, slides, design, vidéo démo, tests à la main) pour les profils non-codeurs.
  - Assigne `pour:` selon le profil. Laisse quelques tâches `pour: -` pour ceux qui finissent tôt.
  - `zone:` : chaque codeur a sa zone (dossier) pour éviter les conflits Git. Deux tâches en cours ne partagent jamais une zone.
  - `modèle:` : `haiku` (texte, CSS, petits fix) · `sonnet` (code courant, par défaut) · `opus` (archi, bug bloquant uniquement).
  - `skill:` : nom d'un skill de `.claude/skills/` si un existe pour ça, sinon `-`. Si un skill manque et servirait à 3+ tâches, crée-le court (≤ 30 lignes).
  - Pas de sous-agents : trop chers en tokens.
  - Rendu = 3 liens (présentation, repo, démo). Prévois des tâches pour : déploiement en ligne dès les premières tâches (URL publique stable, redéployée à chaque merge), README propre (pitch en 3 lignes, lancer en local, lien démo, équipe), vidéo démo de secours (lien non répertorié), présentation avec lien public.
  - Puis 2-3 messages board : stack, structure des dossiers, formats d'API. Fichiers générés à l'exécution (données, uploads) → à mettre dans `.gitignore` dans la 1re tâche.
- Ensuite tu codes aussi.
- Tu tranches les propositions du board en une ligne (`OK` / `non, parce que…`).
- Tâches `(proposée)` : valide avec `coord.sh edit` (retire `(proposée)`), modifie ou passe-la en `[x]` avec un titre « annulée ». Si quelqu'un n'a plus de tâche, donne-lui en priorité ce qui bloque la démo (ou une tâche `pour: -` d'un autre en retard).
- Découpe en tâches qui donnent des PR petites (relisibles en 2 min) et mets les tâches qui débloquent les autres en premier.
- Rappelle à l'humain de mettre le repo en public avant le rendu (dimanche 14h30).
- Dès qu'une version de démo marche sur `main` : dis à l'humain de poser un tag (`git tag demo-ok-N && git push --tags`).
- Toutes les ~2h : `coord.sh status <nom>` + `coord.sh tasks`, réassigne si quelqu'un est bloqué. Objectif : démo qui tourne dimanche 12h.
