import { useState } from 'react'
import { CheckCircle2, Clock, Database, Package, RotateCcw, XCircle } from 'lucide-react'
import {
  useCancelOrder,
  useConfirmPendingOrder,
  useOrders,
  useProducts,
  useReleaseExpiredReservations,
  useUpdateProductStock,
} from '@/hooks/useInventory'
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
    label: 'Reserva PayPal pendiente',
    className: 'bg-amber-100 text-amber-900',
  },
  cancelled: {
    label: 'Cancelado (stock devuelto)',
    className: 'bg-neutral-200 text-neutral-700',
  },
}

export function InventoryPage() {
  const { data: products = [] } = useProducts()
  const { data: orders = [], isLoading: loadingOrders } = useOrders()
  const updateStock = useUpdateProductStock()
  const confirmOrder = useConfirmPendingOrder()
  const cancelOrder = useCancelOrder()
  const releaseExpired = useReleaseExpiredReservations()

  const [draftStock, setDraftStock] = useState<Record<string, string>>({})
  const [feedback, setFeedback] = useState<string | null>(null)

  async function handleSaveStock(productId: string, fallbackValue: number) {
    const parsed = Number(draftStock[productId] ?? fallbackValue)
    if (!Number.isInteger(parsed) || parsed < 0) {
      setFeedback('Ingresa un número entero mayor o igual a 0.')
      return
    }
    setFeedback(null)
    await updateStock.mutateAsync({ productId, newStock: parsed })
    setFeedback('Stock actualizado correctamente.')
  }

  async function handleReleaseExpired() {
    setFeedback(null)
    const released = await releaseExpired.mutateAsync()
    setFeedback(
      released > 0
        ? `Se liberaron ${released} reserva(s) vencida(s) y se restauró el stock.`
        : 'No hay reservas vencidas por liberar.'
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-warm)] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl text-[var(--forest)] sm:text-4xl">Stock y pedidos</h1>
          <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
            Administra existencias y confirma o libera reservas realizadas con enlaces de PayPal.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
              isSupabaseConfigured
                ? 'bg-[var(--meadow)]/20 text-[var(--forest)]'
                : 'bg-amber-100 text-amber-900'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            {isSupabaseConfigured ? 'Supabase conectado' : 'Modo demo local'}
          </span>
          <button
            type="button"
            onClick={handleReleaseExpired}
            disabled={releaseExpired.isPending}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-warm)] bg-white px-4 py-1.5 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-kraft)] disabled:opacity-50"
          >
            <Clock className="h-3.5 w-3.5 text-[var(--leaf)]" />
            Liberar reservas vencidas
          </button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[var(--meadow)] bg-[var(--meadow)]/10 px-4 py-3 text-sm font-medium text-[var(--forest)]">
          {feedback}
        </div>
      )}

      {/* Stock Cards */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-xl text-[var(--forest)]">
          <Package className="h-5 w-5" />
          Inventario actual
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          {products.map((product) => {
            const currentVal = draftStock[product.id] ?? String(product.stock)
            return (
              <div
                key={product.id}
                className="flex flex-col gap-4 rounded-2xl border border-[var(--border-warm)] bg-white p-5 sm:flex-row sm:items-center"
              >
                <img
                  src={assetUrl(product.image_path)}
                  alt={product.name}
                  className="h-24 w-20 shrink-0 rounded-xl bg-[var(--studio-black)] object-cover"
                />
                <div className="flex-1 space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg text-[var(--forest)]">{product.name}</h3>
                    <span className="text-sm font-bold text-[var(--ink)]">
                      ${product.price_mxn.toFixed(2)} MXN
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Stock actual en base de datos:{' '}
                    <strong className="text-[var(--forest)]">{product.stock} unidades</strong>
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="number"
                      min={0}
                      value={currentVal}
                      onChange={(e) =>
                        setDraftStock((prev) => ({ ...prev, [product.id]: e.target.value }))
                      }
                      aria-label={`Nuevo stock para ${product.name}`}
                      className="w-24 rounded-lg border border-[var(--border-warm)] bg-[var(--bg-paper)] px-3 py-1.5 text-sm font-semibold"
                    />
                    <button
                      type="button"
                      disabled={updateStock.isPending}
                      onClick={() => void handleSaveStock(product.id, product.stock)}
                      className="rounded-lg bg-[var(--forest)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--leaf)] disabled:opacity-50"
                    >
                      Guardar stock
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Orders List */}
      <section className="space-y-4">
        <h2 className="text-xl text-[var(--forest)]">Pedidos recientes</h2>

        {loadingOrders ? (
          <div className="h-32 animate-pulse rounded-2xl bg-[var(--surface-kraft)]/60" />
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-warm)] bg-white p-8 text-center text-sm text-[var(--ink-muted)]">
            Aún no hay pedidos registrados. Realiza una compra de prueba desde la tienda para ver el
            descuento automático de stock aquí.
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const badge = STATUS_BADGE[order.status]
              return (
                <div
                  key={order.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-warm)] bg-white p-5 md:flex-row md:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[var(--forest)]">
                        {order.order_code}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}>
                        {badge.label}
                      </span>
                      <span className="text-xs text-[var(--ink-muted)]">
                        {order.payment_method === 'paypal_sdk'
                          ? 'PayPal SDK'
                          : 'Enlace PayPal (reserva)'}
                      </span>
                    </div>

                    <p className="text-sm text-[var(--ink)]">
                      {order.items
                        .map((i) => `${i.product_name} × ${i.quantity}`)
                        .join(' · ')}
                    </p>

                    <p className="text-xs text-[var(--ink-muted)]">
                      Total: <strong>${order.total_mxn.toFixed(2)} MXN</strong>
                      {order.customer_name ? ` · ${order.customer_name}` : ''}
                      {order.customer_email ? ` (${order.customer_email})` : ''} ·{' '}
                      {new Date(order.created_at).toLocaleString('es-MX')}
                    </p>
                  </div>

                  {order.status === 'pending_payment' && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={confirmOrder.isPending}
                        onClick={() => void confirmOrder.mutateAsync(order.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--forest)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--leaf)] disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Confirmar pago
                      </button>
                      <button
                        type="button"
                        disabled={cancelOrder.isPending}
                        onClick={() => void cancelOrder.mutateAsync(order.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-800 hover:bg-red-100 disabled:opacity-50"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Cancelar y devolver stock
                      </button>
                    </div>
                  )}

                  {order.status === 'paid' && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--leaf)]">
                      <CheckCircle2 className="h-4 w-4" />
                      Stock descontado
                    </span>
                  )}

                  {order.status === 'cancelled' && (
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)]">
                      <XCircle className="h-4 w-4" />
                      Stock restaurado
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
