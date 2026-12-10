do $$
declare 
  year_version text := '2026';
  month_version text := '12';
  day_version text := '10';
  version_number text := '02';
begin

-- seeder logic: start
insert into public.modules (code, name, level, parent_id, available_actions, sort_order)
values ('dashboard', 'Dashboard', 'module', null, array['view']::text[], 1)
on conflict (code) do nothing;
-- seeder logic: end

-- UPDATE configSettings code == "database", configType == "databaseVersion": begin
-- concat format: YYYY.MM.DD.VV
update public.configSettings
set value = concat(year_version, '.', month_version, '.', day_version, '.', version_number)
where code = 'database' and configType = 'databaseVersion';
-- UPDATE configSettings code == "database", configType == "databaseVersion": end

end $$;