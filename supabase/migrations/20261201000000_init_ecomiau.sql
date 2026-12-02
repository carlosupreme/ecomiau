-- ============================================================================
-- ECOMIAU — Esquema de Inventario, Pedidos y Descuento Atómico de Stock
-- Ejecuta este archivo en el SQL Editor de Supabase o mediante Supabase MCP/CLI.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Tabla de productos
create table if not exists public.products (
  id text primary key,
  slug text unique not null,
  name text not null,
  subtitle text not null,
  weight_kg numeric(6,2) not null,
  price_mxn numeric(10,2) not null check (price_mxn >= 0),
  stock integer not null default 0 check (stock >= 0),
  image_path text not null,
  features text[] not null default '{}',
  paypal_ncp_url text not null,
  paypal_hosted_button_id text not null,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 2. Tabla de pedidos
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique not null,
  status text not null check (status in ('paid', 'pending_payment', 'cancelled')),
  payment_method text not null check (payment_method in ('paypal_sdk', 'paypal_link')),
  paypal_order_id text unique,
  customer_name text,
  customer_email text,
  total_mxn numeric(10,2) not null check (total_mxn >= 0),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Partidas del pedido
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null references public.products(id),
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price_mxn numeric(10,2) not null check (unit_price_mxn >= 0)
);

create index if not exists idx_order_items_order_id on public.order_items(order_id);
create index if not exists idx_orders_status_expires on public.orders(status, expires_at);

-- Trigger de updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- 4. Datos iniciales (migrados desde el Google Sheet original de ECOMIAU)
insert into public.products (
  id, slug, name, subtitle, weight_kg, price_mxn, stock, image_path, features, paypal_ncp_url, paypal_hosted_button_id
)
values
  (
    'ecomiau-3kg',
    'ecomiau-3kg',
    'ECOMIAU 3 Kg',
    'Sustituto Ecológico para desechos de Gatos',
    3,
    99.99,
    50,
    'images/product-3kg.png',
    array['100% Biodegradable', 'Neutraliza olores', 'Absorbente', 'Aglutinante', 'Fácil de limpiar'],
    'https://www.paypal.com/ncp/payment/3P3JMCBDZFRBS',
    '3P3JMCBDZFRBS'
  ),
  (
    'ecomiau-10kg',
    'ecomiau-10kg',
    'ECOMIAU 10 Kg',
    'Sustituto Ecológico para desechos de Gatos',
    10,
    399.99,
    30,
    'images/product-10kg.png',
    array['100% Biodegradable', 'Neutraliza olores', 'Absorbente', 'Aglutinante', 'Fácil de limpiar'],
    'https://www.paypal.com/ncp/payment/JR47ECQTCPEZE',
    'JR47ECQTCPEZE'
  )
on conflict (id) do nothing;

-- 5. Habilitar Realtime para stock en vivo
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'products'
  ) then
    alter publication supabase_realtime add table public.products;
  end if;
end $$;

-- 6. Seguridad RLS
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Lectura pública del catálogo activo
drop policy if exists "Productos visibles para todos" on public.products;
create policy "Productos visibles para todos"
  on public.products for select
  using (active = true);

-- Lectura de pedidos para el panel de seguimiento (en producción restringe con Supabase Auth)
drop policy if exists "Lectura de pedidos" on public.orders;
create policy "Lectura de pedidos"
  on public.orders for select
  using (true);

drop policy if exists "Lectura de partidas de pedidos" on public.order_items;
create policy "Lectura de partidas de pedidos"
  on public.order_items for select
  using (true);

-- ============================================================================
-- 7. RPCs atómicas para evitar sobreventa (race-condition safe con FOR UPDATE)
-- ============================================================================

