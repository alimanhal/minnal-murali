-- Bookings table for the "Book Minnal Murali" form.
-- Run this once in the Supabase SQL editor.

create table if not exists public.bookings (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  ref         text not null,
  name        text not null check (char_length(name) between 1 and 80),
  phone       text not null check (char_length(phone) between 6 and 20),
  place       text not null check (char_length(place) between 1 and 120),
  kind        text not null,
  urgency     text not null,
  date        date,
  time        time,
  details     text check (details is null or char_length(details) <= 1000),
  status      text not null default 'new'
);

alter table public.bookings enable row level security;

-- Visitors may submit a booking, but can never read, change or delete any.
create policy "anyone can submit a booking"
  on public.bookings for insert
  to anon, authenticated
  with check (status = 'new');

-- Read bookings from the Supabase dashboard (or with the service-role key on a server).
