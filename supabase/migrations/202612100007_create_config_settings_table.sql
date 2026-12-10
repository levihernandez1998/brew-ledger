-- Table: public.config_settings
-- Stores system configuration options (database_version, sex, unit_format, tax_regime, etc.)

create table if not exists public.config_settings (
  id uuid primary key default gen_random_uuid(),
  code text not null check (char_length(trim(code)) > 0),
  name text not null check (char_length(trim(name)) > 0),
  config_type text not null check (char_length(trim(config_type)) > 0),
  is_active boolean not null default true,
  is_deleted boolean not null default false,
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (config_type, code)
);

create index if not exists idx_config_settings_type_active
  on public.config_settings (config_type, is_active, is_deleted);

drop trigger if exists trg_config_settings_updated_at on public.config_settings;
create trigger trg_config_settings_updated_at
  before update on public.config_settings
  for each row execute function public.set_updated_at();

alter table public.config_settings enable row level security;
