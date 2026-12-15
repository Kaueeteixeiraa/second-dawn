begin;
create table second_dawn_private.login_limits(
  minute_bucket bigint not null,
  key text not null,
  n integer not null,
  primary key(minute_bucket,key)
);
revoke all on table second_dawn_private.login_limits from public, anon, authenticated;

-- Both helpers are callable only with the server's service role.
create function public.second_dawn_username_gate(p_username text) returns boolean
language plpgsql security definer set search_path='' as $$
declare
  bucket bigint := floor(extract(epoch from clock_timestamp()) / 60);
  normalized text := normalize(btrim(coalesce(p_username,'')), NFC);
  counter integer;
begin
  if normalized !~ '^[[:alnum:]_.-]{3,24}$' then
    return false;
  end if;
  insert into second_dawn_private.login_limits as limits values (bucket,'all',1)
  on conflict (minute_bucket,key) do update set n=least(limits.n+1,121)
  returning n into counter;
  if counter>120 then return false; end if;
  delete from second_dawn_private.login_limits where minute_bucket < bucket-2;
  insert into second_dawn_private.login_limits as limits values (bucket,'user:'||md5(lower(normalized)),1)
  on conflict (minute_bucket,key) do update set n=least(limits.n+1,13)
  returning n into counter;
  return counter<=12;
end;
$$;
revoke all on function public.second_dawn_username_gate(text) from public, anon, authenticated;
grant execute on function public.second_dawn_username_gate(text) to service_role;

create function public.second_dawn_resolve_username(p_username text) returns text
language sql stable security definer set search_path='' as $$
  select u.email from public.profiles p
  join auth.users u on u.id=p.id
  where p.username_key=lower(normalize(btrim(p_username),NFC));
$$;
revoke all on function public.second_dawn_resolve_username(text) from public, anon, authenticated;
grant execute on function public.second_dawn_resolve_username(text) to service_role;
commit;
