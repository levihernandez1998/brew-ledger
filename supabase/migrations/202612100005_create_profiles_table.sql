-- Table: public.profiles (linked 1:1 with auth.users)

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_]+$'),
  last_name text not null,
  first_name text not null,
  middle_name text,
  suffix text,
  email text,
  contact_number text,
  address text not null,
  sex text not null check (sex in ('male', 'female', 'other')),
  birthdate date not null,
  place_of_birth text,
  profile_image text,
  role text not null default 'staff' references public.roles (code) on update cascade,
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_profiles_username_lower
  on public.profiles (lower(username));

create index if not exists idx_profiles_status
  on public.profiles (status);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Automatically provision a profile row whenever a new auth.users record is created
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  initial_role text;
  initial_status text;
  initial_sex text;
  initial_birthdate date;
  initial_username text;
begin
  initial_role := coalesce(nullif(trim(new.raw_app_meta_data ->> 'role'), ''), 'staff');
  if not exists (select 1 from public.roles r where r.code = initial_role) then
    initial_role := 'staff';
  end if;

  initial_status := coalesce(new.raw_user_meta_data ->> 'status', 'active');
  if initial_status not in ('active', 'inactive') then
    initial_status := 'active';
  end if;

  initial_sex := lower(coalesce(new.raw_user_meta_data ->> 'sex', 'other'));
  if initial_sex not in ('male', 'female', 'other') then
    initial_sex := 'other';
  end if;

  begin
    initial_birthdate := coalesce(nullif(trim(new.raw_user_meta_data ->> 'birthdate'), '')::date, date '2000-01-01');
  exception when others then
    initial_birthdate := date '2000-01-01';
  end;

  initial_username := regexp_replace(
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'username'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'user_' || left(new.id::text, 8)
    ),
    '[^A-Za-z0-9_]',
    '',
    'g'
  );
  if initial_username = '' then
    initial_username := 'user_' || replace(left(new.id::text, 8), '-', '');
  end if;

  insert into public.profiles (
    id,
    username,
    last_name,
    first_name,
    middle_name,
    suffix,
    email,
    contact_number,
    address,
    sex,
    birthdate,
    place_of_birth,
    profile_image,
    role,
    status,
    created_by,
    updated_by
  )
  values (
    new.id,
    initial_username,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'last_name'), ''), 'User'),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'first_name'), ''), 'Pending'),
    nullif(trim(new.raw_user_meta_data ->> 'middle_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'suffix'), ''),
    case
      when nullif(trim(new.raw_user_meta_data ->> 'email'), '') is not null
        then trim(new.raw_user_meta_data ->> 'email')
      when nullif(trim(new.email), '') is not null
        and new.email not like '%@users.brewledger.local'
        and new.email <> 'superadmin@brewledger.local'
        then trim(new.email)
      else null
    end,
    nullif(trim(new.raw_user_meta_data ->> 'contact_number'), ''),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'address'), ''), 'Not provided'),
    initial_sex,
    initial_birthdate,
    nullif(trim(new.raw_user_meta_data ->> 'place_of_birth'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'profile_image'), ''),
    initial_role,
    initial_status,
    nullif(trim(new.raw_user_meta_data ->> 'created_by'), '')::uuid,
    nullif(trim(new.raw_user_meta_data ->> 'updated_by'), '')::uuid
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
