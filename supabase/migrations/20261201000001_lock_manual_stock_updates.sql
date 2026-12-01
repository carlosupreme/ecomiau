-- Revoca el permiso público de modificación manual de stock.
-- Ejecuta esto si ya habías corrido la migración inicial.
revoke all on function public.update_product_stock(text, integer) from public, anon, authenticated;
grant execute on function public.update_product_stock(text, integer) to service_role;
