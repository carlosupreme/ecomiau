-- Corrige el bug donde SELECT ... INTO sobrescribía v_total con NULL
-- cuando el paypal_order_id no existía todavía en public.orders.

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

  -- Idempotencia usando un record separado para no sobrescribir v_total con NULL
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

grant execute on function public.complete_order_and_decrement_stock(jsonb, text, text, text) to anon, authenticated;
revoke all on function public.update_product_stock(text, integer) from public, anon, authenticated;
grant execute on function public.update_product_stock(text, integer) to service_role;
