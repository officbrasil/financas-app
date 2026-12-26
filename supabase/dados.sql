-- Planilha da conta: uma linha por pessoa, e cada pessoa só lê e grava a sua.
-- Rodar no SQL Editor do projeto usado pelo login. Pode rodar mais de uma vez; não apaga nenhuma linha.
create table if not exists public.dados (
  user_id uuid primary key references auth.users (id) on delete cascade,
  conteudo jsonb,
  atualizado_em timestamptz not null default now()
);

alter table public.dados enable row level security;
revoke all on public.dados from anon;
grant select, insert, update on public.dados to authenticated;

drop policy if exists "conta le a propria planilha" on public.dados;
drop policy if exists "conta cria a propria planilha" on public.dados;
drop policy if exists "conta altera a propria planilha" on public.dados;
create policy "conta le a propria planilha" on public.dados
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "conta cria a propria planilha" on public.dados
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "conta altera a propria planilha" on public.dados
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Conferência: rls deve ser true, chave_unica deve ser true, e todas as regras listadas devem citar auth.uid() = user_id.
select c.relrowsecurity as rls,
  exists (select 1 from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = i.indkey[0]
          where i.indrelid = c.oid and i.indisunique and i.indnkeyatts = 1 and a.attname = 'user_id') as chave_unica,
  (select string_agg(policyname || ' [' || cmd || ', ' || array_to_string(roles, '/') || ']: ' || coalesce(qual, with_check), E'\n')
   from pg_policies where schemaname = 'public' and tablename = 'dados') as regras
from pg_class c where c.oid = 'public.dados'::regclass;
