do $$
declare 
  year_version text := '2026';
  month_version text := '12';
  day_version text := '10';
  version_number text := '00';
begin

-- CONFIG SETTINGS SEEDER: begin
insert into public.config_settings (code, name, config_type, is_active, is_deleted)
values 
    ('databaseVersion', concat(year_version, '.', month_version, '.', day_version, '.', version_number), 'system', true, false),
    ('female', 'Female', 'sex', true, false),
    ('male', 'Male', 'sex', true, false),
    ('other', 'Other', 'sex', true, false),
    ('BMBE', 'Barangay Micro Business Enterprise', 'taxRegime', true, false),
    ('eightPercent', '8% Flat', 'taxRegime', true, false),
    ('graduated', 'Graduated', 'taxRegime', true, false),
    ('single', 'Single', 'unitFormat', true, false),
    ('set', 'Set', 'unitFormat', true, false),
    ('bulk', 'Bulk', 'unitFormat', true, false),
on conflict (code) do nothing;
-- CONFIG SETTINGS SEEDER: END

end $$;