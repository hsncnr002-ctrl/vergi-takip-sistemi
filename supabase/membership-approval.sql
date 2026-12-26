-- Üyelik başvurusu ve yönetici onayı
alter table public.profiles
  add column if not exists approval_status text not null default 'approved',
  add column if not exists created_at timestamptz not null default now();

-- Mevcut üyelerin erişimi korunur; yeni kayıtlar fonksiyon tarafından pending yapılır.
update public.profiles
set approval_status = 'approved'
where approval_status is null;

alter table public.profiles
  drop constraint if exists profiles_approval_status_check;
alter table public.profiles
  add constraint profiles_approval_status_check
  check (approval_status in ('pending','approved'));

-- Sadece yöneticiler bekleyen başvuruları okuyabilir; kullanıcı kendi profilini okuyabilir.
drop policy if exists "Users and admins read profiles" on public.profiles;
drop policy if exists "Profiles visible to owner or admin" on public.profiles;
create policy "Profiles visible to owner or admin"
on public.profiles for select to authenticated
using (
  id = auth.uid()
  or exists (select 1 from public.profiles me where me.id = auth.uid() and me.role = 'admin')
);

grant select on public.profiles to authenticated;
