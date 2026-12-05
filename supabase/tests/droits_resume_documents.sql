-- T107 : le résumé d'un document suit la RLS du document. "OK resume documents" attendu.
-- docker run -d --rm --name rls -e POSTGRES_PASSWORD=x -v "$PWD/supabase:/s" pgvector/pgvector:pg17
-- docker exec rls psql -U postgres -v ON_ERROR_STOP=1 -q -f /s/tests/droits_resume_documents.sql
\ir droits.sql
\ir ../migrations/20261207190000_resume_documents.sql
\o /dev/null

update documents set resume = 'Compte bancaire de l asso' where asso_id = 'a1000000-0000-0000-0000-000000000000';
select t.refuse($q$update documents set resume = repeat('x', 401) where asso_id = 'a1000000-0000-0000-0000-000000000000'$q$);

set role authenticated;
-- Bureau de l'asso : lit le résumé et peut le modifier
set test.uid = '00000001-0000-0000-0000-000000000000';
select t.vrai((select count(*) from documents where resume is not null) = 1, 'bureau ne lit pas le résumé');
select t.vrai(t.nb($q$update documents set resume = 'corrigé'$q$) = 1, 'bureau ne modifie pas le résumé');
-- Membre simple : le document est dans un dossier réservé au bureau, donc son résumé aussi ; il n'écrit rien
set test.uid = '00000002-0000-0000-0000-000000000000';
select t.vrai((select count(*) from documents where resume is not null) = 0, 'membre lit le résumé d un document réservé');
select t.vrai(t.nb($q$update documents set resume = 'pirate'$q$) = 0, 'membre écrit un résumé');
-- Bureau d une autre asso : rien
set test.uid = '00000004-0000-0000-0000-000000000000';
select t.vrai((select count(*) from documents where resume is not null) = 0, 'autre asso lit un résumé');
select t.vrai(t.nb($q$update documents set resume = 'pirate'$q$) = 0, 'autre asso écrit un résumé');
reset role;
\o
select 'OK resume documents';
