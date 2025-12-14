/* reset existing data */
truncate table public.leader_notifications restart identity cascade;
truncate table public.audit_log restart identity cascade;
truncate table public.interactions restart identity cascade;
truncate table public.visits restart identity cascade;
truncate table public.members restart identity cascade;
truncate table public.user_profiles restart identity cascade;
truncate table public.wards restart identity cascade;
truncate table public.stakes restart identity cascade;

delete from auth.users
where id in (
  'd8eb2a87-1733-4cd1-8e52-2972d0a73f71',
  '3a1d1434-8216-4248-9f86-68019213b8e1',
  '6491f7cb-2ba6-479c-92ef-630c4d4edfa6',
  'a2e9e931-56e4-4ec8-8a27-56b06d8a5d41',
  '5e8c6dc6-0155-4ea4-9a94-c30ffb1e9465',
  '89a3d3ec-0a37-4b93-9c46-17cc65c1dcaf',
  'bff0d884-cc3c-4b83-96e8-73bfa619a5cf'
);

insert into public.stakes (id, name, created_at) values
  ('0f62b8a0-4d6b-4b9d-8c1b-4e03b1ad01c1', 'Salt Lake YSA Stake', now());

insert into public.wards (id, name, stake_id, contact_cadence_days, created_at) values
  ('8b9b58c3-4167-4e61-8cc7-9b7e84d60a12', 'Downtown YSA Ward', '0f62b8a0-4d6b-4b9d-8c1b-4e03b1ad01c1', 30, now()),
  ('1e16cd5b-12d2-4f51-a577-ac1a1bf0b32a', 'Valley YSA Ward', '0f62b8a0-4d6b-4b9d-8c1b-4e03b1ad01c1', 45, now());

insert into auth.users (
  id,
  instance_id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  invited_at,
  confirmation_sent_at,
  last_sign_in_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at
) values
  ('d8eb2a87-1733-4cd1-8e52-2972d0a73f71','00000000-0000-0000-0000-000000000000','authenticated','authenticated','stake.leader@example.com',crypt('StakeLeader1!', gen_salt('bf')),now(),now(),now(),now(),'{"provider":"email","providers":["email"]}','{"full_name":"Jordan Stake"}',now(),now()),
  ('3a1d1434-8216-4248-9f86-68019213b8e1','00000000-0000-0000-0000-000000000000','authenticated','authenticated','downtown.leader@example.com',crypt('WardLeader1!', gen_salt('bf')),now(),now(),now(),now(),'{"provider":"email","providers":["email"]}','{"full_name":"Morgan Downtown"}',now(),now()),
  ('6491f7cb-2ba6-479c-92ef-630c4d4edfa6','00000000-0000-0000-0000-000000000000','authenticated','authenticated','downtown.viewer1@example.com',crypt('WardViewer1!', gen_salt('bf')),now(),now(),now(),now(),'{"provider":"email","providers":["email"]}','{"full_name":"Avery Downtown"}',now(),now()),
  ('a2e9e931-56e4-4ec8-8a27-56b06d8a5d41','00000000-0000-0000-0000-000000000000','authenticated','authenticated','downtown.viewer2@example.com',crypt('WardViewer2!', gen_salt('bf')),now(),now(),now(),now(),'{"provider":"email","providers":["email"]}','{"full_name":"Casey Downtown"}',now(),now()),
  ('5e8c6dc6-0155-4ea4-9a94-c30ffb1e9465','00000000-0000-0000-0000-000000000000','authenticated','authenticated','valley.leader@example.com',crypt('WardLeader2!', gen_salt('bf')),now(),now(),now(),now(),'{"provider":"email","providers":["email"]}','{"full_name":"Taylor Valley"}',now(),now()),
  ('89a3d3ec-0a37-4b93-9c46-17cc65c1dcaf','00000000-0000-0000-0000-000000000000','authenticated','authenticated','valley.viewer1@example.com',crypt('WardViewer3!', gen_salt('bf')),now(),now(),now(),now(),'{"provider":"email","providers":["email"]}','{"full_name":"Elliot Valley"}',now(),now()),
  ('bff0d884-cc3c-4b83-96e8-73bfa619a5cf','00000000-0000-0000-0000-000000000000','authenticated','authenticated','valley.viewer2@example.com',crypt('WardViewer4!', gen_salt('bf')),now(),now(),now(),now(),'{"provider":"email","providers":["email"]}','{"full_name":"Riley Valley"}',now(),now());

