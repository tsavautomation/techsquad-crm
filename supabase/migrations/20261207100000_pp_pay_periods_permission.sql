-- PP-a (Fred 2026-12-07): "Pay periods are showing to everyone; I can't choose that on permissions."
-- Pay periods gets its own page permission, granted on Admin › Users like the other pages. Fred, Karina, Jessica,
-- Saulo and Luana hold it; administrators bypass as always. Job costing no longer opens the page by itself.
insert into public.permissions (key, module, resource, action, kind, area, label, description)
values ('pay_periods.page.view', 'pay_periods', 'page', 'view', 'page', 'Pay periods', 'Pay periods',
  'Pay periods: each person''s hours, rates, adjustments and total per pay period; approve and lock; export')
on conflict (key) do nothing;
insert into public.user_permissions (user_id, permission_key)
select id, 'pay_periods.page.view' from public.profiles
where lower(email) in ('fred@tsav.net', 'karina@tsav.net', 'jessica@tsav.net', 'saulo@tsav.net', 'luana@tsav.net')
on conflict do nothing;

-- The pay data (pay periods, lines, adjustments, schedules, overrides, pay and overtime rates, group hours, work
-- trips, time off, overtime days…) was opened by the Job costing key alone. Every policy that names it now also
-- accepts Pay periods, so a holder of the new key sees the same figures the page shows.
do $$
declare
  p record;
  q text;
  w text;
  n int := 0;
begin
  for p in
    select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
    from pg_policies
    where schemaname = 'public'
      and (coalesce(qual, '') like '%job_costing.view%' or coalesce(with_check, '') like '%job_costing.view%')
  loop
    q := replace(replace(p.qual, 'app.has_permission(''job_costing.view''::text)', '(app.has_permission(''job_costing.view''::text) or app.has_permission(''pay_periods.page.view''::text))'),
                 'app.has_permission(''job_costing.view'')', '(app.has_permission(''job_costing.view'') or app.has_permission(''pay_periods.page.view''))');
    w := replace(replace(p.with_check, 'app.has_permission(''job_costing.view''::text)', '(app.has_permission(''job_costing.view''::text) or app.has_permission(''pay_periods.page.view''::text))'),
                 'app.has_permission(''job_costing.view'')', '(app.has_permission(''job_costing.view'') or app.has_permission(''pay_periods.page.view''))');
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
    execute format('create policy %I on public.%I as %s for %s to %s%s%s',
      p.policyname, p.tablename, p.permissive, p.cmd, array_to_string(p.roles, ', '),
      case when q is not null then ' using (' || q || ')' else '' end,
      case when w is not null then ' with check (' || w || ')' else '' end);
    n := n + 1;
  end loop;
  raise notice 'PP-a: % policies now accept pay_periods.page.view', n;
end $$;

-- Report Deficiencies (Fred 2026-12-07): only Fred, Saulo and Karina read and write them; Jessica writes
-- (creates and excuses) and sees the list to do so, without delete / archive. Everyone else loses the tab.
-- F18 never catalogued Create (deficiencies came from the rule alone); the checklist lists it, so it exists now.
insert into public.permissions (key, module, resource, action, kind, area, label, description)
values ('administrative.report-deficiencies.create', 'administrative', 'report-deficiencies', 'create', 'action', 'Report Deficiencies', 'Report Deficiencies: Create', 'Add a deficiency by hand')
on conflict (key) do nothing;
delete from public.user_permissions where permission_key like 'administrative.report-deficiencies.%';
insert into public.user_permissions (user_id, permission_key)
select p.id, k
from public.profiles p
cross join unnest(array['view_page', 'view_all', 'create', 'modify', 'delete', 'archive']) a
cross join lateral (select 'administrative.report-deficiencies.' || a as k) x
where lower(p.email) in ('fred@tsav.net', 'saulo@tsav.net', 'karina@tsav.net')
on conflict do nothing;
insert into public.user_permissions (user_id, permission_key)
select p.id, 'administrative.report-deficiencies.' || a
from public.profiles p
cross join unnest(array['view_page', 'view_all', 'create', 'modify']) a
where lower(p.email) = 'jessica@tsav.net'
on conflict do nothing;
