-- 0002_permissions_fix.sql
-- Least-privilege grants for authenticated role only. RLS remains enabled (see 0001).

begin;

-- schema usage
grant usage on schema public to authenticated;

-- persons (list/add)
grant select, insert, update on table public.persons to authenticated;

-- transactions (create/list; void via RPC, no direct delete/update needed by client)
grant select, insert on table public.transactions to authenticated;

-- shops / membership (load shop, create_shop RPC handles inserts)
grant select on table public.shops to authenticated;
grant select on table public.shop_members to authenticated;
grant select, insert, update on table public.shop_settings to authenticated;

-- read models / views
grant select on table public.ledger_effects to authenticated;
grant select on table public.cash_balances to authenticated;
grant select on table public.person_balances to authenticated;
grant select on table public.shop_totals to authenticated;

-- day close / fx / backup-related tables used by client
grant select, insert, update on table public.day_closes to authenticated;
grant select, insert, update on table public.fx_rates to authenticated;

-- optional tables (keep RLS; grant only if used by authenticated clients)
grant select, insert, update on table public.price_book to authenticated;
grant select, insert, update on table public.shopping_list to authenticated;
grant select, insert, update on table public.learned_words to authenticated;
grant select, insert, update on table public.drafts to authenticated;
grant select, insert on table public.parse_failures to authenticated;

-- RPCs
grant execute on function public.create_shop(text, text) to authenticated;
grant execute on function public.void_transaction(uuid, text) to authenticated;
grant execute on function public.close_day(uuid, date, numeric, text) to authenticated;
grant execute on function public.reopen_day(uuid, date) to authenticated;

-- ensure anon has no table privileges (RLS still enforced, but no grants)
revoke all on all tables in schema public from anon;
revoke all on all routines in schema public from anon;

commit;
