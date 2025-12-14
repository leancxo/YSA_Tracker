/* initial schema for ysa connection platform */

/* crypto extension for uuid helpers */
create extension if not exists "pgcrypto";

/* helper function to set updated_at */
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

/* stakes */
create table if not exists public.stakes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamp with time zone default now()
);

/* wards */
create table if not exists public.wards (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  stake_id uuid not null references public.stakes(id) on delete cascade,
  contact_cadence_days integer not null default 30 check (contact_cadence_days >= 1),
  created_at timestamp with time zone default now()
);
create index if not exists wards_stake_id_idx on public.wards(stake_id);

/* user profiles that extend auth.users */
create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('stake_leader','ward_leader','viewer')),
  stake_id uuid references public.stakes(id),
  ward_id uuid references public.wards(id),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
create trigger user_profiles_updated_at
before update on public.user_profiles
for each row execute procedure public.set_updated_at();

/* members */
create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  phone text,
  email text,
  address_line1 text,
  address_line2 text,
  city text,
  state text,
  postal_code text,
  country text default 'USA',
  latitude numeric(10,8),
  longitude numeric(11,8),
  ward_id uuid not null references public.wards(id) on delete cascade,
  stake_id uuid not null references public.stakes(id) on delete cascade,
  age_group text not null check (age_group in ('18-24','25-36')),
  status text not null check (status in ('active','less_active','needs_visit','visit_scheduled','moved','do_not_contact')),
  last_contact_at timestamp with time zone,
  next_contact_due_at date,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
create index if not exists members_ward_id_idx on public.members(ward_id);
create index if not exists members_stake_id_idx on public.members(stake_id);
create index if not exists members_geo_idx on public.members(latitude, longitude);
create index if not exists members_status_idx on public.members(status);
create index if not exists members_next_contact_due_idx on public.members(next_contact_due_at);
create trigger members_updated_at
before update on public.members
for each row execute procedure public.set_updated_at();

