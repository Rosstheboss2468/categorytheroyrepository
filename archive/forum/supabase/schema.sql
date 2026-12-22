-- cromorph.com forum schema. Paste into Supabase: SQL Editor → New query → Run.
-- Safe to re-run.
--
-- Privacy model
--   * No IP address is stored anywhere. The server stores a salted, daily-rotated
--     HMAC of the IP in rate_events and reports, and both are cleared after 24 hours.
--   * Row Level Security is on for every table. The public (anon) role can read
--     visible posts and nothing else; it cannot write. All writes go through the
--     site's server, which holds the secret key.

create table if not exists public.posts (
  id          bigint generated always as identity primary key,
  topic       text not null check (char_length(topic) <= 120),
  body        text not null check (char_length(body) between 1 and 6000),
  name        text check (char_length(name) <= 40),
  status      text not null default 'visible' check (status in ('visible', 'held', 'hidden', 'removed')),
  reply_to    bigint references public.posts (id) on delete set null,
  report_count int not null default 0,
  is_author   boolean not null default false,
  hold_reason text check (char_length(hold_reason) <= 300),
  created_at  timestamptz not null default now()
);
create index if not exists posts_topic_idx on public.posts (topic, id);
create index if not exists posts_status_idx on public.posts (status, id);

create table if not exists public.reports (
  id         bigint generated always as identity primary key,
  post_id    bigint not null references public.posts (id) on delete cascade,
  ip_hash    text check (char_length(ip_hash) <= 64),
  reason     text check (char_length(reason) <= 300),
  created_at timestamptz not null default now(),
  unique (post_id, ip_hash)
);

create table if not exists public.rate_events (
  id         bigint generated always as identity primary key,
  ip_hash    text not null check (char_length(ip_hash) <= 64),
  kind       text not null check (kind in ('post', 'report')),
  created_at timestamptz not null default now()
);
create index if not exists rate_events_lookup on public.rate_events (ip_hash, kind, created_at);
create index if not exists rate_events_time on public.rate_events (kind, created_at);

create table if not exists public.settings (
  key   text primary key,
  value jsonb not null
);
insert into public.settings (key, value) values ('paused', 'false') on conflict (key) do nothing;

-- Row Level Security: on everywhere.
alter table public.posts       enable row level security;
alter table public.reports     enable row level security;
alter table public.rate_events enable row level security;
alter table public.settings    enable row level security;

-- Public roles: read visible posts only. No insert, update or delete anywhere.
revoke all on public.posts, public.reports, public.rate_events, public.settings from anon, authenticated;
grant select on public.posts to anon, authenticated;
drop policy if exists "read visible posts" on public.posts;
create policy "read visible posts" on public.posts for select to anon, authenticated using (status = 'visible');

-- Hourly clean-up of IP hashes older than 24 hours. The server also does this on
-- every write; this job covers quiet periods. Needs the pg_cron extension
-- (Database → Extensions → pg_cron). If it is not enabled, this block is skipped.
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.unschedule(jobid) from cron.job where jobname = 'forum-purge-ip-hashes';
    perform cron.schedule('forum-purge-ip-hashes', '17 * * * *', $job$
      delete from public.rate_events where created_at < now() - interval '24 hours';
      update public.reports set ip_hash = null where ip_hash is not null and created_at < now() - interval '24 hours';
    $job$);
  end if;
end $$;
