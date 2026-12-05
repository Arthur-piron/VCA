-- T139 : historique de l'assistant privé à chaque membre. "OK conversations assistant" attendu.
-- docker run -d --rm --name rls -e POSTGRES_PASSWORD=x -v "$PWD/supabase:/s" pgvector/pgvector:pg17
-- docker exec rls psql -U postgres -v ON_ERROR_STOP=1 -q -f /s/tests/droits_conversations_assistant.sql
\ir droits.sql
\ir ../migrations/20261205220000_partenaires.sql
\ir ../migrations/20261205221000_conventions.sql
\ir ../migrations/20261206160000_wiki_versions.sql
\ir ../migrations/20261206180000_inscriptions.sql
\ir ../migrations/20261206190000_tresorerie.sql
\ir ../migrations/20261206200000_evenements_checklist.sql
\ir ../migrations/20261206210000_reunions.sql
\ir ../migrations/20261206220000_journal.sql
\ir ../migrations/20261206240000_versions_documents.sql
\ir ../migrations/20261207180000_conversations_assistant.sql
\o /dev/null

set role authenticated;
-- Le membre (2) enregistre sa conversation dans son asso
set test.uid = '00000002-0000-0000-0000-000000000000';
insert into assistant_conversations (id, asso_id, user_id, titre, echanges) values
  ('c1000000-0000-0000-0000-000000000000', 'a1000000-0000-0000-0000-000000000000', '00000002-0000-0000-0000-000000000000', 'Budget gala', '[{"question":"q"}]');
select t.vrai((select count(*) from assistant_conversations) = 1, 'membre ne lit pas sa conversation');
select t.vrai(t.nb($q$update assistant_conversations set titre = 'Renommée'$q$) = 1, 'membre ne modifie pas sa conversation');
-- Il ne peut pas écrire au nom d'un autre, ni dans une asso qui n'est pas la sienne, ni stocker autre chose qu'un tableau
select t.refuse($q$insert into assistant_conversations (asso_id, user_id, titre) values ('a1000000-0000-0000-0000-000000000000', '00000001-0000-0000-0000-000000000000', 'x')$q$);
select t.refuse($q$insert into assistant_conversations (asso_id, user_id, titre) values ('a2000000-0000-0000-0000-000000000000', '00000002-0000-0000-0000-000000000000', 'x')$q$);
select t.refuse($q$insert into assistant_conversations (asso_id, user_id, titre, echanges) values ('a1000000-0000-0000-0000-000000000000', '00000002-0000-0000-0000-000000000000', 'x', '{}')$q$);

-- Le bureau de la même asso (1) ne lit ni ne modifie ni ne supprime la conversation d'un autre membre
set test.uid = '00000001-0000-0000-0000-000000000000';
select t.vrai((select count(*) from assistant_conversations) = 0, 'bureau lit la conversation d un membre');
select t.vrai(t.nb($q$update assistant_conversations set titre = 'pirate'$q$) + t.nb('delete from assistant_conversations') = 0, 'bureau écrit chez un membre');

-- Admin d'espace (3) et bureau d'une autre asso (4) : rien
set test.uid = '00000003-0000-0000-0000-000000000000';
select t.vrai((select count(*) from assistant_conversations) = 0, 'admin d espace lit une conversation');
set test.uid = '00000004-0000-0000-0000-000000000000';
select t.vrai((select count(*) from assistant_conversations) = 0, 'autre asso lit une conversation');
select t.vrai(t.nb('delete from assistant_conversations') = 0, 'autre asso supprime une conversation');

-- Le membre peut supprimer la sienne
set test.uid = '00000002-0000-0000-0000-000000000000';
select t.vrai(t.nb('delete from assistant_conversations') = 1, 'membre ne supprime pas sa conversation');

-- Un membre retiré de l'asso n'écrit plus dedans
reset role;
delete from membres where user_id = '00000002-0000-0000-0000-000000000000';
set role authenticated;
select t.refuse($q$insert into assistant_conversations (asso_id, user_id, titre) values ('a1000000-0000-0000-0000-000000000000', '00000002-0000-0000-0000-000000000000', 'x')$q$);
reset role;
\o
select 'OK conversations assistant';
