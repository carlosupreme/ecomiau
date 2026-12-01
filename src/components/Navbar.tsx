import { useState } from 'react'
import { Link, useRouterState } from '@tanstack/react-router'
import { Menu, ShoppingBag, X } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { assetUrl } from '@/lib/assets'

const NAV_ITEMS = [
  { to: '/', label: 'Inicio' },
  { to: '/quienes-somos', label: '¿Quiénes somos?' },
  { to: '/quienes-somos/nuestro-equipo', label: 'Nuestro equipo' },
  { to: '/tienda', label: 'Tienda' },
  { to: '/inventario', label: 'Stock y pedidos' },
] as const

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { totalCount, openCart } = useCart()
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  const isActive = (to: string) => {
    if (to === '/') return pathname === '/' || pathname === '/inicio'
    if (to === '/quienes-somos') return pathname === '/quienes-somos'
    return pathname.startsWith(to)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-warm)] bg-[var(--bg-paper)]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 focus-visible:rounded-lg"
          aria-label="ECOMIAU Inicio"
        >
          <img
            src={assetUrl('images/logo.png')}
            alt="ECOMIAU"
            className="h-11 w-auto object-contain sm:h-12"
          />
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Navegación principal" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.to)
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[var(--forest)] text-white'
                    : 'text-[var(--ink)] hover:bg-[var(--surface-kraft)]'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openCart}
            aria-label={`Abrir carrito (${totalCount} productos)`}
            className="relative inline-flex items-center gap-2 rounded-full border border-[var(--forest)]/25 bg-white px-3.5 py-2 text-sm font-semibold text-[var(--forest)] transition hover:border-[var(--forest)] hover:bg-[var(--surface-kraft)]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Carrito</span>
            {totalCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--leaf)] px-1.5 text-xs font-bold text-white">
                {totalCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            className="inline-flex items-center justify-center rounded-full border border-[var(--border-warm)] bg-white p-2 text-[var(--ink)] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <nav
          aria-label="Menú móvil"
          className="border-t border-[var(--border-warm)] bg-[var(--bg-paper)] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.to)
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    active
                      ? 'bg-[var(--forest)] text-white'
                      : 'text-[var(--ink)] hover:bg-[var(--surface-kraft)]'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </div>
        </nav>
      )}
    </header>
  )
}
