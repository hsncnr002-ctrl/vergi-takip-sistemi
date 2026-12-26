-- Üyelik başvurusu ve yönetici onayı
alter table public.profiles
  add column if not exists approval_status text not null default 'pending',
  add column if not exists created_at timestamptz not null default now();

-- Halihazırdaki tüm hesapların erişimi korunur.
update public.profiles set approval_status='approved'
where approval_status is null or approval_status not in ('pending','approved');

alter table public.profiles alter column approval_status set default 'pending';
alter table public.profiles drop constraint if exists profiles_approval_status_check;
alter table public.profiles add constraint profiles_approval_status_check
  check (approval_status in ('pending','approved'));

-- Kullanıcı kendi profilini, yönetici tüm profilleri görebilir.
drop policy if exists "Users and admins read profiles" on public.profiles;
drop policy if exists "Profiles visible to owner or admin" on public.profiles;
create policy "Profiles visible to owner or admin"
on public.profiles for select to authenticated
using (id = auth.uid() or public.is_admin());

grant select on public.profiles to authenticated;
