create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  _role text;
begin
  _role := coalesce(new.raw_user_meta_data->>'role', 'passenger');

  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.raw_user_meta_data->>'phone'
  );

  if _role = 'driver' then
    insert into public.user_roles (user_id, role) values (new.id, 'driver');
    insert into public.drivers (user_id, full_name, phone, license_number, bus_number)
    values (
      new.id,
      coalesce(new.raw_user_meta_data->>'full_name', ''),
      coalesce(new.raw_user_meta_data->>'phone', ''),
      new.raw_user_meta_data->>'license_number',
      new.raw_user_meta_data->>'bus_number'
    );
  else
    insert into public.user_roles (user_id, role) values (new.id, 'passenger');
  end if;

  return new;
end;
$function$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();