-- 7a. Completar pago PayPal SDK y descontar stock en una sola transacción
create or replace function public.complete_order_and_decrement_stock(
  p_items jsonb,
  p_paypal_order_id text,
  p_customer_name text default null,
  p_customer_email text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item jsonb;
  v_product record;
  v_existing record;
  v_qty integer;
  v_total numeric(10,2) := 0;
  v_order_id uuid;
  v_order_code text;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'El carrito está vacío.';
  end if;

  -- Idempotencia: si este PayPal order ID ya fue procesado, devolver la orden existente
  if p_paypal_order_id is not null then
    select id, order_code, total_mxn
    into v_existing
    from public.orders
    where paypal_order_id = p_paypal_order_id;

    if found then
      return jsonb_build_object(
        'id', v_existing.id,
        'order_code', v_existing.order_code,
        'status', 'paid',
        'total_mxn', v_existing.total_mxn
      );
    end if;
  end if;

  v_total := 0;

  -- Validar y bloquear filas de stock
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty is null or v_qty <= 0 then
      raise exception 'Cantidad inválida para el producto %', v_item->>'product_id';
    end if;

    select * into v_product
    from public.products
    where id = v_item->>'product_id' and active = true
    for update;

    if not found then
      raise exception 'Producto no encontrado: %', v_item->>'product_id';
    end if;

    if v_product.stock < v_qty then
      raise exception 'Stock insuficiente para %. Disponible: %', v_product.name, v_product.stock;
    end if;

    v_total := v_total + (v_product.price_mxn * v_qty);
  end loop;

  v_order_code := 'ECO-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));

  insert into public.orders (
    order_code, status, payment_method, paypal_order_id, customer_name, customer_email, total_mxn
  )
  values (
    v_order_code, 'paid', 'paypal_sdk', p_paypal_order_id, p_customer_name, p_customer_email, v_total
  )
  returning id into v_order_id;

  -- Insertar partidas y descontar stock
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;

    select * into v_product
    from public.products
    where id = v_item->>'product_id';

    insert into public.order_items (order_id, product_id, product_name, quantity, unit_price_mxn)
    values (v_order_id, v_product.id, v_product.name, v_qty, v_product.price_mxn);

    update public.products
    set stock = stock - v_qty
    where id = v_product.id;
  end loop;

  return jsonb_build_object(
    'id', v_order_id,
    'order_code', v_order_code,
    'status', 'paid',
    'total_mxn', v_total
  );
end;
$$;

-- 7b. Reservar stock antes de abrir el enlace directo de PayPal NCP
create or replace function public.reserve_order_stock(
  p_items jsonb,
  p_customer_name text default null,
  p_customer_email text default null,
  p_ttl_minutes integer default 30
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item jsonb;
  v_product record;
  v_qty integer;
  v_total numeric(10,2) := 0;
  v_order_id uuid;
  v_order_code text;
  v_expires_at timestamptz := now() + make_interval(mins => greatest(p_ttl_minutes, 5));
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'El carrito está vacío.';
  end if;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty is null or v_qty <= 0 then
      raise exception 'Cantidad inválida.';
    end if;

    select * into v_product
    from public.products
    where id = v_item->>'product_id' and active = true
    for update;

    if not found then
      raise exception 'Producto no encontrado: %', v_item->>'product_id';
    end if;

    if v_product.stock < v_qty then
      raise exception 'Stock insuficiente para %. Disponible: %', v_product.name, v_product.stock;
    end if;

    v_total := v_total + (v_product.price_mxn * v_qty);
  end loop;

  v_order_code := 'ECO-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));

  insert into public.orders (
    order_code, status, payment_method, customer_name, customer_email, total_mxn, expires_at
  )
  values (
    v_order_code, 'pending_payment', 'paypal_link', p_customer_name, p_customer_email, v_total, v_expires_at
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;

    select * into v_product
    from public.products
    where id = v_item->>'product_id';

    insert into public.order_items (order_id, product_id, product_name, quantity, unit_price_mxn)
    values (v_order_id, v_product.id, v_product.name, v_qty, v_product.price_mxn);

    update public.products
    set stock = stock - v_qty
    where id = v_product.id;
  end loop;

  return jsonb_build_object(
    'id', v_order_id,
    'order_code', v_order_code,
    'status', 'pending_payment',
    'total_mxn', v_total,
    'expires_at', v_expires_at
  );
end;
$$;

-- 7c. Confirmar una reserva pagada vía enlace PayPal
create or replace function public.confirm_pending_order(p_order_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order record;
begin
  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Pedido no encontrado.';
  end if;

  if v_order.status = 'cancelled' then
    raise exception 'No se puede confirmar un pedido cancelado.';
  end if;

  update public.orders
  set status = 'paid', expires_at = null
  where id = p_order_id;

  return jsonb_build_object('id', p_order_id, 'status', 'paid');
end;
$$;

-- 7d. Cancelar reserva y devolver stock automáticamente
create or replace function public.cancel_order_and_restore_stock(p_order_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order record;
  v_item record;
begin
  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Pedido no encontrado.';
  end if;

  if v_order.status = 'cancelled' then
    return jsonb_build_object('id', p_order_id, 'status', 'cancelled');
  end if;

  for v_item in select * from public.order_items where order_id = p_order_id
  loop
    update public.products
    set stock = stock + v_item.quantity
    where id = v_item.product_id;
  end loop;

  update public.orders
  set status = 'cancelled', expires_at = null
  where id = p_order_id;

  return jsonb_build_object('id', p_order_id, 'status', 'cancelled');
end;
$$;

-- 7e. Liberar reservas vencidas (ejecutable manualmente o con pg_cron)
create or replace function public.release_expired_reservations()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order record;
  v_count integer := 0;
begin
  for v_order in
    select id from public.orders
    where status = 'pending_payment'
      and expires_at is not null
      and expires_at < now()
  loop
    perform public.cancel_order_and_restore_stock(v_order.id);
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;

-- 7f. Actualizar stock manualmente (solo restringido a service_role / Dashboard de Supabase)
create or replace function public.update_product_stock(
  p_product_id text,
  p_new_stock integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_new_stock < 0 then
    raise exception 'El stock no puede ser negativo.';
  end if;

  update public.products
  set stock = p_new_stock
  where id = p_product_id;

  if not found then
    raise exception 'Producto no encontrado.';
  end if;

  return jsonb_build_object('id', p_product_id, 'stock', p_new_stock);
end;
$$;

grant execute on function public.complete_order_and_decrement_stock(jsonb, text, text, text) to anon, authenticated;
grant execute on function public.reserve_order_stock(jsonb, text, text, integer) to anon, authenticated;
grant execute on function public.confirm_pending_order(uuid) to anon, authenticated;
grant execute on function public.cancel_order_and_restore_stock(uuid) to anon, authenticated;
grant execute on function public.release_expired_reservations() to anon, authenticated;
revoke all on function public.update_product_stock(text, integer) from public, anon, authenticated;
grant execute on function public.update_product_stock(text, integer) to service_role;