/* visits */
create table if not exists public.visits (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  scheduled_for date,
  completed_at timestamp with time zone,
  assigned_to uuid references public.user_profiles(id),
  visit_type text,
  outcome text check (outcome in ('successful','no_answer','rescheduled','cancelled')),
  notes text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
create index if not exists visits_member_id_idx on public.visits(member_id);
create index if not exists visits_assigned_to_idx on public.visits(assigned_to);
create index if not exists visits_scheduled_for_idx on public.visits(scheduled_for);
create index if not exists visits_completed_at_idx on public.visits(completed_at);
create trigger visits_updated_at
before update on public.visits
for each row execute procedure public.set_updated_at();

/* interactions for calls texts messages and notes */
create table if not exists public.interactions (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  actor_id uuid references public.user_profiles(id),
  interaction_type text not null check (interaction_type in ('visit','call','text','message','note')),
  summary text,
  occurred_at timestamp with time zone default now(),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
create index if not exists interactions_member_id_idx on public.interactions(member_id);
create index if not exists interactions_actor_id_idx on public.interactions(actor_id);
create index if not exists interactions_occurred_at_idx on public.interactions(occurred_at);
create trigger interactions_updated_at
before update on public.interactions
for each row execute procedure public.set_updated_at();

/* audit log for read and write events */
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.user_profiles(id),
  entity_type text not null,
  entity_id uuid not null,
  action text not null check (action in ('create','update','delete','read')),
  changed_fields jsonb,
  created_at timestamp with time zone default now()
);
create index if not exists audit_log_entity_idx on public.audit_log(entity_type, entity_id);
create index if not exists audit_log_actor_idx on public.audit_log(actor_id);

/* leader notifications for automations */
create table if not exists public.leader_notifications (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  stake_id uuid not null references public.stakes(id) on delete cascade,
  ward_id uuid not null references public.wards(id) on delete cascade,
  notification_type text not null check (notification_type in ('status_change','visit_due')),
  payload jsonb,
  created_at timestamp with time zone default now(),
  read_at timestamp with time zone
);
create index if not exists leader_notifications_stake_idx on public.leader_notifications(stake_id);
create index if not exists leader_notifications_ward_idx on public.leader_notifications(ward_id);
create index if not exists leader_notifications_member_idx on public.leader_notifications(member_id);

/* helper view for latest contact per member */
create or replace view public.member_last_contact as
select
  m.id as member_id,
  greatest(
    coalesce(m.last_contact_at, to_timestamp(0)),
    coalesce((select max(i.occurred_at) from public.interactions i where i.member_id = m.id), to_timestamp(0)),
    coalesce((select max(v.completed_at) from public.visits v where v.member_id = m.id), to_timestamp(0))
  ) as last_contact_at
from public.members m;

/* kpi and reporting views */
create or replace view public.v_ward_engagement as
select
  w.id as ward_id,
  w.name as ward_name,
  count(m.id) as member_count,
  count(m.id) filter (
    where greatest(
      coalesce(m.last_contact_at, to_timestamp(0)),
      coalesce((select max(i.occurred_at) from public.interactions i where i.member_id = m.id), to_timestamp(0)),
      coalesce((select max(v.completed_at) from public.visits v where v.member_id = m.id), to_timestamp(0))
    ) >= now() - interval '30 days'
  ) as contacted_30d,
  round(
    100.0 * count(m.id) filter (
      where greatest(
        coalesce(m.last_contact_at, to_timestamp(0)),
        coalesce((select max(i.occurred_at) from public.interactions i where i.member_id = m.id), to_timestamp(0)),
        coalesce((select max(v.completed_at) from public.visits v where v.member_id = m.id), to_timestamp(0))
      ) >= now() - interval '30 days'
    ) / greatest(count(m.id), 1), 1
  ) as engagement_score_pct
from public.wards w
join public.members m on m.ward_id = w.id
group by w.id, w.name;

create or replace view public.v_members_needing_contact as
select m.*
from public.members m
where m.status = 'needs_visit';

create or replace view public.v_visit_completion_rate as
with scheduled as (
  select count(*) as c from public.visits
  where scheduled_for is not null
    and date_trunc('month', scheduled_for) = date_trunc('month', current_date)
),
completed as (
  select count(*) as c from public.visits
  where completed_at is not null
    and date_trunc('month', completed_at) = date_trunc('month', current_date)
)
select
  (select c from completed) as completed_this_month,
  (select c from scheduled) as scheduled_this_month,
  round(100.0 * (select c from completed) / greatest((select c from scheduled), 1), 1) as completion_rate_pct;

create or replace view public.v_move_in_out as
select
  date_trunc('month', m.created_at) as month,
  count(*) filter (where m.status = 'moved') as moved_count,
  count(*) filter (where m.status != 'moved') as active_count
from public.members m
group by date_trunc('month', m.created_at)
order by month desc;

/* helper functions for rls */
create or replace function public.has_role(expected text)
returns boolean
language sql
stable
as $$
  select exists(
    select 1 from public.user_profiles up
    where up.id = auth.uid() and up.role = expected
  );
$$;

create or replace function public.my_stake_id()
returns uuid
language sql
stable
as $$
  select stake_id from public.user_profiles where id = auth.uid();
$$;

create or replace function public.my_ward_id()
returns uuid
language sql
stable
as $$
  select ward_id from public.user_profiles where id = auth.uid();
$$;

/* rls enablement */
alter table public.user_profiles enable row level security;
alter table public.members enable row level security;
alter table public.visits enable row level security;
alter table public.interactions enable row level security;
alter table public.audit_log enable row level security;
alter table public.leader_notifications enable row level security;

/* user profile policies */
create policy user_profiles_self_read
on public.user_profiles for select
using (id = auth.uid());

create policy user_profiles_self_update
on public.user_profiles for update
using (id = auth.uid())
with check (id = auth.uid());

/* members policies */
create policy members_select_scope
on public.members for select
using (
  public.has_role('stake_leader') and stake_id = public.my_stake_id()
  or public.has_role('ward_leader') and ward_id = public.my_ward_id()
  or public.has_role('viewer') and (
    ward_id = public.my_ward_id() or stake_id = public.my_stake_id()
  )
);

create policy members_modify_scope
on public.members for all
using (
  public.has_role('stake_leader') and stake_id = public.my_stake_id()
  or public.has_role('ward_leader') and ward_id = public.my_ward_id()
)
with check (
  public.has_role('stake_leader') and stake_id = public.my_stake_id()
  or public.has_role('ward_leader') and ward_id = public.my_ward_id()
);

/* visits policies */
create policy visits_scope
on public.visits for all
using (
  exists(
    select 1 from public.members m
    where m.id = visits.member_id and (
      public.has_role('stake_leader') and m.stake_id = public.my_stake_id()
      or public.has_role('ward_leader') and m.ward_id = public.my_ward_id()
      or public.has_role('viewer') and (
        m.ward_id = public.my_ward_id() or m.stake_id = public.my_stake_id()
      )
    )
  )
)
with check (
  exists(
    select 1 from public.members m
    where m.id = visits.member_id and (
      public.has_role('stake_leader') and m.stake_id = public.my_stake_id()
      or public.has_role('ward_leader') and m.ward_id = public.my_ward_id()
    )
  )
);

/* interactions policies */
create policy interactions_scope
on public.interactions for all
using (
  exists(
    select 1 from public.members m
    where m.id = interactions.member_id and (
      public.has_role('stake_leader') and m.stake_id = public.my_stake_id()
      or public.has_role('ward_leader') and m.ward_id = public.my_ward_id()
      or public.has_role('viewer') and (
        m.ward_id = public.my_ward_id() or m.stake_id = public.my_stake_id()
      )
    )
  )
)
with check (
  exists(
    select 1 from public.members m
    where m.id = interactions.member_id and (
      public.has_role('stake_leader') and m.stake_id = public.my_stake_id()
      or public.has_role('ward_leader') and m.ward_id = public.my_ward_id()
    )
  )
);

/* audit log policy */
create policy audit_log_select_scope
on public.audit_log for select
using (
  public.has_role('stake_leader') and exists(
    select 1 from public.user_profiles up where up.id = auth.uid() and up.stake_id is not null
  )
  or public.has_role('ward_leader') and exists(
    select 1 from public.user_profiles up where up.id = auth.uid() and up.ward_id is not null
  )
);

/* leader notification policies */
create policy leader_notifications_select_scope
on public.leader_notifications for select
using (
  public.has_role('stake_leader') and stake_id = public.my_stake_id()
  or public.has_role('ward_leader') and ward_id = public.my_ward_id()
);

create policy leader_notifications_update_scope
on public.leader_notifications for update
using (
  public.has_role('stake_leader') and stake_id = public.my_stake_id()
  or public.has_role('ward_leader') and ward_id = public.my_ward_id()
)
with check (
  public.has_role('stake_leader') and stake_id = public.my_stake_id()
  or public.has_role('ward_leader') and ward_id = public.my_ward_id()
);

/* allow insert to leader_notifications via service role */
create policy leader_notifications_insert_service
on public.leader_notifications for insert
with check (auth.role() = 'service_role');


