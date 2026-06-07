-- Patch: corrige policy recursiva em profiles que travava queries de sessão.
-- Cola tudo no SQL Editor do Supabase e clica Run.

drop policy if exists "profiles: tenant isolation" on profiles;

create policy "profiles: own row"
  on profiles for all
  using (id = auth.uid())
  with check (id = auth.uid());
