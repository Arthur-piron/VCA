# Audit sécurité ciblé, code de la nuit

Lecture de code uniquement. Aucune faille prouvée : aucune correction de code.

1. Export compte et suppression : session exigée (401), lectures filtrées sur `user.id` ; suppression : comptes de démo refusés, e-mail retapé, garde du dernier admin d'espace. RAS.
2. Export CSV : asso active côté serveur, rôle contrôlé par type, `asso_id` serveur (pas d'IDOR), cellules préfixées contre les formules. RAS.
3. Import CSV : bureau seulement, 1 Mo et 500 lignes, validation par ligne, `asso_id` forcé côté serveur, client RLS. RAS.
4. Partage : jeton HMAC-SHA256 signé, comparaison à temps constant, expiration vérifiée, un seul document, texte masqué ; création réservée au bureau de l'asso. Limite connue : pas de révocation avant expiration (24 h / 7 j).
5. API publique des événements : seulement `evenement_publics` de l'espace demandé, champs listés. RAS.
6. Cron récap/rappels : `CRON_SECRET` obligatoire ; Discord : signature Ed25519 vérifiée, refus si clé absente. RAS.
7. Actions checklist / modèles / création d'événement : rôle contrôlé côté serveur ; successeur vérifié membre de l'asso. RAS.
