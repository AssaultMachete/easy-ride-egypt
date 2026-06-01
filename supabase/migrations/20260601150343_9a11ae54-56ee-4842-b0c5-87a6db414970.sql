-- 1) Add fixed line columns to drivers
ALTER TABLE public.drivers
  ADD COLUMN IF NOT EXISTS line_governorate text,
  ADD COLUMN IF NOT EXISTS line_from text,
  ADD COLUMN IF NOT EXISTS line_to text;

-- 2) Update new-user handler to store the driver's line from signup metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    insert into public.drivers (user_id, full_name, phone, license_number, bus_number, line_governorate, line_from, line_to)
    values (
      new.id,
      coalesce(new.raw_user_meta_data->>'full_name', ''),
      coalesce(new.raw_user_meta_data->>'phone', ''),
      new.raw_user_meta_data->>'license_number',
      new.raw_user_meta_data->>'bus_number',
      new.raw_user_meta_data->>'line_governorate',
      new.raw_user_meta_data->>'line_from',
      new.raw_user_meta_data->>'line_to'
    );
  else
    insert into public.user_roles (user_id, role) values (new.id, 'passenger');
  end if;

  return new;
end;
$function$;

-- 3) Enforce that a ride assigned to a driver matches that driver's fixed line
CREATE OR REPLACE FUNCTION public.enforce_driver_line()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  d record;
begin
  if NEW.driver_id is null then
    return NEW;
  end if;

  select line_from, line_to into d from public.drivers where id = NEW.driver_id;

  -- If the driver has no line defined yet, allow (line not configured)
  if d.line_from is null or d.line_to is null then
    return NEW;
  end if;

  if not (
    (NEW.from_location = d.line_from and NEW.to_location = d.line_to) or
    (NEW.from_location = d.line_to and NEW.to_location = d.line_from)
  ) then
    raise exception 'الرحلة خارج خط السائق المحدد (% ← %)', d.line_from, d.line_to;
  end if;

  return NEW;
end;
$function$;

DROP TRIGGER IF EXISTS trg_enforce_driver_line ON public.rides;
CREATE TRIGGER trg_enforce_driver_line
BEFORE INSERT OR UPDATE ON public.rides
FOR EACH ROW EXECUTE FUNCTION public.enforce_driver_line();

-- 4) Allow drivers to manage rides on their own line (RLS)
DROP POLICY IF EXISTS "Drivers manage own rides" ON public.rides;
CREATE POLICY "Drivers manage own rides"
ON public.rides
FOR ALL
TO authenticated
USING (driver_id IN (select id from public.drivers where user_id = auth.uid()))
WITH CHECK (driver_id IN (select id from public.drivers where user_id = auth.uid()));