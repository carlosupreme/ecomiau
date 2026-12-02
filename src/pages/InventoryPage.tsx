import { Activity, CheckCircle2, Clock, Database, Package, XCircle } from 'lucide-react'
import { useOrders, useProducts } from '@/hooks/useInventory'
import { assetUrl } from '@/lib/assets'
import { formatDateTime, formatMxn } from '@/lib/format'
import { isSupabaseConfigured } from '@/lib/supabase'

const STATUS_BADGE: Record<
  'paid' | 'pending_payment' | 'cancelled',
  { label: string; className: string }
> = {
  paid: {
    label: 'Pagado',
    className: 'bg-[var(--green-leaf)] text-white',
  },
  pending_payment: {
    label: 'Reserva PayPal en curso',
    className: 'bg-[var(--yellow-sun)] text-[var(--ink-dark)]',
  },
  cancelled: {
    label: 'Cancelado (stock restaurado)',
    className: 'bg-neutral-700 text-neutral-200',
  },
}

export function InventoryPage() {
  const { data: products = [] } = useProducts()
  const { data: orders = [], isLoading: loadingOrders } = useOrders()
  const totalAvailable = products.reduce((sum, p) => sum + p.stock, 0)

  return (
    <div className="bg-[var(--bg-black)]">
      {/* Top Green Summary Banner */}
      <section className="border-b-4 border-[var(--yellow-sun)] bg-[var(--green-deep)] text-white">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-end">
          <div>
            <span className="brush-yellow inline-block px-3.5 py-1 text-xs font-extrabold">
              Solo lectura · Tiempo real
            </span>
            <h1 className="mt-3 text-3xl text-white sm:text-5xl">Stock en vivo</h1>
            <p className="mt-1.5 max-w-xl text-sm text-[var(--ink-light)]/85">
              Consulta cuántas bolsas quedan disponibles y cómo cambia el inventario con cada compra
              realizada en la tienda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-[var(--border-green)] bg-[var(--bg-black)] px-5 py-3">
              <p className="text-[11px] font-medium text-[var(--ink-muted)]">Total disponible</p>
              <p className="text-2xl font-extrabold tabular-nums text-[var(--yellow-sun)]">
                {totalAvailable} bolsas
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold ${
                isSupabaseConfigured
                  ? 'bg-[var(--bg-black)] text-[var(--green-bright)]'
                  : 'bg-[var(--yellow-sun)] text-[var(--ink-dark)]'
              }`}
            >
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              {isSupabaseConfigured ? 'Supabase Realtime activo' : 'Modo demo local'}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6">
        {/* Read-only Live Stock Cards */}
        <section className="space-y-5">
          <h2 className="flex items-center gap-2 text-2xl text-white">
            <Package className="h-5 w-5 text-[var(--yellow-sun)]" aria-hidden="true" />
            Disponibilidad por presentación
          </h2>

          <div className="grid gap-6 md:grid-cols-2">
            {products.map((product) => {
              const isLow = product.stock > 0 && product.stock <= 10
              const isOut = product.stock <= 0
              const maxRef = product.weight_kg <= 3 ? 50 : 30
              const percent = Math.min(100, Math.round((product.stock / maxRef) * 100))

              return (
                <div
                  key={product.id}
                  className="flex flex-col gap-5 rounded-3xl border border-[var(--border-dark)] bg-[var(--surface-dark)] p-5 sm:flex-row sm:items-center"
                >
                  <img
                    src={assetUrl(product.image_path)}
                    alt={product.name}
                    width={96}
                    height={120}
                    className="h-32 w-24 shrink-0 rounded-2xl bg-black object-cover"
                  />
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-xl text-white">{product.name}</h3>
                      <span className="text-sm font-bold tabular-nums text-[var(--yellow-sun)]">
                        {formatMxn(product.price_mxn)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between rounded-2xl border border-[var(--border-dark)] bg-[var(--bg-black)] px-4 py-3">
                      <span className="text-xs font-medium text-[var(--ink-muted)]">
                        Existencias disponibles
                      </span>
                      <span
                        className={`text-2xl font-extrabold tabular-nums ${
                          isOut
                            ? 'text-red-400'
                            : isLow
                              ? 'text-[var(--yellow-sun)]'
                              : 'text-[var(--green-bright)]'
                        }`}
                      >
                        {product.stock}{' '}
                        <span className="text-xs font-medium text-[var(--ink-muted)]">
                          {product.stock === 1 ? 'unidad' : 'unidades'}
                        </span>
                      </span>
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-black)]">
                      <div
                        className={`h-full rounded-full transition-[width] duration-300 ${
                          isOut
                            ? 'bg-red-500'
                            : isLow
                              ? 'bg-[var(--yellow-sun)]'
                              : 'bg-[var(--green-bright)]'
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <p className="flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
                      <Activity
                        className="h-3.5 w-3.5 text-[var(--yellow-sun)]"
                        aria-hidden="true"
                      />
                      Última actualización: {formatDateTime(product.updated_at)}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Read-only Order / Stock Movements Feed */}
        <section className="space-y-5">
          <h2 className="text-2xl text-white">Movimientos recientes de stock</h2>

          {loadingOrders ? (
            <div className="h-32 animate-pulse rounded-2xl bg-[var(--surface-dark)]" />
          ) : orders.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[var(--border-dark)] bg-[var(--surface-dark)] p-8 text-center text-sm text-[var(--ink-muted)]">
              Aún no hay movimientos registrados. Cuando se complete una compra en la tienda, verás
              aquí el descuento de stock automáticamente.
            </div>
          ) : (
            <div className="space-y-3" aria-live="polite">
              {orders.map((order) => {
                const badge = STATUS_BADGE[order.status]
                const unitsTotal = order.items.reduce((acc, i) => acc + i.quantity, 0)

                return (
                  <div
                    key={order.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border-dark)] bg-[var(--surface-dark)] p-5 md:flex-row md:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          translate="no"
                          className="font-mono text-sm font-bold text-[var(--yellow-sun)]"
                        >
                          {order.order_code}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                        <span className="text-xs text-[var(--ink-muted)]">
                          {order.payment_method === 'paypal_sdk' ? 'PayPal SDK' : 'Enlace PayPal'}
                        </span>
                      </div>

                      <p className="text-sm font-medium text-white">
                        {order.items.map((i) => `${i.product_name} × ${i.quantity}`).join(' · ')}
                      </p>

                      <p className="text-xs tabular-nums text-[var(--ink-muted)]">
                        Total: <strong className="text-white">{formatMxn(order.total_mxn)}</strong>{' '}
                        · {formatDateTime(order.created_at)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-bold tabular-nums">
                      {order.status === 'paid' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--green-deep)] px-3 py-1 text-[var(--green-bright)]">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />-{unitsTotal} en
                          stock
                        </span>
                      )}
                      {order.status === 'pending_payment' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--yellow-sun)]/15 px-3 py-1 text-[var(--yellow-sun)]">
                          <Clock className="h-4 w-4" aria-hidden="true" />-{unitsTotal} reservadas
                        </span>
                      )}
                      {order.status === 'cancelled' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[var(--ink-muted)]">
                          <XCircle className="h-4 w-4" aria-hidden="true" />+{unitsTotal}{' '}
                          restauradas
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
    </div>
  )
}