insert into public.user_profiles (id, full_name, role, stake_id, ward_id, created_at, updated_at) values
  ('d8eb2a87-1733-4cd1-8e52-2972d0a73f71','Jordan Stake','stake_leader','0f62b8a0-4d6b-4b9d-8c1b-4e03b1ad01c1',null,now(),now()),
  ('3a1d1434-8216-4248-9f86-68019213b8e1','Morgan Downtown','ward_leader','0f62b8a0-4d6b-4b9d-8c1b-4e03b1ad01c1','8b9b58c3-4167-4e61-8cc7-9b7e84d60a12',now(),now()),
  ('6491f7cb-2ba6-479c-92ef-630c4d4edfa6','Avery Downtown','viewer','0f62b8a0-4d6b-4b9d-8c1b-4e03b1ad01c1','8b9b58c3-4167-4e61-8cc7-9b7e84d60a12',now(),now()),
  ('a2e9e931-56e4-4ec8-8a27-56b06d8a5d41','Casey Downtown','viewer','0f62b8a0-4d6b-4b9d-8c1b-4e03b1ad01c1','8b9b58c3-4167-4e61-8cc7-9b7e84d60a12',now(),now()),
  ('5e8c6dc6-0155-4ea4-9a94-c30ffb1e9465','Taylor Valley','ward_leader','0f62b8a0-4d6b-4b9d-8c1b-4e03b1ad01c1','1e16cd5b-12d2-4f51-a577-ac1a1bf0b32a',now(),now()),
  ('89a3d3ec-0a37-4b93-9c46-17cc65c1dcaf','Elliot Valley','viewer','0f62b8a0-4d6b-4b9d-8c1b-4e03b1ad01c1','1e16cd5b-12d2-4f51-a577-ac1a1bf0b32a',now(),now()),
  ('bff0d884-cc3c-4b83-96e8-73bfa619a5cf','Riley Valley','viewer','0f62b8a0-4d6b-4b9d-8c1b-4e03b1ad01c1','1e16cd5b-12d2-4f51-a577-ac1a1bf0b32a',now(),now());

with names as (
  select
    array['Alex','Bailey','Carson','Daria','Evan','Faith','Gavin','Harper','Ian','Jenna','Kai','Lena','Miles','Nora','Owen','Piper','Quinn','Reed','Sage','Tanner','Uma','Vince','Willow','Xavier','Yara'] as first_names,
    array['Adams','Baker','Clark','Dalton','Ellis','Frost','Garcia','Hughes','Iverson','Jensen','Knight','Lambert','Matthews','Nielsen','Osborne','Peters','Quincy','Roberts','Samuels','Taylor','Underwood','Vargas','Whitney','Xu','Young'] as last_names
)
insert into public.members (
  first_name,
  last_name,
  phone,
  email,
  address_line1,
  address_line2,
  city,
  state,
  postal_code,
  country,
  latitude,
  longitude,
  ward_id,
  stake_id,
  age_group,
  status,
  last_contact_at,
  next_contact_due_at,
  created_at,
  updated_at
)
select
  (names.first_names)[((g.seq - 1) % 25) + 1] as first_name,
  (names.last_names)[((g.seq - 1) % 25) + 1] as last_name,
  format('801-555-%04s', to_char(seq, 'FM0099')) as phone,
  lower((names.first_names)[((g.seq - 1) % 25) + 1]) || '.downtown@example.com' as email,
  format('%s W Temple St', 120 + seq) as address_line1,
  null,
  'Salt Lake City',
  'UT',
  '84101',
  'USA',
  40.7608::numeric + seq * 0.001,
  -111.8910::numeric - seq * 0.001,
  '8b9b58c3-4167-4e61-8cc7-9b7e84d60a12'::uuid,
  '0f62b8a0-4d6b-4b9d-8c1b-4e03b1ad01c1'::uuid,
  case when seq <= 13 then '18-24' else '25-36' end,
  case when mod(seq,6)=1 then 'active' when mod(seq,6)=2 then 'less_active' when mod(seq,6)=3 then 'needs_visit' when mod(seq,6)=4 then 'visit_scheduled' when mod(seq,6)=5 then 'moved' else 'do_not_contact' end,
  case
    when mod(seq,6)=1 then now() - interval '10 days'
    when mod(seq,6)=2 then now() - interval '40 days'
    when mod(seq,6)=3 then now() - interval '75 days'
    when mod(seq,6)=4 then now() - interval '50 days'
    else null
  end,
  (current_date + ((seq % 5) * interval '5 days'))::date,
  now(),
  now()
