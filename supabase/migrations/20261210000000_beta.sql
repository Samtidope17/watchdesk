-- WATCHDESK first beta: workspaces, watches, photos, sales.
-- Tenant isolation: every business table has workspace_id and RLS. Money is bigint centavos.

-- ───────────── Tenancy ─────────────
create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 80),
  currency text not null default 'PHP',
  time_zone text not null default 'Asia/Manila',
  plan text not null default 'beta',
  created_by uuid not null default auth.uid() references auth.users (id),
  created_at timestamptz not null default now()
);

create table public.workspace_members (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'staff', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);
create index on public.workspace_members (user_id);

create function public.is_member(ws uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.workspace_members m
    where m.workspace_id = ws and m.user_id = (select auth.uid())
  );
$$;

create function public.has_role(ws uuid, roles text[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.workspace_members m
    where m.workspace_id = ws and m.user_id = (select auth.uid()) and m.role = any (roles)
  );
$$;

-- Creates the caller's shop and makes them its owner. Beta: one shop per person.
create function public.create_workspace(p_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  ws uuid;
begin
  if uid is null then raise exception 'not signed in' using errcode = '42501'; end if;
  select m.workspace_id into ws from public.workspace_members m where m.user_id = uid and m.role = 'owner' limit 1;
  if ws is not null then return ws; end if;
  insert into public.workspaces (name, created_by) values (btrim(p_name), uid) returning id into ws;
  insert into public.workspace_members (workspace_id, user_id, role) values (ws, uid, 'owner');
  return ws;
end;
$$;

-- ───────────── Inventory ─────────────
create table public.watches (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  brand text not null check (length(btrim(brand)) between 1 and 80),
  model text not null check (length(btrim(model)) between 1 and 120),
  reference text not null default '' check (length(reference) <= 80),
  year integer check (year between 1800 and 2100),
  dial text not null default '' check (length(dial) <= 60),
  condition text check (condition in ('Unworn', 'Excellent', 'Very good', 'Good', 'Fair')),
  box_papers text not null default 'Watch only' check (box_papers in ('Full set', 'Watch only', 'Box only', 'Papers only')),
  ownership text not null default 'owned' check (ownership in ('owned', 'consigned')),
  status text not null default 'available' check (status in ('incoming', 'available', 'reserved', 'sold', 'archived')),
  purchase_cost_cents bigint not null default 0 check (purchase_cost_cents >= 0),
  other_costs_cents bigint not null default 0 check (other_costs_cents >= 0),
  consignor_payout_cents bigint not null default 0 check (consignor_payout_cents >= 0),
  asking_cents bigint check (asking_cents >= 0),
  min_price_cents bigint check (min_price_cents >= 0),
  supplier text not null default '' check (length(supplier) <= 120),
  acquired_on date not null default (now() at time zone 'Asia/Manila')::date,
  notes text not null default '' check (length(notes) <= 2000),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (id, workspace_id),
  check (ownership = 'consigned' or consignor_payout_cents = 0),
  check (ownership = 'owned' or purchase_cost_cents = 0)
);
create index on public.watches (workspace_id, status);

-- Serial numbers: owners and admins only (kept out of the watches table so staff can't select them).
create table public.watch_serials (
  watch_id uuid primary key,
  workspace_id uuid not null,
  serial text not null check (length(serial) <= 80),
  foreign key (watch_id, workspace_id) references public.watches (id, workspace_id) on delete cascade
);

create table public.watch_photos (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  watch_id uuid not null,
  path text not null unique,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  foreign key (watch_id, workspace_id) references public.watches (id, workspace_id) on delete cascade,
  check (path like workspace_id::text || '/' || watch_id::text || '/%')
);
create index on public.watch_photos (watch_id, position);

-- ───────────── Sales ─────────────
create table public.sales (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null,
  watch_id uuid not null,
  buyer_name text not null check (length(btrim(buyer_name)) between 1 and 120),
  sold_on date not null,
  payment_method text not null check (payment_method in ('Bank transfer', 'Cash', 'GCash', 'Maya', 'Card', 'Other')),
  price_cents bigint not null check (price_cents > 0),
  shipping_cents bigint not null default 0 check (shipping_cents >= 0),
  fees_cents bigint not null default 0 check (fees_cents >= 0),
  trade_in_cents bigint not null default 0 check (trade_in_cents >= 0),
  trade_in_watch_id uuid references public.watches (id) on delete set null,
  -- Snapshots at the time of sale, so later edits to the watch don't change past profit.
  ownership text not null check (ownership in ('owned', 'consigned')),
  cost_basis_cents bigint not null check (cost_basis_cents >= 0),
  consignor_payout_cents bigint not null check (consignor_payout_cents >= 0),
  -- FINANCIAL_RULES.md: profit per sale = revenue − cost basis − sale costs; revenue = price − consignor payout.
  profit_cents bigint generated always as
    (price_cents - consignor_payout_cents - cost_basis_cents - shipping_cents - fees_cents) stored,
  voided_at timestamptz,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  check (trade_in_cents <= price_cents),
  foreign key (watch_id, workspace_id) references public.watches (id, workspace_id)
);
-- One watch, one non-voided sale.
create unique index sales_one_per_watch on public.sales (watch_id) where voided_at is null;
create index on public.sales (workspace_id, sold_on desc);

-- A watch is "sold" exactly when it has a non-voided sale.
create function public.check_watch_sold() returns trigger
language plpgsql set search_path = '' as $$
declare
  has_sale boolean := exists (select 1 from public.sales s where s.watch_id = new.id and s.voided_at is null);
begin
  if new.status = 'sold' and not has_sale then
    raise exception 'Record a sale to mark a watch as sold' using errcode = '23514';
  end if;
  if new.status <> 'sold' and has_sale then
    raise exception 'Void the sale first to change this watch''s status' using errcode = '23514';
  end if;
  return new;
end;
$$;
create trigger watches_sold_status before insert or update of status on public.watches
for each row execute function public.check_watch_sold();

create function public.record_sale(
  p_watch_id uuid,
  p_buyer_name text,
  p_price_cents bigint,
  p_shipping_cents bigint default 0,
  p_fees_cents bigint default 0,
  p_trade_in_cents bigint default 0,
  p_payment_method text default 'Cash',
  p_sold_on date default null,
  p_trade_in_brand text default null,
  p_trade_in_model text default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  w public.watches;
  tz text;
  trade_id uuid;
  sale_id uuid;
begin
  select * into w from public.watches where id = p_watch_id for update;
  if not found or not public.has_role(w.workspace_id, array['owner', 'admin', 'staff']) then
    raise exception 'Watch not found' using errcode = 'P0002';
  end if;
  if w.status not in ('available', 'reserved') then
    raise exception 'This watch is % and can''t be sold', w.status using errcode = '23514';
  end if;
  if p_trade_in_cents > 0 then
    if coalesce(btrim(p_trade_in_brand), '') = '' or coalesce(btrim(p_trade_in_model), '') = '' then
      raise exception 'Add the trade-in watch''s brand and model' using errcode = '23514';
    end if;
    -- Rule 2: the incoming watch's cost basis equals its trade-in credit.
    insert into public.watches (workspace_id, brand, model, ownership, status, purchase_cost_cents, supplier, notes)
    values (w.workspace_id, btrim(p_trade_in_brand), btrim(p_trade_in_model), 'owned', 'available', p_trade_in_cents,
            btrim(p_buyer_name), 'Trade-in from the sale of ' || w.brand || ' ' || w.model)
    returning id into trade_id;
  end if;
  select ws.time_zone into tz from public.workspaces ws where ws.id = w.workspace_id;
  insert into public.sales (
    workspace_id, watch_id, buyer_name, sold_on, payment_method, price_cents, shipping_cents, fees_cents,
    trade_in_cents, trade_in_watch_id, ownership, cost_basis_cents, consignor_payout_cents
  ) values (
    w.workspace_id, w.id, btrim(p_buyer_name), coalesce(p_sold_on, (now() at time zone tz)::date), p_payment_method,
    p_price_cents, p_shipping_cents, p_fees_cents, p_trade_in_cents, trade_id, w.ownership,
    w.purchase_cost_cents + w.other_costs_cents, w.consignor_payout_cents
  ) returning id into sale_id;
  update public.watches set status = 'sold' where id = w.id;
  return sale_id;
end;
$$;

-- Rule 5: voiding keeps the sale, marks it voided and returns the watch to available.
create function public.void_sale(p_sale_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  s public.sales;
begin
  select * into s from public.sales where id = p_sale_id and voided_at is null for update;
  if not found or not public.has_role(s.workspace_id, array['owner', 'admin']) then
    raise exception 'Sale not found' using errcode = 'P0002';
  end if;
  update public.sales set voided_at = now() where id = s.id;
  update public.watches set status = 'available' where id = s.watch_id;
end;
$$;

-- ───────────── Row level security ─────────────
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.watches enable row level security;
alter table public.watch_serials enable row level security;
alter table public.watch_photos enable row level security;
alter table public.sales enable row level security;

create policy "members read" on public.workspaces for select to authenticated using (public.is_member(id));
create policy "owners rename" on public.workspaces for update to authenticated
  using (public.has_role(id, array['owner', 'admin'])) with check (public.has_role(id, array['owner', 'admin']));

create policy "members read" on public.workspace_members for select to authenticated using (public.is_member(workspace_id));

create policy "members read" on public.watches for select to authenticated using (public.is_member(workspace_id));
create policy "staff add" on public.watches for insert to authenticated
  with check (public.has_role(workspace_id, array['owner', 'admin', 'staff']));
create policy "staff edit" on public.watches for update to authenticated
  using (public.has_role(workspace_id, array['owner', 'admin', 'staff']))
  with check (public.has_role(workspace_id, array['owner', 'admin', 'staff']));

create policy "admins read" on public.watch_serials for select to authenticated using (public.has_role(workspace_id, array['owner', 'admin']));
create policy "admins add" on public.watch_serials for insert to authenticated with check (public.has_role(workspace_id, array['owner', 'admin']));
create policy "admins edit" on public.watch_serials for update to authenticated
  using (public.has_role(workspace_id, array['owner', 'admin'])) with check (public.has_role(workspace_id, array['owner', 'admin']));
create policy "admins delete" on public.watch_serials for delete to authenticated using (public.has_role(workspace_id, array['owner', 'admin']));

create policy "members read" on public.watch_photos for select to authenticated using (public.is_member(workspace_id));
create policy "staff add" on public.watch_photos for insert to authenticated
  with check (public.has_role(workspace_id, array['owner', 'admin', 'staff']));
create policy "staff edit" on public.watch_photos for update to authenticated
  using (public.has_role(workspace_id, array['owner', 'admin', 'staff']))
  with check (public.has_role(workspace_id, array['owner', 'admin', 'staff']));
create policy "staff delete" on public.watch_photos for delete to authenticated
  using (public.has_role(workspace_id, array['owner', 'admin', 'staff']));

-- Sales are written only through record_sale and void_sale.
create policy "members read" on public.sales for select to authenticated using (public.is_member(workspace_id));

-- Explicit grants: nothing for signed-out visitors.
revoke all on public.workspaces, public.workspace_members, public.watches, public.watch_serials, public.watch_photos, public.sales from anon;
grant select on public.workspaces to authenticated;
grant select on public.workspace_members, public.sales to authenticated;
grant select, insert, update on public.watches to authenticated;
grant select, insert, update, delete on public.watch_serials, public.watch_photos to authenticated;
revoke insert, update, delete on public.workspace_members, public.sales from authenticated;
revoke insert, update, delete on public.workspaces from authenticated;
grant update (name) on public.workspaces to authenticated; -- owners can rename, never change plan or created_by
revoke delete on public.watches from authenticated;

revoke execute on function public.is_member, public.has_role, public.create_workspace, public.record_sale, public.void_sale from public, anon;
grant execute on function public.is_member, public.has_role, public.create_workspace, public.record_sale, public.void_sale to authenticated;

-- ───────────── Photo storage ─────────────
-- Private bucket; path is workspace_id/watch_id/file. Served with short-lived signed URLs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('watch-photos', 'watch-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create function public.path_workspace(path text) returns uuid
language sql immutable set search_path = '' as $$
  select case when split_part(path, '/', 1) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then split_part(path, '/', 1)::uuid end;
$$;

create policy "watch photos: members read" on storage.objects for select to authenticated
  using (bucket_id = 'watch-photos' and public.is_member(public.path_workspace(name)));
create policy "watch photos: staff upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'watch-photos' and public.has_role(public.path_workspace(name), array['owner', 'admin', 'staff']));
create policy "watch photos: staff delete" on storage.objects for delete to authenticated
  using (bucket_id = 'watch-photos' and public.has_role(public.path_workspace(name), array['owner', 'admin', 'staff']));
