-- T107 : résumé IA de chaque document importé (affiché dans le wiki). Hérite de la RLS de documents.
alter table documents add column if not exists resume text check (resume is null or length(resume) <= 400);
