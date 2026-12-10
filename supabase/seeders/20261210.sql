do $$
declare
  v_year_version text := '2026';
  v_month_version text := '12';
  v_day_version text := '10';
  v_version_number text := '00';
  v_db_version text;
  v_item record;
begin
  v_db_version := concat(v_year_version, '.', v_month_version, '.', v_day_version, '.', v_version_number);

  for v_item in
    select *
    from (
      values
        ('database_version', v_db_version, 'system', true, false),
        ('female', 'Female', 'sex', true, false),
        ('male', 'Male', 'sex', true, false),
        ('other', 'Other', 'sex', true, false),
        ('BMBE', 'Barangay Micro Business Enterprise', 'tax_regime', true, false),
        ('eight_percent', '8% Flat', 'tax_regime', true, false),
        ('graduated', 'Graduated', 'tax_regime', true, false),
        ('single', 'Single', 'unit_format', true, false),
        ('set', 'Set', 'unit_format', true, false),
        ('bulk', 'Bulk', 'unit_format', true, false)
    ) as t(code, name, config_type, is_active, is_deleted)
  loop
    update public.config_settings
    set
      name = v_item.name,
      config_type = v_item.config_type,
      is_active = v_item.is_active,
      is_deleted = v_item.is_deleted
    where code = v_item.code;

    if not found then
      insert into public.config_settings (code, name, config_type, is_active, is_deleted)
      values (v_item.code, v_item.name, v_item.config_type, v_item.is_active, v_item.is_deleted);
    end if;
  end loop;
end $$;