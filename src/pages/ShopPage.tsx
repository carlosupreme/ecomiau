import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Check, Database, Minus, Plus, RefreshCw, ShoppingBag } from 'lucide-react'
import { PayPalCheckoutBlock } from '@/components/PayPalCheckoutBlock'
import { useCart } from '@/context/CartContext'
import { useProducts } from '@/hooks/useInventory'
import { assetUrl } from '@/lib/assets'
import { isSupabaseConfigured } from '@/lib/supabase'
import type { Product } from '@/types/shop'

function ProductPurchaseCard({ product }: { product: Product }) {
  const [qty, setQty] = useState(1)
  const { addItem, openCart } = useCart()

  const safeQty = Math.min(Math.max(qty, 1), Math.max(product.stock, 1))
  const isOutOfStock = product.stock <= 0

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border-warm)] bg-white lg:grid lg:grid-cols-12">
      {/* Studio product image */}
      <div className="relative flex items-center justify-center bg-[var(--studio-black)] lg:col-span-5">
        <img
          src={assetUrl(product.image_path)}
          alt={product.name}
          className="h-80 w-full object-cover lg:h-full"
        />
        <span
          className={`absolute top-4 left-4 rounded-full px-3 py-1 text-xs font-bold shadow-sm ${
            product.stock > 10
              ? 'bg-[#274e13] text-white'
              : product.stock > 0
                ? 'bg-[#ffd966] text-[#1c1c1c]'
                : 'bg-red-700 text-white'
          }`}
        >
          {product.stock > 0 ? `${product.stock} disponibles` : 'Agotado'}
        </span>
      </div>

      {/* Product info & checkout */}
      <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-2xl text-[var(--forest)] sm:text-3xl">{product.name}</h2>
            <p className="text-2xl font-bold text-[var(--forest)] sm:text-3xl">
              ${product.price_mxn.toFixed(2)}{' '}
              <span className="text-sm font-medium text-[var(--ink-muted)]">MXN</span>
            </p>
          </div>

          <p className="mt-1.5 text-sm font-medium text-[var(--leaf)]">{product.subtitle}</p>

          <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {product.features.map((feat) => (
              <li key={feat} className="flex items-center gap-2 text-sm text-[var(--ink)]">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--meadow)]/20 text-[var(--forest)]">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-7 space-y-4 border-t border-[var(--border-warm)] pt-5">
          {/* Quantity + Add to cart */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-[var(--border-warm)] bg-[var(--bg-paper)]">
              <button
                type="button"
                disabled={isOutOfStock || safeQty <= 1}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Disminuir cantidad"
                className="p-2.5 text-[var(--ink)] hover:text-[var(--forest)] disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-10 text-center text-sm font-bold">{safeQty}</span>
              <button
                type="button"
                disabled={isOutOfStock || safeQty >= product.stock}
                onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                aria-label="Aumentar cantidad"
                className="p-2.5 text-[var(--ink)] hover:text-[var(--forest)] disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => {
                addItem(product.id, safeQty, product.stock)
                openCart()
              }}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--forest)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--leaf)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>{isOutOfStock ? 'Sin stock por ahora' : 'Agregar al carrito'}</span>
            </button>
          </div>

          {/* Direct PayPal button (SDK or replicated NCP link with automatic stock reservation) */}
          {!isOutOfStock && (
            <PayPalCheckoutBlock
              items={[{ product, quantity: safeQty }]}
              onCompleted={() => setQty(1)}
            />
          )}
        </div>
      </div>
    </article>
  )
}

export function ShopPage() {
  const { data: products = [], isLoading, isError, error, refetch, isFetching } = useProducts()

  return (
    <div>
      {/* Shop Header */}
      <section className="border-b border-[var(--border-warm)] bg-[#fbf8f0]">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-12">
          <div className="space-y-4 md:col-span-6">
            <h1 className="text-3xl text-[var(--forest)] sm:text-5xl">Tienda ECOMIAU</h1>
            <blockquote className="border-l-4 border-[var(--leaf)] pl-4 text-base leading-relaxed text-[var(--ink)] italic">
              “¡Consiéntelo sin culpa! Nuestra arena eco es tan suave que hasta a su caja de cartón
              favorita le dará celos. ¡Pruébala!”
            </blockquote>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium ${
                  isSupabaseConfigured
                    ? 'bg-[var(--meadow)]/20 text-[var(--forest)]'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                <Database className="h-3.5 w-3.5" />
                {isSupabaseConfigured
                  ? 'Stock en vivo conectado a Supabase'
                  : 'Modo demo local (agrega tus claves de Supabase en .env)'}
              </span>
              <Link
                to="/inventario"
                className="font-semibold text-[var(--forest)] underline underline-offset-2 hover:text-[var(--leaf)]"
              >
                Ver pedidos y stock
              </Link>
            </div>
          </div>

          <div className="md:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[var(--border-warm)] bg-white">
              <img
                src={assetUrl('images/hero-shop.jpg')}
                alt="Gato comprando arena ecológica ECOMIAU en línea"
                className="w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Catalog */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        {isLoading ? (
          <div className="space-y-6">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-kraft)]/60"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-900">
            <p className="font-semibold">No se pudo cargar el catálogo.</p>
            <p className="mt-1 text-xs">{error instanceof Error ? error.message : 'Error de red'}</p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-red-800 px-4 py-2 text-xs font-semibold text-white"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
              Reintentar
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {products.map((product) => (
              <ProductPurchaseCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
