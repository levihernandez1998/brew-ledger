-- Authorization helper functions and Row Level Security policies

-- Active user check: inactive users are blocked from all database access
create or replace function public.is_active_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.status = 'active'
  );
$$;

-- Helper function to check whether the current JWT belongs to an active superadmin
create or replace function public.is_superadmin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.status = 'active'
      and (
        p.role = 'superadmin'
        or coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'superadmin', false)
      )
  );
$$;

-- Effective hierarchical permission check in PostgreSQL:
-- Enforces active user + module view + parent module view (for sub-modules)
create or replace function public.has_module_permission(target_module_code text, target_action text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    join public.modules m on m.code = target_module_code
    join public.role_permissions rp on rp.role_code = p.role and rp.module_id = m.id
    left join public.modules pm on pm.id = m.parent_id
    left join public.role_permissions prp on prp.role_code = p.role and prp.module_id = pm.id
    where p.id = auth.uid()
      and p.status = 'active'
      and rp.can_view = true
      and (m.parent_id is null or coalesce(prp.can_view, false) = true)
      and target_action = any(m.available_actions)
      and (
        (target_action = 'view' and rp.can_view = true)
        or (target_action = 'add' and rp.can_add = true)
        or (target_action = 'edit' and rp.can_edit = true)
        or (target_action = 'delete' and rp.can_delete = true)
        or (target_action = 'access' and rp.can_access = true)
      )
  );
$$;

-- Roles policies
drop policy if exists "Active users can read roles" on public.roles;
create policy "Active users can read roles"
  on public.roles
  for select
  to authenticated
  using (public.is_active_user());

drop policy if exists "Superadmin can manage roles" on public.roles;
create policy "Superadmin can manage roles"
  on public.roles
  for all
  to authenticated
  using (public.is_superadmin())
  with check (public.is_superadmin());

-- Modules policies
drop policy if exists "Active users can read modules" on public.modules;
create policy "Active users can read modules"
  on public.modules
  for select
  to authenticated
  using (public.is_active_user());

drop policy if exists "Superadmin can manage modules" on public.modules;
create policy "Superadmin can manage modules"
  on public.modules
  for all
  to authenticated
  using (public.is_superadmin())
  with check (public.is_superadmin());

-- Role permissions policies
drop policy if exists "Active users can read own role permissions" on public.role_permissions;
create policy "Active users can read own role permissions"
  on public.role_permissions
  for select
  to authenticated
  using (
    public.is_superadmin()
    or (
      public.is_active_user()
      and exists (
        select 1 from public.profiles p
        where p.id = auth.uid() and p.role = role_permissions.role_code
      )
    )
  );

drop policy if exists "Superadmin can manage role permissions" on public.role_permissions;
create policy "Superadmin can manage role permissions"
  on public.role_permissions
  for all
  to authenticated
  using (public.is_superadmin())
  with check (public.is_superadmin());

-- Profiles policies
drop policy if exists "Active users can read own profile" on public.profiles;
create policy "Active users can read own profile"
  on public.profiles
  for select
  to authenticated
  using ((id = auth.uid() and public.is_active_user()) or public.is_superadmin());

drop policy if exists "Superadmin can manage all profiles" on public.profiles;
create policy "Superadmin can manage all profiles"
  on public.profiles
  for all
  to authenticated
  using (public.is_superadmin())
  with check (public.is_superadmin());

-- Audit logs policies
drop policy if exists "Superadmin read audit_logs" on public.audit_logs;
create policy "Superadmin read audit_logs"
  on public.audit_logs
  for select
  to authenticated
  using (public.is_superadmin());

drop policy if exists "Superadmin insert audit_logs" on public.audit_logs;
create policy "Superadmin insert audit_logs"
  on public.audit_logs
  for insert
  to authenticated
  with check (public.is_superadmin());

-- Config settings policies
drop policy if exists "Active users can read config_settings" on public.config_settings;
create policy "Active users can read config_settings"
  on public.config_settings
  for select
  to authenticated
  using (public.is_active_user());

drop policy if exists "Superadmin can manage config_settings" on public.config_settings;
create policy "Superadmin can manage config_settings"
  on public.config_settings
  for all
  to authenticated
  using (public.is_superadmin())
  with check (public.is_superadmin());
