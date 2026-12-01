import { Activity, CheckCircle2, Clock, Database, Package, XCircle } from 'lucide-react'
import { useOrders, useProducts } from '@/hooks/useInventory'
import { assetUrl } from '@/lib/assets'
import { isSupabaseConfigured } from '@/lib/supabase'

const STATUS_BADGE: Record<
  'paid' | 'pending_payment' | 'cancelled',
  { label: string; className: string }
> = {
  paid: {
    label: 'Pagado',
    className: 'bg-[var(--meadow)]/20 text-[var(--forest)]',
  },
  pending_payment: {
    label: 'Reserva PayPal en curso',
    className: 'bg-amber-100 text-amber-900',
  },
  cancelled: {
    label: 'Cancelado (stock restaurado)',
    className: 'bg-neutral-200 text-neutral-700',
  },
}

export function InventoryPage() {
  const { data: products = [] } = useProducts()
  const { data: orders = [], isLoading: loadingOrders } = useOrders()

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-warm)] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl text-[var(--forest)] sm:text-4xl">Stock en vivo</h1>
          <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
            Consulta las unidades disponibles en tiempo real y el historial de cambios por cada
            compra realizada.
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1.5 text-xs font-semibold sm:self-auto ${
            isSupabaseConfigured
              ? 'bg-[var(--meadow)]/20 text-[var(--forest)]'
              : 'bg-amber-100 text-amber-900'
          }`}
        >
          <Database className="h-3.5 w-3.5" />
          {isSupabaseConfigured ? 'Sincronizado en vivo con Supabase' : 'Modo demo local'}
        </span>
      </div>

      {/* Read-only Live Stock Cards */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-xl text-[var(--forest)]">
          <Package className="h-5 w-5" />
          Disponibilidad actual
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          {products.map((product) => {
            const isLow = product.stock > 0 && product.stock <= 10
            const isOut = product.stock <= 0

            return (
              <div
                key={product.id}
                className="flex flex-col gap-4 rounded-2xl border border-[var(--border-warm)] bg-white p-5 sm:flex-row sm:items-center"
              >
                <img
                  src={assetUrl(product.image_path)}
                  alt={product.name}
                  className="h-28 w-22 shrink-0 rounded-xl bg-[var(--studio-black)] object-cover"
                />
                <div className="flex-1 space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg text-[var(--forest)]">{product.name}</h3>
                    <span className="text-sm font-bold text-[var(--ink)]">
                      ${product.price_mxn.toFixed(2)} MXN
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[var(--border-warm)] bg-[var(--bg-paper)] px-4 py-3">
                    <span className="text-xs font-medium text-[var(--ink-muted)]">
                      Existencias disponibles
                    </span>
                    <span
                      className={`text-2xl font-bold tabular-nums ${
                        isOut
                          ? 'text-red-700'
                          : isLow
                            ? 'text-amber-700'
                            : 'text-[var(--forest)]'
                      }`}
                    >
                      {product.stock}{' '}
                      <span className="text-xs font-medium text-[var(--ink-muted)]">
                        {product.stock === 1 ? 'unidad' : 'unidades'}
                      </span>
                    </span>
                  </div>

                  <p className="flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
                    <Activity className="h-3.5 w-3.5 text-[var(--leaf)]" />
                    Última actualización:{' '}
                    {new Date(product.updated_at).toLocaleString('es-MX')}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Read-only Order / Stock Movements Feed */}
      <section className="space-y-4">
        <h2 className="text-xl text-[var(--forest)]">Movimientos recientes de stock</h2>

        {loadingOrders ? (
          <div className="h-32 animate-pulse rounded-2xl bg-[var(--surface-kraft)]/60" />
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-warm)] bg-white p-8 text-center text-sm text-[var(--ink-muted)]">
            Aún no hay movimientos registrados. Cuando se complete una compra en la tienda, verás
            aquí el descuento de stock automáticamente.
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const badge = STATUS_BADGE[order.status]
              const unitsTotal = order.items.reduce((acc, i) => acc + i.quantity, 0)

              return (
                <div
                  key={order.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border-warm)] bg-white p-5 md:flex-row md:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[var(--forest)]">
                        {order.order_code}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                      <span className="text-xs text-[var(--ink-muted)]">
                        {order.payment_method === 'paypal_sdk'
                          ? 'PayPal SDK'
                          : 'Enlace PayPal'}
                      </span>
                    </div>

                    <p className="text-sm text-[var(--ink)]">
                      {order.items
                        .map((i) => `${i.product_name} × ${i.quantity}`)
                        .join(' · ')}
                    </p>

                    <p className="text-xs text-[var(--ink-muted)]">
                      Total: <strong>${order.total_mxn.toFixed(2)} MXN</strong> ·{' '}
                      {new Date(order.created_at).toLocaleString('es-MX')}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    {order.status === 'paid' && (
                      <span className="inline-flex items-center gap-1 text-[var(--leaf)]">
                        <CheckCircle2 className="h-4 w-4" />
                        -{unitsTotal} en stock
                      </span>
                    )}
                    {order.status === 'pending_payment' && (
                      <span className="inline-flex items-center gap-1 text-amber-800">
                        <Clock className="h-4 w-4" />
                        -{unitsTotal} reservadas
                      </span>
                    )}
                    {order.status === 'cancelled' && (
                      <span className="inline-flex items-center gap-1 text-[var(--ink-muted)]">
                        <XCircle className="h-4 w-4" />
                        +{unitsTotal} restauradas
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
