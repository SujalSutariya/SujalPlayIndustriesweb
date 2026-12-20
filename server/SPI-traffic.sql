-- Optional aggregate counters. Run as database owner on a new table.
begin;
create table if not exists public.spi_traffic (
 day date not null, event varchar(32) not null, page varchar(280) not null, hits bigint not null default 1,
 primary key(day,event,page)
);
alter table public.spi_traffic enable row level security;
revoke all on public.spi_traffic from public;
revoke all on public.spi_traffic from anon, authenticated;
grant select,insert,update on public.spi_traffic to spi_runtime;
drop policy if exists spi_counts on public.spi_traffic;
create policy spi_counts on public.spi_traffic for all to spi_runtime using(true) with check(true);
commit;
