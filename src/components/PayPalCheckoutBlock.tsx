import { useId, useState } from 'react'
import { PayPalButtons, PayPalScriptProvider } from '@paypal/react-paypal-js'
import { AlertCircle, CheckCircle2, ExternalLink, RotateCcw, ShieldCheck } from 'lucide-react'
import { PayPalWordmark } from '@/components/PayPalWordmark'
import {
  useCancelOrder,
  useCompletePayPalSdkOrder,
  useConfirmPendingOrder,
  useReservePayPalLinkOrder,
} from '@/hooks/useInventory'
import { formatMxn } from '@/lib/format'
import type { OrderActionResult } from '@/services/inventoryService'
import type { Product } from '@/types/shop'

const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID?.trim() || ''
const USE_EDGE_FUNCTION = import.meta.env.VITE_USE_PAYPAL_EDGE_FUNCTION === 'true'

export interface CheckoutLineItem {
  product: Product
  quantity: number
}

interface PayPalCheckoutBlockProps {
  items: CheckoutLineItem[]
  onCompleted?: (order: OrderActionResult) => void
  compact?: boolean
}

export function PayPalCheckoutBlock({
  items,
  onCompleted,
  compact = false,
}: PayPalCheckoutBlockProps) {
  const formId = useId()
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [showLinkForm, setShowLinkForm] = useState(false)
  const [activeOrder, setActiveOrder] = useState<OrderActionResult | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [mode, setMode] = useState<'sdk' | 'link'>(PAYPAL_CLIENT_ID ? 'sdk' : 'link')

  const completeSdkOrder = useCompletePayPalSdkOrder()
  const reserveLinkOrder = useReservePayPalLinkOrder()
  const confirmOrder = useConfirmPendingOrder()
  const cancelOrder = useCancelOrder()

  const totalMxn = items.reduce(
    (sum, item) => sum + item.product.price_mxn * item.quantity,
    0
  )
  const hasInsufficientStock = items.some(
    (item) => item.quantity <= 0 || item.quantity > item.product.stock
  )
  const singleProduct = items.length === 1 ? items[0] : null

  const payloadItems = items.map((i) => ({
    product_id: i.product.id,
    quantity: i.quantity,
  }))

  async function handleReserveAndOpenPayPal() {
    setErrorMessage(null)
    if (hasInsufficientStock) {
      setErrorMessage('La cantidad seleccionada supera el stock disponible.')
      return
    }

    try {
      const order = await reserveLinkOrder.mutateAsync({
        items: payloadItems,
        customerName: customerName.trim() || undefined,
        customerEmail: customerEmail.trim() || undefined,
        ttlMinutes: 30,
      })
      setActiveOrder(order)
      setShowLinkForm(false)

      if (singleProduct?.product.paypal_ncp_url) {
        window.open(singleProduct.product.paypal_ncp_url, '_blank', 'noopener,noreferrer')
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'No se pudo reservar el stock para tu compra.'
      )
    }
  }

  async function handleConfirmReservation() {
    if (!activeOrder) return
    setErrorMessage(null)
    try {
      await confirmOrder.mutateAsync(activeOrder.id)
      const confirmed: OrderActionResult = { ...activeOrder, status: 'paid' }
      setActiveOrder(confirmed)
      onCompleted?.(confirmed)
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'No se pudo confirmar el pedido.')
    }
  }

  async function handleCancelReservation() {
    if (!activeOrder) return
    setErrorMessage(null)
    try {
      await cancelOrder.mutateAsync(activeOrder.id)
      setActiveOrder(null)
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'No se pudo liberar el stock.')
    }
  }

  if (activeOrder) {
    const isPaid = activeOrder.status === 'paid'
    return (
      <div
        aria-live="polite"
        className="rounded-2xl border border-[var(--green-bright)] bg-[var(--bg-black)] p-4 text-sm text-[var(--ink-light)]"
      >
        <div className="flex items-start gap-2.5">
          <CheckCircle2
            className={`mt-0.5 h-5 w-5 shrink-0 ${
              isPaid ? 'text-[var(--green-bright)]' : 'text-[var(--yellow-sun)]'
            }`}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-white">
              {isPaid
                ? 'Pago registrado y stock descontado'
                : 'Stock reservado — completa tu pago en PayPal'}
            </p>
            <p className="mt-1 text-xs tabular-nums text-[var(--ink-muted)]">
              Folio:{' '}
              <strong translate="no" className="text-[var(--yellow-sun)]">
                {activeOrder.order_code}
              </strong>{' '}
              · Total: <strong className="text-white">{formatMxn(activeOrder.total_mxn)}</strong>
            </p>

            {!isPaid && (
              <div className="mt-3 space-y-2.5">
                <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                  Tu stock ya fue apartado durante 30 minutos en Supabase. Si la ventana de PayPal
                  no se abrió automáticamente, usa el botón:
                </p>

                <div className="flex flex-col gap-2">
                  {items.map((line) => (
                    <a
                      key={line.product.id}
                      href={line.product.paypal_ncp_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="paypal-btn-replica inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-bold"
                    >
                      <PayPalWordmark className="h-4" />
                      <span>
                        Abrir pago ({line.product.name} × {line.quantity})
                      </span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleConfirmReservation}
                    disabled={confirmOrder.isPending}
                    className="flex-1 rounded-full bg-[var(--green-leaf)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--green-bright)] disabled:opacity-50"
                  >
                    {confirmOrder.isPending ? 'Confirmando…' : 'Ya completé mi pago'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelReservation}
                    disabled={cancelOrder.isPending}
                    className="inline-flex items-center justify-center gap-1 rounded-full border border-[var(--border-dark)] px-3 py-2 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:border-[var(--yellow-sun)] hover:text-white disabled:opacity-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Cancelar y devolver stock
                  </button>
                </div>
              </div>
            )}

            {isPaid && (
              <button
                type="button"
                onClick={() => setActiveOrder(null)}
                className="mt-3 text-xs font-semibold text-[var(--yellow-sun)] underline underline-offset-4 hover:text-white"
              >
                Hacer otra compra
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {errorMessage && (
        <div
          role="alert"
          aria-live="polite"
          className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-950/60 px-3.5 py-2.5 text-xs text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      {PAYPAL_CLIENT_ID && (
        <div className="flex items-center justify-between rounded-full border border-[var(--border-dark)] bg-[var(--bg-black)] p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode('sdk')}
            className={`flex-1 rounded-full px-3 py-1.5 font-semibold transition-colors ${
              mode === 'sdk'
                ? 'bg-[var(--green-leaf)] text-white'
                : 'text-[var(--ink-muted)] hover:text-white'
            }`}
          >
            PayPal Integrado
          </button>
          <button
            type="button"
            onClick={() => setMode('link')}
            className={`flex-1 rounded-full px-3 py-1.5 font-semibold transition-colors ${
              mode === 'link'
                ? 'bg-[var(--green-leaf)] text-white'
                : 'text-[var(--ink-muted)] hover:text-white'
            }`}
          >
            Enlace PayPal Original
          </button>
        </div>
      )}

      {mode === 'sdk' && PAYPAL_CLIENT_ID ? (
        <div className="space-y-2">
          <div className="rounded-2xl bg-white/5 p-2">
            <PayPalScriptProvider
              options={{
                clientId: PAYPAL_CLIENT_ID,
                currency: 'MXN',
                intent: 'capture',
                locale: 'es_MX',
              }}
            >
              <PayPalButtons
                disabled={hasInsufficientStock || completeSdkOrder.isPending}
                style={{
                  layout: 'horizontal',
                  color: 'gold',
                  shape: 'pill',
                  label: 'paypal',
                  height: compact ? 42 : 46,
                  tagline: false,
                }}
                createOrder={(_data, actions) => {
                  setErrorMessage(null)
                  return actions.order.create({
                    intent: 'CAPTURE',
                    purchase_units: [
                      {
                        description: items
                          .map((i) => `${i.product.name} x${i.quantity}`)
                          .join(', '),
                        amount: {
                          currency_code: 'MXN',
                          value: totalMxn.toFixed(2),
                        },
                      },
                    ],
                  })
                }}
                onApprove={async (data, actions) => {
                  try {
                    let payerName: string | undefined
                    let payerEmail: string | undefined

                    if (!USE_EDGE_FUNCTION && actions.order) {
                      const details = await actions.order.capture()
                      payerName = [
                        details.payer?.name?.given_name,
                        details.payer?.name?.surname,
                      ]
                        .filter(Boolean)
                        .join(' ')
                      payerEmail = details.payer?.email_address
                    }

                    const order = await completeSdkOrder.mutateAsync({
                      items: payloadItems,
                      paypalOrderId: data.orderID,
                      customerName: payerName,
                      customerEmail: payerEmail,
                    })
                    setActiveOrder(order)
                    onCompleted?.(order)
                  } catch (err) {
                    setErrorMessage(
                      err instanceof Error
                        ? err.message
                        : 'Ocurrió un problema al descontar el stock tras el pago.'
                    )
                  }
                }}
                onError={() => {
                  setErrorMessage('PayPal reportó un error al iniciar el pago. Intenta de nuevo.')
                }}
              />
            </PayPalScriptProvider>
          </div>
          <p className="flex items-center justify-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--yellow-sun)]" aria-hidden="true" />
            Pago validado con PayPal SDK · Descuento automático en Supabase
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {!showLinkForm ? (
            <button
              type="button"
              disabled={hasInsufficientStock || reserveLinkOrder.isPending}
              onClick={() => {
                setErrorMessage(null)
                setShowLinkForm(true)
              }}
              className="paypal-btn-replica flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-extrabold shadow-sm disabled:cursor-not-allowed disabled:opacity-45"
            >
              <PayPalWordmark className="h-5" />
              <span>Comprar ahora</span>
            </button>
          ) : (
            <div className="space-y-2.5 rounded-2xl border border-[var(--border-green)] bg-[var(--bg-black)] p-4">
              <p className="text-xs font-semibold text-[var(--yellow-sun)]">
                Aparta tu stock antes de ir a PayPal ({formatMxn(totalMxn)})
              </p>
              <div className="grid gap-2">
                <label htmlFor={`${formId}-name`} className="sr-only">
                  Tu nombre (opcional)
                </label>
                <input
                  id={`${formId}-name`}
                  name="customerName"
                  type="text"
                  autoComplete="name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Tu nombre (opcional)…"
                  className="w-full rounded-xl border border-[var(--border-dark)] bg-[var(--surface-dark)] px-3.5 py-2 text-xs text-white placeholder:text-[var(--ink-muted)]/75"
                />
                <label htmlFor={`${formId}-email`} className="sr-only">
                  Tu correo de PayPal (opcional)
                </label>
                <input
                  id={`${formId}-email`}
                  name="customerEmail"
                  type="email"
                  autoComplete="email"
                  spellCheck={false}
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="correo@ejemplo.com (opcional)…"
                  className="w-full rounded-xl border border-[var(--border-dark)] bg-[var(--surface-dark)] px-3.5 py-2 text-xs text-white placeholder:text-[var(--ink-muted)]/75"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={hasInsufficientStock || reserveLinkOrder.isPending}
                  onClick={handleReserveAndOpenPayPal}
                  className="paypal-btn-replica flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-extrabold disabled:opacity-50"
                >
                  <PayPalWordmark className="h-4" />
                  <span>
                    {reserveLinkOrder.isPending
                      ? 'Apartando stock…'
                      : 'Apartar y pagar en PayPal'}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowLinkForm(false)}
                  className="rounded-full border border-[var(--border-dark)] px-3.5 py-2 text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--yellow-sun)] hover:text-white"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--yellow-sun)]" aria-hidden="true" />
            Reserva el stock en Supabase al instante y abre tu enlace PayPal
          </p>
        </div>
      )}
    </div>
  )
}
