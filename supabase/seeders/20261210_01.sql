do $$
declare 
  year_version text := '2026';
  month_version text := '12';
  day_version text := '10';
  version_number text := '01';
begin

-- ROLES SEEDER: begin
insert into public.roles (code, name, description, is_system)
values
  ('superadmin', 'Superadmin', 'Full platform access and role/permission governance', true),
  ('admin', 'Admin', 'Configurable administrative role', true),
  ('staff', 'Staff', 'Standard operational role', true)
on conflict (code) do nothing;
-- ROLES SEEDER: END

-- UPDATE config_settings code == "database", config_type == "database_version": begin
-- concat format: YYYY.MM.DD.VV
update public.config_settings
set name = concat(year_version, '.', month_version, '.', day_version, '.', version_number)
where code = 'database' and config_type = 'database_version';
-- UPDATE config_settings code == "database", config_type == "database_version": end

end $$;