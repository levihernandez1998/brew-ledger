-- Table: public.modules (Module = parent, Sub-Module = child)

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.modules (id) on delete cascade,
  code text not null unique,
  name text not null,
  level text not null check (level in ('module', 'sub_module')),
  available_actions text[] not null default array['view']::text[]
    check (
      available_actions <@ array['view', 'add', 'edit', 'delete', 'access']::text[]
      and 'view' = any(available_actions)
    ),
  sort_order integer not null default 0,
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_module_hierarchy check (
    (level = 'module' and parent_id is null)
    or (level = 'sub_module' and parent_id is not null)
  )
);

create index if not exists idx_modules_parent_id
  on public.modules (parent_id, sort_order);

drop trigger if exists trg_modules_updated_at on public.modules;
create trigger trg_modules_updated_at
  before update on public.modules
  for each row execute function public.set_updated_at();

alter table public.modules enable row level security;
