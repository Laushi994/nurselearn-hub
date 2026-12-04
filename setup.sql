-- NurseLearn Hub student profiles
-- Run this entire script in Supabase Dashboard > SQL Editor > New query.
-- It is safe to run again if the table and policies already exist.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  programme text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Students can view their own profile" on public.profiles;
create policy "Students can view their own profile"
on public.profiles for select
to authenticated
using (auth.uid() = id);

drop policy if exists "Students can create their own profile" on public.profiles;
create policy "Students can create their own profile"
on public.profiles for insert
to authenticated
with check (auth.uid() = id);

drop policy if exists "Students can update their own profile" on public.profiles;
create policy "Students can update their own profile"
on public.profiles for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create or replace function public.set_profile_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row execute procedure public.set_profile_updated_at();
