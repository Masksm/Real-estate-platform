create table if not exists public.support_messages (
 id uuid primary key default gen_random_uuid(),
 customer_id uuid not null references public.profiles(id) on delete cascade,
 sender_id uuid not null references public.profiles(id) on delete cascade,
 sender_role text not null check (sender_role in ('customer','admin','super_admin')),
 message text not null check (char_length(message) between 1 and 5000),
 created_at timestamptz not null default now(),
 read_at timestamptz
);
alter table public.support_messages enable row level security;
drop policy if exists "Customers read own support messages" on public.support_messages;
create policy "Customers read own support messages" on public.support_messages for select to authenticated using (customer_id=auth.uid() or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('admin','super_admin')));
drop policy if exists "Customers and staff send support messages" on public.support_messages;
create policy "Customers and staff send support messages" on public.support_messages for insert to authenticated with check (
 sender_id=auth.uid() and (
 (sender_role='customer' and customer_id=auth.uid()) or
 (sender_role in ('admin','super_admin') and exists(select 1 from public.profiles p where p.id=auth.uid() and p.role::text=sender_role))
 )
);
create index if not exists support_messages_customer_created_idx on public.support_messages(customer_id,created_at);
