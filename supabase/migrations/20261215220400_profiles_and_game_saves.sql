begin;
create schema if not exists second_dawn_private;
revoke all on schema second_dawn_private from public, anon, authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (username = btrim(username) and username ~ '^[[:alnum:]_.-]{3,24}$'),
  username_key text generated always as (lower(normalize(username, NFC))) stored unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
revoke all on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated;
create policy profiles_select_own on public.profiles for select to authenticated using ((select auth.uid()) = id);

create function second_dawn_private.make_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
declare chosen text := normalize(btrim(coalesce(new.raw_user_meta_data->>'username','')), NFC);
begin
  if chosen !~ '^[[:alnum:]_.-]{3,24}$' then
    raise exception using errcode='22023', message='invalid_username';
  end if;
  insert into public.profiles(id,username) values (new.id,chosen);
  return new;
end;
$$;
revoke all on function second_dawn_private.make_profile() from public, anon, authenticated;
create trigger second_dawn_auth_profile after insert on auth.users
for each row execute function second_dawn_private.make_profile();

create table public.game_saves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  slot_number smallint not null check (slot_number between 1 and 10),
  story_name text not null check (char_length(btrim(story_name)) between 1 and 120),
  character_name text not null check (char_length(btrim(character_name)) between 1 and 80),
  chapter_id text not null check (char_length(btrim(chapter_id)) between 1 and 120),
  scene_id text not null check (char_length(btrim(scene_id)) between 1 and 120),
  game_state jsonb not null default '{}'::jsonb check (
    jsonb_typeof(game_state)='object' and octet_length(game_state::text)<=262144
  ),
  thumbnail_url text check (thumbnail_url is null or (thumbnail_url like 'https://%' and char_length(thumbnail_url)<=2048)),
  revision integer not null default 1 check (revision>=1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id,slot_number)
);
alter table public.game_saves enable row level security;
revoke all on table public.game_saves from public, anon, authenticated;
grant select, delete on table public.game_saves to authenticated;
grant insert(slot_number, story_name, character_name, chapter_id, scene_id, game_state, thumbnail_url) on public.game_saves to authenticated;
grant update(story_name, character_name, chapter_id, scene_id, game_state, thumbnail_url) on public.game_saves to authenticated;
create policy saves_select_own on public.game_saves for select to authenticated using ((select auth.uid()) = user_id);
create policy saves_insert_own on public.game_saves for insert to authenticated with check ((select auth.uid()) = user_id);
create policy saves_update_own on public.game_saves for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy saves_delete_own on public.game_saves for delete to authenticated using ((select auth.uid()) = user_id);

create function second_dawn_private.bump_save_revision() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.revision := old.revision+1;
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function second_dawn_private.bump_save_revision() from public, anon, authenticated;
create trigger second_dawn_update_save before update on public.game_saves
for each row execute function second_dawn_private.bump_save_revision();
commit;
