

do $$
declare 
  year_version text := '2026';
  month_version text := '12';
  day_version text := '10';
  version_number text := '04';
begin

-- seeder logic: start

-- Seeder: public.profiles (plus corresponding Supabase auth.users & auth.identities)
-- Initial superadmin user: Seasoned Hernandez (username: superadmin)

do $$
declare
  superadmin_id uuid := '00000000-0000-0000-0000-000000000001';
  auth_email text := 'superadmin@brewledger.local';
begin
  perform set_config('search_path', 'public, extensions, auth', true);

  if not exists (
    select 1 from auth.users where id = superadmin_id or lower(email) = auth_email
  ) then
    insert into auth.users (
      id,
      instance_id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      confirmation_token,
      recovery_token,
      email_change_token_new,
      email_change,
      created_at,
      updated_at
    )
    values (
      superadmin_id,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      auth_email,
      crypt('superadmin123$$', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"],"role":"superadmin"}'::jsonb,
      jsonb_build_object(
        'username', 'superadmin',
        'last_name', 'Hernandez',
        'first_name', 'Seasoned',
        'address', 'BrewLedger HQ',
        'sex', 'female',
        'birthdate', '1998-01-10',
        'status', 'active'
      ),
      '',
      '',
      '',
      '',
      now(),
      now()
    );
  else
    select id into superadmin_id
    from auth.users
    where id = superadmin_id or lower(email) = auth_email
    limit 1;
  end if;

  if not exists (
    select 1 from auth.identities where user_id = superadmin_id and provider = 'email'
  ) then
    insert into auth.identities (
      id,
      user_id,
      provider_id,
      identity_data,
      provider,
      last_sign_in_at,
      created_at,
      updated_at
    )
    values (
      gen_random_uuid(),
      superadmin_id,
      superadmin_id::text,
      jsonb_build_object('sub', superadmin_id::text, 'email', auth_email),
      'email',
      now(),
      now(),
      now()
    );
  end if;

  insert into public.profiles (
    id,
    username,
    last_name,
    first_name,
    address,
    sex,
    birthdate,
    role,
    status,
    created_by,
    updated_by
  )
  values (
    superadmin_id,
    'superadmin',
    'Hernandez',
    'Seasoned',
    'BrewLedger HQ',
    'female',
    date '1998-01-10',
    'superadmin',
    'active',
    superadmin_id,
    superadmin_id
  )
  on conflict (id) do update
    set
      username = excluded.username,
      last_name = excluded.last_name,
      first_name = excluded.first_name,
      sex = excluded.sex,
      birthdate = excluded.birthdate,
      role = excluded.role,
      status = excluded.status;
end
$$;

-- seeder logic: end

-- UPDATE configSettings code == "database", configType == "databaseVersion": begin
-- concat format: YYYY.MM.DD.VV
update public.configSettings
set value = concat(year_version, '.', month_version, '.', day_version, '.', version_number)
where code = 'database' and configType = 'databaseVersion';
-- UPDATE configSettings code == "database", configType == "databaseVersion": end

end $$;