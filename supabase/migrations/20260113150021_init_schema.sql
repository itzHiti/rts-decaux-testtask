create extension if not exists "uuid-ossp";

create type user_role as enum ('user', 'admin');
create type ticket_status as enum ('open', 'in_progress', 'done');
create type ticket_priority as enum ('low', 'medium', 'high');

create table profiles (
  id uuid references auth.users on delete cascade primary key,
  role user_role default 'user'::user_role,
  full_name text,
  email text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table tickets (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text,
  status ticket_status default 'open'::ticket_status not null,
  priority ticket_priority default 'low'::ticket_priority,
  created_by uuid references profiles(id) not null,
  assigned_to uuid references profiles(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table comments (
  id uuid default uuid_generate_v4() primary key,
  ticket_id uuid references tickets(id) on delete cascade not null,
  author_id uuid references profiles(id) not null,
  body text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table ticket_attachments (
  id uuid default uuid_generate_v4() primary key,
  ticket_id uuid references tickets(id) on delete cascade not null,
  storage_path text not null,
  uploaded_by uuid references profiles(id) not null,
  file_name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table profiles enable row level security;
alter table tickets enable row level security;
alter table comments enable row level security;
alter table ticket_attachments enable row level security;

create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', 'user');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function is_admin()
returns boolean as $$
begin
  return exists (
    select 1 from profiles
    where id = auth.uid()
    and role = 'admin'
  );
end;
$$ language plpgsql security definer;

-- ПОЛИТИКИ
-- ПРОФИЛИ
create policy "Users can read own profile" on profiles
  for select using (auth.uid() = id);

create policy "Admins can read all profiles" on profiles
  for select using (is_admin());

create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

-- ТИКЕТЫ
create policy "Users can view own tickets" on tickets
  for select using (auth.uid() = created_by);

create policy "Admins can view all tickets" on tickets
  for select using (is_admin());

create policy "Users can create tickets" on tickets
  for insert with check (auth.uid() = created_by);

create policy "Users can update own tickets" on tickets
  for update using (auth.uid() = created_by);

create policy "Admins can update all tickets" on tickets
  for update using (is_admin());

-- КОММЕНТЫ
create policy "Users can view comments on accessible tickets" on comments
  for select using (
    exists (
      select 1 from tickets
      where tickets.id = comments.ticket_id
      and (tickets.created_by = auth.uid() or is_admin())
    )
  );

create policy "Users can comment on own tickets" on comments
  for insert with check (
    exists (
      select 1 from tickets
      where tickets.id = comments.ticket_id
      and tickets.created_by = auth.uid()
    )
    and auth.uid() = author_id
  );

create policy "Admins can comment on any ticket" on comments
  for insert with check (is_admin());

-- ВЛОЖЕНИЯ
create policy "Users can view attachments on own tickets" on ticket_attachments
  for select using (
    exists (
      select 1 from tickets
      where tickets.id = ticket_attachments.ticket_id
      and (tickets.created_by = auth.uid() or is_admin())
    )
  );

create policy "Users can upload attachments to own tickets" on ticket_attachments
  for insert with check (
    exists (
      select 1 from tickets
      where tickets.id = ticket_attachments.ticket_id
      and tickets.created_by = auth.uid()
    )
    and auth.uid() = uploaded_by
  );

create policy "Admins can manage all attachments" on ticket_attachments
  for all using (is_admin());

-- ПОЛИТИКИ ДЛЯ СТОРЕДЖА (бакит "tickets")
insert into storage.buckets (id, name, public) values ('tickets', 'tickets', false) on conflict do nothing;

create policy "Give users access to own folder 1we10s_0" on storage.objects
  for select to authenticated using (
    bucket_id = 'tickets' and (
        (storage.foldername(name))[1] = auth.uid()::text
        OR 
        exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    )
  );

create policy "Give users access to own folder 1we10s_1" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'tickets' and (storage.foldername(name))[1] = auth.uid()::text
  );
