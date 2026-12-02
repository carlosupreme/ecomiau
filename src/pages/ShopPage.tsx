import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Check, Database, Minus, Plus, RefreshCw, ShoppingBag } from 'lucide-react'
import { PayPalCheckoutBlock } from '@/components/PayPalCheckoutBlock'
import { useCart } from '@/context/CartContext'
import { useProducts } from '@/hooks/useInventory'
import { assetUrl } from '@/lib/assets'
import { formatMxn } from '@/lib/format'
import { isSupabaseConfigured } from '@/lib/supabase'
import type { Product } from '@/types/shop'

function ProductPurchaseCard({ product }: { product: Product }) {
  const [qty, setQty] = useState(1)
  const { addItem, openCart } = useCart()

  const safeQty = Math.min(Math.max(qty, 1), Math.max(product.stock, 1))
  const isOutOfStock = product.stock <= 0
  const maxRef = product.weight_kg <= 3 ? 50 : 30
  const stockPercent = Math.min(100, Math.round((product.stock / maxRef) * 100))

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border-2 border-[var(--border-dark)] bg-[var(--surface-dark)] lg:grid lg:grid-cols-12">
      {/* Studio product image */}
      <div className="relative flex items-center justify-center bg-black lg:col-span-5">
        <img
          src={assetUrl(product.image_path)}
          alt={product.name}
          width={921}
          height={1152}
          className="h-88 w-full object-cover lg:h-full"
        />
        <span
          className={`absolute top-4 left-4 rounded-full px-3.5 py-1.5 text-xs font-extrabold tabular-nums shadow-md ${
            product.stock > 10
              ? 'bg-[var(--green-leaf)] text-white'
              : product.stock > 0
                ? 'bg-[var(--yellow-sun)] text-[var(--ink-dark)]'
                : 'bg-red-700 text-white'
          }`}
        >
          {product.stock > 0 ? `${product.stock} disponibles` : 'Agotado'}
        </span>
      </div>

      {/* Product info & checkout */}
      <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-3xl text-white sm:text-4xl">{product.name}</h2>
            <span className="rounded-2xl bg-[var(--yellow-sun)] px-4 py-1.5 text-2xl font-extrabold tabular-nums text-[var(--ink-dark)]">
              {formatMxn(product.price_mxn)}
            </span>
          </div>

          <p className="mt-2 text-sm font-semibold text-[var(--green-bright)]">
            {product.subtitle}
          </p>

          {/* Visual Stock Gauge */}
          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--ink-muted)]">Disponibilidad en tiempo real</span>
              <span className="font-bold tabular-nums text-[var(--yellow-sun)]">
                {product.stock} {product.stock === 1 ? 'bolsa' : 'bolsas'}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-black)]">
              <div
                className={`h-full rounded-full transition-[width] duration-300 ${
                  product.stock > 10
                    ? 'bg-[var(--green-bright)]'
                    : product.stock > 0
                      ? 'bg-[var(--yellow-sun)]'
                      : 'bg-red-600'
                }`}
                style={{ width: `${stockPercent}%` }}
              />
            </div>
          </div>

          <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {product.features.map((feat) => (
              <li key={feat} className="flex items-center gap-2 text-sm text-[var(--ink-light)]">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--green-deep)] text-[var(--yellow-sun)]">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-7 space-y-4 border-t border-[var(--border-dark)] pt-5">
          {/* Quantity + Add to cart */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-[var(--border-green)] bg-[var(--bg-black)]">
              <button
                type="button"
                disabled={isOutOfStock || safeQty <= 1}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label={`Disminuir cantidad de ${product.name}`}
                className="p-3 text-white transition-colors hover:text-[var(--yellow-sun)] disabled:opacity-35"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="min-w-10 text-center text-sm font-extrabold tabular-nums text-[var(--yellow-sun)]">
                {safeQty}
              </span>
              <button
                type="button"
                disabled={isOutOfStock || safeQty >= product.stock}
                onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                aria-label={`Aumentar cantidad de ${product.name}`}
                className="p-3 text-white transition-colors hover:text-[var(--yellow-sun)] disabled:opacity-35"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => {
                addItem(product.id, safeQty, product.stock)
                openCart()
              }}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--green-leaf)] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[var(--green-bright)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ShoppingBag className="h-4 w-4 text-[var(--yellow-sun)]" aria-hidden="true" />
              <span>{isOutOfStock ? 'Sin stock por ahora' : 'Agregar al carrito'}</span>
            </button>
          </div>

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
    <div className="bg-[var(--bg-black)]">
      {/* Shop Header — Verde Bosque + Amarillito */}
      <section className="border-b-4 border-[var(--yellow-sun)] bg-[var(--green-deep)] text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 md:grid-cols-12">
          <div className="space-y-4 md:col-span-6">
            <span className="brush-yellow inline-block px-3.5 py-1 text-xs font-extrabold">
              Tienda oficial
            </span>
            <h1 className="text-4xl text-white sm:text-5xl">
              Tienda <span translate="no">ECOMIAU</span>
            </h1>
            <blockquote className="border-l-4 border-[var(--yellow-sun)] pl-4 text-base leading-relaxed text-[var(--yellow-soft)] italic">
              “¡Consiéntelo sin culpa! Nuestra arena eco es tan suave que hasta a su caja de cartón
              favorita le dará celos. ¡Pruébala!”
            </blockquote>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-bold ${
                  isSupabaseConfigured
                    ? 'bg-[var(--bg-black)] text-[var(--yellow-sun)]'
                    : 'bg-[var(--yellow-sun)] text-[var(--ink-dark)]'
                }`}
              >
                <Database className="h-3.5 w-3.5" aria-hidden="true" />
                {isSupabaseConfigured
                  ? 'Stock en vivo conectado a Supabase'
                  : 'Modo demo local (agrega tus claves en .env)'}
              </span>
              <Link
                to="/inventario"
                className="font-bold text-[var(--yellow-sun)] underline underline-offset-4 hover:text-white"
              >
                Ver stock en vivo
              </Link>
            </div>
          </div>

          <div className="md:col-span-6">
            <div className="overflow-hidden rounded-3xl border-4 border-[var(--ink-dark)] bg-[#faf8f2]">
              <img
                src={assetUrl('images/hero-shop.jpg')}
                alt="Gato comprando arena ecológica ECOMIAU en línea"
                width={1376}
                height={768}
                fetchPriority="high"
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
                className="h-96 animate-pulse rounded-3xl border border-[var(--border-dark)] bg-[var(--surface-dark)]"
              />
            ))}
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-500/40 bg-red-950/60 p-6 text-sm text-red-100"
          >
            <p className="font-semibold">No se pudo cargar el catálogo.</p>
            <p className="mt-1 text-xs text-red-200">
              {error instanceof Error ? error.message : 'Error de red'}
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--yellow-sun)] px-5 py-2 text-xs font-extrabold text-[var(--ink-dark)]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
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
