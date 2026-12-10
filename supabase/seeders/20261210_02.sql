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

-- UPDATE config_settings code == "database", config_type == "database_version": begin
-- concat format: YYYY.MM.DD.VV
update public.config_settings
set name = concat(year_version, '.', month_version, '.', day_version, '.', version_number)
where code = 'database' and config_type = 'database_version';
-- UPDATE config_settings code == "database", config_type == "database_version": end

end $$;