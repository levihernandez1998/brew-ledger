-- Seeder: public.roles

insert into public.roles (code, name, description, is_system)
values
  ('superadmin', 'Superadmin', 'Full platform access and role/permission governance', true),
  ('admin', 'Admin', 'Configurable administrative role', true),
  ('staff', 'Staff', 'Standard operational role', true)
on conflict (code) do nothing;
