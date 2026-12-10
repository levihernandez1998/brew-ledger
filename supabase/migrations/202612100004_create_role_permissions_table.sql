-- Table: public.role_permissions
-- View gates all actions: if can_view is false, add/edit/delete/access must all be false.

create table if not exists public.role_permissions (
  id uuid primary key default gen_random_uuid(),
  role_code text not null references public.roles (code) on delete cascade on update cascade,
  module_id uuid not null references public.modules (id) on delete cascade,
  can_view boolean not null default false,
  can_add boolean not null default false,
  can_edit boolean not null default false,
  can_delete boolean not null default false,
  can_access boolean not null default false,
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (role_code, module_id),
  constraint chk_view_gates_actions check (
    can_view = true
    or (can_add = false and can_edit = false and can_delete = false and can_access = false)
  )
);

create index if not exists idx_role_permissions_role_code
  on public.role_permissions (role_code);

drop trigger if exists trg_role_permissions_updated_at on public.role_permissions;
create trigger trg_role_permissions_updated_at
  before update on public.role_permissions
  for each row execute function public.set_updated_at();

alter table public.role_permissions enable row level security;
