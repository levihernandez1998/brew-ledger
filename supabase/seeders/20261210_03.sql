do $$
declare 
  year_version text := '2026';
  month_version text := '12';
  day_version text := '10';
  version_number text := '03';
begin

-- seeder logic: start
-- Seeder: public.role_permissions
-- Superadmin gets view permission on Dashboard; admin & staff start with false.

insert into public.role_permissions (role_code, module_id, can_view, can_add, can_edit, can_delete, can_access)
select 'superadmin', m.id, true, false, false, false, false
from public.modules m
where m.code = 'dashboard'
on conflict (role_code, module_id) do nothing;

insert into public.role_permissions (role_code, module_id, can_view, can_add, can_edit, can_delete, can_access)
select r.code, m.id, false, false, false, false, false
from public.roles r
cross join public.modules m
where r.code in ('admin', 'staff')
  and m.code = 'dashboard'
on conflict (role_code, module_id) do nothing;
-- seeder logic: end

-- UPDATE config_settings code == "database", config_type == "database_version": begin
-- concat format: YYYY.MM.DD.VV
update public.config_settings
set name = concat(year_version, '.', month_version, '.', day_version, '.', version_number)
where code = 'database' and config_type = 'database_version';
-- UPDATE config_settings code == "database", config_type == "database_version": end

end $$;