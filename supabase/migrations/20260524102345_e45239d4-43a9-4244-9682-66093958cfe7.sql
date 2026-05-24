
-- Roles enum
create type public.app_role as enum ('admin', 'driver', 'passenger');

-- Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  avatar_url text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

-- user_roles
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role app_role not null,
  unique (user_id, role)
);
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

-- Drivers
create table public.drivers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  full_name text not null,
  phone text not null,
  license_number text,
  bus_number text,
  photo_url text,
  status text not null default 'active',
  created_at timestamptz not null default now()
);
alter table public.drivers enable row level security;

-- Rides
create table public.rides (
  id uuid primary key default gen_random_uuid(),
  from_location text not null,
  to_location text not null,
  departure_time text not null,
  arrival_time text not null,
  duration_min int not null,
  price numeric(10,2) not null,
  total_seats int not null default 30,
  driver_id uuid references public.drivers(id) on delete set null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.rides enable row level security;

-- Bookings
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  ride_id uuid not null references public.rides(id) on delete restrict,
  ride_date date not null,
  passenger_name text not null,
  passenger_phone text not null,
  seats text not null,
  seats_count int not null default 1,
  total numeric(10,2) not null,
  status text not null default 'confirmed',
  created_at timestamptz not null default now()
);
alter table public.bookings enable row level security;

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.raw_user_meta_data->>'phone'
  );
  insert into public.user_roles (user_id, role) values (new.id, 'passenger');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RLS policies
-- profiles: user reads/updates own, admin reads all
create policy "Users view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Admins view all profiles" on public.profiles for select using (public.has_role(auth.uid(), 'admin'));

-- user_roles: user reads own, admin manages
create policy "Users view own roles" on public.user_roles for select using (auth.uid() = user_id);
create policy "Admins manage roles" on public.user_roles for all using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- drivers: anyone authenticated reads active; admin/driver-self manage
create policy "Authed view drivers" on public.drivers for select to authenticated using (true);
create policy "Admins manage drivers" on public.drivers for all using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "Drivers self insert" on public.drivers for insert to authenticated with check (auth.uid() = user_id);
create policy "Drivers self update" on public.drivers for update using (auth.uid() = user_id);

-- rides: public read active; admin manage
create policy "Public view active rides" on public.rides for select using (active = true);
create policy "Admins manage rides" on public.rides for all using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- bookings: user reads own; user creates own; admin reads all
create policy "Users view own bookings" on public.bookings for select using (auth.uid() = user_id);
create policy "Admins view all bookings" on public.bookings for select using (public.has_role(auth.uid(), 'admin'));
create policy "Authed create bookings" on public.bookings for insert to authenticated with check (auth.uid() = user_id);
create policy "Admins manage bookings" on public.bookings for all using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- Seed rides (Ismailia & surroundings)
insert into public.rides (from_location, to_location, departure_time, arrival_time, duration_min, price) values
('الإسماعيلية','فايد','07:00','07:35',35,25),
('الإسماعيلية','فايد','12:00','12:35',35,25),
('الإسماعيلية','فايد','17:30','18:05',35,25),
('فايد','الإسماعيلية','08:30','09:05',35,25),
('فايد','الإسماعيلية','15:00','15:35',35,25),
('الإسماعيلية','القنطرة شرق','06:30','07:20',50,35),
('الإسماعيلية','القنطرة شرق','14:00','14:50',50,35),
('القنطرة شرق','الإسماعيلية','09:00','09:50',50,35),
('القنطرة شرق','الإسماعيلية','17:00','17:50',50,35),
('الإسماعيلية','القنطرة غرب','07:15','08:00',45,30),
('الإسماعيلية','القنطرة غرب','15:30','16:15',45,30),
('القنطرة غرب','الإسماعيلية','10:00','10:45',45,30),
('الإسماعيلية','التل الكبير','06:45','08:00',75,45),
('الإسماعيلية','التل الكبير','16:00','17:15',75,45),
('التل الكبير','الإسماعيلية','09:30','10:45',75,45),
('الإسماعيلية','أبو صوير','08:00','08:25',25,15),
('الإسماعيلية','أبو صوير','13:30','13:55',25,15),
('الإسماعيلية','أبو صوير','18:00','18:25',25,15),
('أبو صوير','الإسماعيلية','09:00','09:25',25,15),
('أبو صوير','الإسماعيلية','19:00','19:25',25,15),
('الإسماعيلية','القصاصين','07:30','08:15',45,25),
('الإسماعيلية','القصاصين','16:30','17:15',45,25),
('القصاصين','الإسماعيلية','09:30','10:15',45,25),
('فايد','القنطرة شرق','08:00','09:30',90,55),
('التل الكبير','القصاصين','10:00','10:40',40,20);
