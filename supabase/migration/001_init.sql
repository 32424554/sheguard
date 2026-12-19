-- Extensions
create extension if not exists "pgcrypto";

-- 1. profiles (1:1 with auth.users)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  preferred_language text default 'en',
  emergency_notes text,
  blood_group text,
  medical_info text,
  medical_consent boolean default false,
  onboarding_complete boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. emergency_contacts
create table emergency_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  phone text not null,
  email text,
  relationship text,
  is_primary boolean default false,
  priority int default 0,
  verified_at timestamptz,
  created_at timestamptz default now()
);
create index on emergency_contacts(user_id, priority);

-- 3. emergency_incidents
create type incident_status as enum ('active','resolved','cancelled','test');
create table emergency_incidents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status incident_status not null default 'active',
  is_test boolean default false,
  started_at timestamptz default now(),
  resolved_at timestamptz,
  last_lat double precision,
  last_lng double precision,
  last_accuracy_m double precision,
  last_location_at timestamptz,
  created_at timestamptz default now()
);
create index on emergency_incidents(user_id, started_at desc);

-- 4. tracking tokens (revocable, expiring)
create table tracking_tokens (
  id uuid primary key default gen_random_uuid(),
  incident_id uuid not null references emergency_incidents(id) on delete cascade,
  token_hash text not null unique,           -- sha256 of raw token
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz default now()
);

-- 5. location_updates
create table location_updates (
  id bigserial primary key,
  incident_id uuid not null references emergency_incidents(id) on delete cascade,
  lat double precision not null,
  lng double precision not null,
  accuracy_m double precision,
  recorded_at timestamptz default now()
);
create index on location_updates(incident_id, recorded_at desc);

-- 6. emergency_notifications (real delivery records)
create type notify_channel as enum ('sms','email','whatsapp');
create type notify_status as enum ('queued','sent','failed','not_configured');
create table emergency_notifications (
  id uuid primary key default gen_random_uuid(),
  incident_id uuid not null references emergency_incidents(id) on delete cascade,
  contact_id uuid references emergency_contacts(id) on delete set null,
  channel notify_channel not null,
  status notify_status not null,
  provider_id text,
  error text,
  created_at timestamptz default now()
);

-- 7. incident_logs (audit trail)
create table incident_logs (
  id bigserial primary key,
  incident_id uuid not null references emergency_incidents(id) on delete cascade,
  actor uuid references auth.users(id),
  action text not null,
  meta jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- 8. safe_places (community/verified)
create table safe_places (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('police','hospital','pharmacy','verified_safe','community')),
  lat double precision not null,
  lng double precision not null,
  phone text,
  verification text not null default 'unverified'
    check (verification in ('official','public_facility','community_unverified')),
  submitted_by uuid references auth.users(id),
  created_at timestamptz default now()
);

-- 9. safety_checkins
create table safety_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  due_at timestamptz not null,
  message text,
  status text not null default 'pending' check (status in ('pending','confirmed','missed')),
  confirmed_at timestamptz,
  created_at timestamptz default now()
);

-- 10. walk_sessions
create table walk_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  destination text,
  expected_arrival timestamptz,
  status text not null default 'active' check (status in ('active','arrived','overdue','cancelled')),
  token_hash text,                  -- shareable journey link
  created_at timestamptz default now()
);

-- 11. user_preferences
create table user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  location_interval_s int default 10,
  sos_hold_ms int default 1500,
  share_trail boolean default true,
  updated_at timestamptz default now()
);

-- ---------- RLS ----------
alter table profiles enable row level security;
alter table emergency_contacts enable row level security;
alter table emergency_incidents enable row level security;
alter table location_updates enable row level security;
alter table emergency_notifications enable row level security;
alter table incident_logs enable row level security;
alter table tracking_tokens enable row level security;
alter table safety_checkins enable row level security;
alter table walk_sessions enable row level security;
alter table user_preferences enable row level security;
alter table safe_places enable row level security;

create policy "own profile" on profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

create policy "own contacts" on emergency_contacts
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "own incidents" on emergency_incidents
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "own incident locations" on location_updates
  for select using (
    exists (select 1 from emergency_incidents i
            where i.id = incident_id and i.user_id = auth.uid())
  );
create policy "insert own incident locations" on location_updates
  for insert with check (
    exists (select 1 from emergency_incidents i
            where i.id = incident_id and i.user_id = auth.uid())
  );

create policy "own notifications" on emergency_notifications
  for select using (
    exists (select 1 from emergency_incidents i
            where i.id = incident_id and i.user_id = auth.uid())
  );

create policy "own logs" on incident_logs
  for select using (
    exists (select 1 from emergency_incidents i
            where i.id = incident_id and i.user_id = auth.uid())
  );

create policy "own checkins" on safety_checkins
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "own walks" on walk_sessions
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "own prefs" on user_preferences
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- safe_places: readable to authenticated users; insertable but forced unverified
create policy "read safe places" on safe_places for select to authenticated using (true);
create policy "insert community place" on safe_places for insert to authenticated
  with check (verification = 'community_unverified' and submitted_by = auth.uid());

-- tracking_tokens: only owner can create/revoke; public read is via service role in the
-- /track/[token] route (we never expose the raw token to RLS).
create policy "own tokens" on tracking_tokens
  for all using (
    exists (select 1 from emergency_incidents i
            where i.id = incident_id and i.user_id = auth.uid())
  );
