import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { PayPalCheckoutBlock, type CheckoutLineItem } from '@/components/PayPalCheckoutBlock'
import { useCart } from '@/context/CartContext'
import { useProducts } from '@/hooks/useInventory'
import { assetUrl } from '@/lib/assets'
import { formatMxn } from '@/lib/format'
import type { OrderActionResult } from '@/services/inventoryService'

export function CartDrawer() {
  const { items, isOpen, closeCart, setItemQuantity, removeItem, clearCart } = useCart()
  const { data: products = [] } = useProducts()
  const [completedOrder, setCompletedOrder] = useState<OrderActionResult | null>(null)

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, closeCart])

  if (!isOpen) return null

  const resolvedItems: CheckoutLineItem[] = items
    .map((ci) => {
      const product = products.find((p) => p.id === ci.productId)
      return product ? { product, quantity: ci.quantity } : null
    })
    .filter((x): x is CheckoutLineItem => x !== null)

  const subtotal = resolvedItems.reduce(
    (sum, item) => sum + item.product.price_mxn * item.quantity,
    0
  )

  function handleClose() {
    setCompletedOrder(null)
    closeCart()
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-[3px]">
      <button
        type="button"
        aria-label="Cerrar fondo del carrito"
        onClick={handleClose}
        className="absolute inset-0 h-full w-full cursor-default"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        className="relative z-10 flex h-full w-full max-w-md flex-col overscroll-contain border-l border-[var(--border-dark)] bg-[var(--bg-black)] text-[var(--ink-light)] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-dark)] bg-[var(--green-deep)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[var(--yellow-sun)]" aria-hidden="true" />
            <h2 className="text-lg text-white">Tu carrito</h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar carrito"
            className="rounded-full p-1.5 text-[var(--yellow-soft)] transition-colors hover:bg-black/30 hover:text-[var(--yellow-sun)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          {completedOrder && resolvedItems.length === 0 ? (
            <div
              aria-live="polite"
              className="flex h-full flex-col items-center justify-center gap-5 text-center"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--green-deep)] text-[var(--yellow-sun)]">
                <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display text-2xl text-white">¡Compra confirmada!</h3>
                <p className="text-sm text-[var(--ink-muted)]">
                  Tu pago con PayPal fue procesado y el stock se descontó automáticamente en
                  Supabase.
                </p>
              </div>
              <div className="w-full rounded-2xl border border-[var(--green-bright)] bg-[var(--surface-dark)] p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--ink-muted)]">Folio</span>
                  <strong translate="no" className="font-mono text-[var(--yellow-sun)]">
                    {completedOrder.order_code}
                  </strong>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-[var(--border-dark)] pt-2">
                  <span className="text-[var(--ink-muted)]">Total pagado</span>
                  <strong className="tabular-nums text-white">
                    {formatMxn(completedOrder.total_mxn)}
                  </strong>
                </div>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <Link
                  to="/inventario"
                  onClick={handleClose}
                  className="rounded-full bg-[var(--yellow-sun)] px-5 py-2.5 text-sm font-extrabold text-[var(--ink-dark)] transition-colors hover:bg-[var(--yellow-sun-hover)]"
                >
                  Ver stock en vivo
                </Link>
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-full border border-[var(--border-dark)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[var(--yellow-sun)]"
                >
                  Seguir comprando
                </button>
              </div>
            </div>
          ) : resolvedItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--surface-dark)] text-[var(--yellow-sun)]">
                <ShoppingBag className="h-8 w-8" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-white">Tu carrito está vacío</p>
                <p className="text-sm text-[var(--ink-muted)]">
                  Agrega nuestras presentaciones biodegradables de 3&nbsp;Kg o 10&nbsp;Kg.
                </p>
              </div>
              <Link
                to="/tienda"
                onClick={handleClose}
                className="rounded-full bg-[var(--yellow-sun)] px-6 py-2.5 text-sm font-bold text-[var(--ink-dark)] transition-colors hover:bg-[var(--yellow-sun-hover)]"
              >
                Ir a la tienda
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {resolvedItems.map(({ product, quantity }) => (
                <li
                  key={product.id}
                  className="flex gap-3 rounded-xl border border-[var(--border-dark)] bg-[var(--surface-dark)] p-3"
                >
                  <img
                    src={assetUrl(product.image_path)}
                    alt={product.name}
                    width={64}
                    height={80}
                    className="h-20 w-16 shrink-0 rounded-lg bg-black object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-white">{product.name}</p>
                        <p className="text-xs tabular-nums text-[var(--ink-muted)]">
                          {formatMxn(product.price_mxn)} · Stock: {product.stock}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(product.id)}
                        aria-label={`Quitar ${product.name}`}
                        className="rounded-md p-1 text-[var(--ink-muted)] transition-colors hover:bg-red-950 hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[var(--border-dark)] bg-[var(--bg-black)]">
                        <button
                          type="button"
                          onClick={() => setItemQuantity(product.id, quantity - 1, product.stock)}
                          aria-label={`Restar unidad de ${product.name}`}
                          className="p-1.5 text-[var(--ink-light)] transition-colors hover:text-[var(--yellow-sun)]"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-bold tabular-nums text-white">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setItemQuantity(product.id, quantity + 1, product.stock)}
                          disabled={quantity >= product.stock}
                          aria-label={`Sumar unidad de ${product.name}`}
                          className="p-1.5 text-[var(--ink-light)] transition-colors hover:text-[var(--yellow-sun)] disabled:opacity-35"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="text-sm font-bold tabular-nums text-[var(--yellow-sun)]">
                        {formatMxn(product.price_mxn * quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {resolvedItems.length > 0 && (
          <div className="border-t border-[var(--border-dark)] bg-[var(--surface-dark)] px-5 py-4">
            <div className="mb-3 flex items-baseline justify-between">
              <span className="text-sm font-medium text-[var(--ink-muted)]">Total estimado</span>
              <span className="text-xl font-extrabold tabular-nums text-[var(--yellow-sun)]">
                {formatMxn(subtotal)}
              </span>
            </div>

            <PayPalCheckoutBlock
              items={resolvedItems}
              compact
              onCompleted={(order) => {
                setCompletedOrder(order)
                clearCart()
              }}
            />
          </div>
        )}
      </aside>
    </div>
  )
}
