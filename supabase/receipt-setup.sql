-- Vergi Takip Sistemi: güvenli dekont yükleme kurulumu
-- Bu SQL'i yalnızca Vergi Takip Sistemi Supabase projesinde çalıştırın.

create table if not exists public.receipt_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  file_path text not null unique,
  mime_type text not null,
  created_at timestamptz not null default now()
);

alter table public.receipt_submissions enable row level security;

grant select, insert on public.receipt_submissions to authenticated;

drop policy if exists "Users insert own receipts" on public.receipt_submissions;
create policy "Users insert own receipts"
on public.receipt_submissions
for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users and admins read receipts" on public.receipt_submissions;
create policy "Users and admins read receipts"
on public.receipt_submissions
for select to authenticated
using (
  auth.uid() = user_id
  or exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  )
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'tax-receipts',
  'tax-receipts',
  false,
  10485760,
  array['image/jpeg','image/png','image/webp','application/pdf']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','application/pdf'];

drop policy if exists "Users upload own receipt files" on storage.objects;
create policy "Users upload own receipt files"
on storage.objects
for insert to authenticated
with check (
  bucket_id = 'tax-receipts'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Users and admins read receipt files" on storage.objects;
create policy "Users and admins read receipt files"
on storage.objects
for select to authenticated
using (
  bucket_id = 'tax-receipts'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  )
);

-- Yalnızca yöneticilerin dekont kaydını ve dosyasını silebilmesi
grant delete on public.receipt_submissions to authenticated;

drop policy if exists "Admins delete receipts" on public.receipt_submissions;
create policy "Admins delete receipts"
on public.receipt_submissions
for delete to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  )
);

drop policy if exists "Admins delete receipt files" on storage.objects;
create policy "Admins delete receipt files"
on storage.objects
for delete to authenticated
using (
  bucket_id = 'tax-receipts'
  and exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  )
);