from names
cross join lateral generate_series(1,25) as g(seq)
union all
select
  (names.first_names)[((g.seq - 1) % 25) + 1] as first_name,
  (names.last_names)[((g.seq - 1) % 25) + 1] as last_name,
  format('385-555-%04s', to_char(seq, 'FM0099')) as phone,
  lower((names.first_names)[((g.seq - 1) % 25) + 1]) || '.valley@example.com' as email,
  format('%s S State St', 500 + seq) as address_line1,
  null,
  'Salt Lake City',
  'UT',
  '84111',
  'USA',
  40.7510::numeric + seq * 0.001,
  -111.8830::numeric + seq * 0.001,
  '1e16cd5b-12d2-4f51-a577-ac1a1bf0b32a'::uuid,
  '0f62b8a0-4d6b-4b9d-8c1b-4e03b1ad01c1'::uuid,
  case when seq <= 13 then '18-24' else '25-36' end,
  case when mod(seq,6)=1 then 'active' when mod(seq,6)=2 then 'less_active' when mod(seq,6)=3 then 'needs_visit' when mod(seq,6)=4 then 'visit_scheduled' when mod(seq,6)=5 then 'moved' else 'do_not_contact' end,
  case
    when mod(seq,6)=1 then now() - interval '5 days'
    when mod(seq,6)=2 then now() - interval '35 days'
    when mod(seq,6)=3 then now() - interval '80 days'
    when mod(seq,6)=4 then now() - interval '45 days'
    else null
  end,
  (current_date + ((seq % 4) * interval '7 days'))::date,
  now(),
  now()
from names
cross join lateral generate_series(1,25) as g(seq);

insert into public.visits (
  member_id,
  scheduled_for,
  completed_at,
  assigned_to,
  visit_type,
  outcome,
  notes,
  created_at,
  updated_at
)
select m.id, current_date + interval '3 days', null, '3a1d1434-8216-4248-9f86-68019213b8e1'::uuid, 'ministering', null, 'Scheduled follow up visit', now(), now()
from public.members m
where m.status = 'visit_scheduled' and m.ward_id = '8b9b58c3-4167-4e61-8cc7-9b7e84d60a12'
limit 10;

insert into public.visits (
  member_id,
  scheduled_for,
  completed_at,
  assigned_to,
  visit_type,
  outcome,
  notes,
  created_at,
  updated_at
)
select m.id, current_date + interval '5 days', null, '5e8c6dc6-0155-4ea4-9a94-c30ffb1e9465'::uuid, 'ministering', null, 'Upcoming check in', now(), now()
from public.members m
where m.status = 'visit_scheduled' and m.ward_id = '1e16cd5b-12d2-4f51-a577-ac1a1bf0b32a'
limit 10;

insert into public.visits (
  member_id,
  scheduled_for,
  completed_at,
  assigned_to,
  visit_type,
  outcome,
  notes,
  created_at,
  updated_at
)
select m.id, current_date - interval '12 days', current_timestamp - interval '12 days', '3a1d1434-8216-4248-9f86-68019213b8e1'::uuid, 'visit', 'successful', 'Met at institute building', now(), now()
from public.members m
where m.status = 'active' and m.ward_id = '8b9b58c3-4167-4e61-8cc7-9b7e84d60a12'
limit 8;

insert into public.visits (
  member_id,
  scheduled_for,
  completed_at,
  assigned_to,
  visit_type,
  outcome,
  notes,
  created_at,
  updated_at
)
select m.id, current_date - interval '20 days', current_timestamp - interval '20 days', '5e8c6dc6-0155-4ea4-9a94-c30ffb1e9465'::uuid, 'visit', 'successful', 'Discussed service opportunities', now(), now()
from public.members m
where m.status = 'less_active' and m.ward_id = '1e16cd5b-12d2-4f51-a577-ac1a1bf0b32a'
limit 8;

insert into public.interactions (
  member_id,
  actor_id,
  interaction_type,
  summary,
  occurred_at,
  created_at,
  updated_at
)
select m.id, '6491f7cb-2ba6-479c-92ef-630c4d4edfa6'::uuid, 'call', 'Checked in via phone', current_timestamp - interval '8 days', now(), now()
from public.members m
where m.status = 'less_active' and m.ward_id = '8b9b58c3-4167-4e61-8cc7-9b7e84d60a12'
limit 10;

insert into public.interactions (
  member_id,
  actor_id,
  interaction_type,
  summary,
  occurred_at,
  created_at,
  updated_at
)
select m.id, '89a3d3ec-0a37-4b93-9c46-17cc65c1dcaf'::uuid, 'text', 'Sent reminder about ward activity', current_timestamp - interval '18 days', now(), now()
from public.members m
where m.status = 'needs_visit' and m.ward_id = '1e16cd5b-12d2-4f51-a577-ac1a1bf0b32a'
limit 10;

insert into public.interactions (
  member_id,
  actor_id,
  interaction_type,
  summary,
  occurred_at,
  created_at,
  updated_at
)
select m.id, '5e8c6dc6-0155-4ea4-9a94-c30ffb1e9465'::uuid, 'note', 'Member preparing to move in two weeks', current_timestamp - interval '3 days', now(), now()
from public.members m
where m.status = 'moved' and m.ward_id = '1e16cd5b-12d2-4f51-a577-ac1a1bf0b32a'
limit 5;
