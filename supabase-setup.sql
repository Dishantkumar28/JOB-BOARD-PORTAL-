create table if not exists public.applications (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users (id) on delete cascade,
    job text not null,
    name text not null,
    email text not null,
    phone text not null,
    skills text not null,
    created_at timestamptz not null default now()
);

alter table public.applications enable row level security;

drop policy if exists "Users can view their own applications"
    on public.applications;
drop policy if exists "Users can create their own applications"
    on public.applications;
drop policy if exists "Users can delete their own applications"
    on public.applications;

create policy "Users can view their own applications"
    on public.applications
    for select
    to authenticated
    using ((select auth.uid()) = user_id);

create policy "Users can create their own applications"
    on public.applications
    for insert
    to authenticated
    with check ((select auth.uid()) = user_id);

create policy "Users can delete their own applications"
    on public.applications
    for delete
    to authenticated
    using ((select auth.uid()) = user_id);
