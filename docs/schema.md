# Schéma technique

Source de vérité : `supabase/migrations/`, à appliquer dans l'ordre des noms de fichiers.

## Tables

### Socle (`20261205120000_socle.sql`)

| Table | Contenu |
|---|---|
| `espaces` | École, ville ou fédération |
| `assos` | Associations d'un espace (webhook et serveur Discord) |
| `profiles` | Utilisateurs, créés automatiquement à l'inscription |
| `membres` | Rôle d'un utilisateur dans une asso (`asso_id` nul = admin d'espace) |
| `dossiers` | Dossiers du Cloud, avec `roles_lecture` |
| `documents` | Fichiers déposés, texte stocké déjà masqué. Colonne `resume` (400 caractères max, `20261207190000_resume_documents.sql`) : résumé IA du document |
| `chunks` | Morceaux de texte et embeddings (pgvector, 1024 dimensions) |
| `acces` | Services à transmettre et leur détenteur, jamais de mot de passe |
| `wiki_fiches` | Procédures, contacts, partenaires, décisions |
| `evenements`, `rappels` | Calendrier partagé et rappels J-7 / J-1 |
| `obligations`, `obligations_asso` | Échéances types et échéances d'une asso |
| `passations` | Passation d'un poste : checklist, entretien, fiche de poste |

### Migrations suivantes

| Migration | Tables |
|---|---|
| `20261205220000_partenaires` | `partenaires`, `partenaire_echanges` |
| `20261205221000_conventions` | `conventions` |
| `20261205222000_materiel` | `materiels`, `prets` |
| `20261205223000_mandats` | `mandats`, `elections` |
| `20261205224000_anciens` | `contacts_anciens` |
| `20261205225000_assemblees` | `assemblees` |
| `20261205230000_adherents` | `adherents` |
| `20261205231000_sondages` | `sondages`, `votes` |
| `20261205232000_contrats` | `contrats` |
| `20261206120000_retours_assistant` | `assistant_retours` |
| `20261206160000_wiki_versions` | `wiki_versions` |
| `20261206180000_inscriptions` | `inscription_reglages`, `inscriptions` |
| `20261206190000_tresorerie` | `budgets`, `depenses` |
| `20261206200000_evenements_checklist` | `evenement_actions` |
| `20261206210000_reunions` | `reunions`, `reunion_points` |
| `20261206220000_journal` | `journal` |
| `20261206240000_versions_documents` | `document_versions` |
| `20261207110000_taches` | `taches` |
| `20261207120000_entraide` | `entraides` |
| `20261207125000_agenda_public` | `evenement_publics` |
| `20261207130000_demandes` | `demandes` |
| `20261207140000_lieux` | `lieux`, `reservations` |
| `20261207150000_modules` | `asso_modules` (modules installés par asso) |
| `20261207160000_benevoles` | `benevoles`, `benevole_creneaux` |
| `20261207170000_annonces` | `annonces` |
| `20261207180000_conversations_assistant` | `assistant_conversations` (historique de l'assistant) |

Les migrations activent la RLS avec `enable row level security` (49 occurrences).

## Droits

Rôles : `admin_espace`, `bureau`, `ancien`, `membre`. La RLS est activée sur les tables.

- Le bureau lit et écrit les données de son asso.
- Un dossier est lisible par les rôles listés dans `roles_lecture`, et toujours par le bureau.
- Le calendrier est visible dans tout l'espace.
- La recherche mémoire passe par `match_chunks`, appelée côté serveur avec le rôle du lecteur.
- La clé service role contourne la RLS : vérifier le rôle (`requireMember`) avant de l'utiliser.

## Tests

- `npm test` : conflits de dates, masquage et import des documents de démo.
- `npm run test:droits` : droits RLS par rôle sur une base jetable (Docker requis).
