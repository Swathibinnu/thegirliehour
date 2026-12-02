alter table public.pg_workshop_registrations
  drop constraint if exists pg_workshop_registrations_amount_check;

alter table public.pg_workshop_registrations
  add constraint pg_workshop_registrations_amount_check
  check (amount in (349, 399));
