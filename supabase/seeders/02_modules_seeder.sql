-- Seeder: public.modules
-- Initial module: Dashboard as Parent only, no sub-modules, view-only permission.

insert into public.modules (code, name, level, parent_id, available_actions, sort_order)
values ('dashboard', 'Dashboard', 'module', null, array['view']::text[], 1)
on conflict (code) do nothing;
