import { Link } from '@tanstack/react-router'
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { PayPalCheckoutBlock, type CheckoutLineItem } from '@/components/PayPalCheckoutBlock'
import { useCart } from '@/context/CartContext'
import { useProducts } from '@/hooks/useInventory'
import { assetUrl } from '@/lib/assets'

export function CartDrawer() {
  const { items, isOpen, closeCart, setItemQuantity, removeItem, clearCart } = useCart()
  const { data: products = [] } = useProducts()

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

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]">
      <div
        className="absolute inset-0"
        onClick={closeCart}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="Carrito de compras"
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-[var(--bg-paper)] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-warm)] px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[var(--forest)]" />
            <h2 className="text-lg text-[var(--forest)]">Tu carrito</h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="rounded-full p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-kraft)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {resolvedItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <ShoppingBag className="h-10 w-10 text-[var(--ink-muted)]/50" />
              <div className="space-y-1">
                <p className="font-semibold text-[var(--ink)]">Tu carrito está vacío</p>
                <p className="text-sm text-[var(--ink-muted)]">
                  Agrega nuestras presentaciones biodegradables de 3 Kg o 10 Kg.
                </p>
              </div>
              <Link
                to="/tienda"
                onClick={closeCart}
                className="rounded-full bg-[var(--forest)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--leaf)]"
              >
                Ir a la tienda
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {resolvedItems.map(({ product, quantity }) => (
                <li
                  key={product.id}
                  className="flex gap-3 rounded-xl border border-[var(--border-warm)] bg-white p-3"
                >
                  <img
                    src={assetUrl(product.image_path)}
                    alt={product.name}
                    className="h-20 w-16 shrink-0 rounded-lg bg-[var(--studio-black)] object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[var(--ink)]">{product.name}</p>
                        <p className="text-xs text-[var(--ink-muted)]">
                          ${product.price_mxn.toFixed(2)} MXN · Stock: {product.stock}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(product.id)}
                        aria-label={`Quitar ${product.name}`}
                        className="rounded-md p-1 text-[var(--ink-muted)] hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[var(--border-warm)] bg-[var(--bg-paper)]">
                        <button
                          type="button"
                          onClick={() => setItemQuantity(product.id, quantity - 1, product.stock)}
                          aria-label="Restar unidad"
                          className="p-1.5 text-[var(--ink)] hover:text-[var(--forest)]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-semibold">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setItemQuantity(product.id, quantity + 1, product.stock)}
                          disabled={quantity >= product.stock}
                          aria-label="Sumar unidad"
                          className="p-1.5 text-[var(--ink)] hover:text-[var(--forest)] disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[var(--forest)]">
                        ${(product.price_mxn * quantity).toFixed(2)} MXN
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {resolvedItems.length > 0 && (
          <div className="border-t border-[var(--border-warm)] bg-white px-5 py-4">
            <div className="mb-3 flex items-baseline justify-between">
              <span className="text-sm font-medium text-[var(--ink-muted)]">Total estimado</span>
              <span className="text-xl font-bold text-[var(--forest)]">
                ${subtotal.toFixed(2)} MXN
              </span>
            </div>

            <PayPalCheckoutBlock
              items={resolvedItems}
              compact
              onCompleted={() => clearCart()}
            />
          </div>
        )}
      </aside>
    </div>
  )
}
