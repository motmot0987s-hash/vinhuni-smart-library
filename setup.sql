begin;
create schema if not exists smartlib_private;
revoke all on schema smartlib_private from public, anon, authenticated;

create table if not exists smartlib_private.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- Danh sách lấy trực tiếp từ hệ thống xác thực, gồm cả email đang chờ xác minh.
create or replace function public.smartlib_list_readers()
returns table (user_id uuid, full_name text, email text, registered_at timestamptz, verified boolean)
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from smartlib_private.admins a where a.user_id = auth.uid()) then
    raise exception 'Admin access required' using errcode = '42501';
  end if;
  return query
  select u.id, coalesce(u.raw_user_meta_data->>'full_name',''), u.email::text,
         u.created_at, u.email_confirmed_at is not null
  from auth.users u
  where u.email is not null
    and not exists (select 1 from smartlib_private.admins a where a.user_id = u.id)
  order by u.created_at desc, u.id
  limit 1000;
end;
$$;
revoke all on function public.smartlib_list_readers() from public, anon, authenticated;
grant execute on function public.smartlib_list_readers() to authenticated;
commit;

-- Sau khi tạo tài khoản admin, chạy riêng lệnh này với UUID thật:
-- insert into smartlib_private.admins(user_id)
-- values ('UUID-CUA-TAI-KHOAN-ADMIN') on conflict do nothing;
