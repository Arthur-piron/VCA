-- T139 : historique des conversations de l'assistant, privé à chaque membre de l'asso
create table assistant_conversations (
  id uuid primary key default gen_random_uuid(),
  asso_id uuid not null references assos(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  titre text not null check (length(btrim(titre)) between 1 and 200),
  echanges jsonb not null default '[]' check (jsonb_typeof(echanges) = 'array'),   -- [{question, reponse:{answer,sources}}]
  updated_at timestamptz not null default now()
);
create index on assistant_conversations (user_id, asso_id, updated_at desc);
alter table assistant_conversations enable row level security;
-- Uniquement ses propres conversations, et seulement dans une asso qu'on peut lire (un ancien membre retiré n'y a plus accès)
create policy assistant_conversations_own on assistant_conversations for all
  using (user_id = auth.uid() and public.can_read_asso(asso_id))
  with check (user_id = auth.uid() and public.can_read_asso(asso_id));
