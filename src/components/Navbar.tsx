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
  { to: '/inventario', label: 'Stock en vivo' },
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
    <header className="sticky top-0 z-40 border-b border-[var(--border-dark)] bg-[var(--bg-black)]/95 backdrop-blur-md">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[var(--yellow-sun)] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[var(--ink-dark)]"
      >
        Ir al contenido principal
      </a>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex items-center rounded-xl bg-[var(--yellow-soft)] px-2.5 py-1 transition-transform hover:scale-[1.02]"
          aria-label="ECOMIAU Inicio"
        >
          <img
            src={assetUrl('images/logo.png')}
            alt="ECOMIAU"
            width={112}
            height={38}
            className="h-9 w-auto object-contain sm:h-10"
          />
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Navegación principal" className="hidden items-center gap-1.5 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.to)
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[var(--yellow-sun)] text-[var(--ink-dark)]'
                    : 'text-[var(--ink-light)] hover:bg-[var(--green-deep)] hover:text-[var(--yellow-sun)]'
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
            className="relative inline-flex items-center gap-2 rounded-full border border-[var(--green-bright)] bg-[var(--green-deep)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-[var(--yellow-sun)] hover:bg-[var(--green-leaf)]"
          >
            <ShoppingBag className="h-4 w-4 text-[var(--yellow-sun)]" aria-hidden="true" />
            <span className="hidden sm:inline">Carrito</span>
            {totalCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--yellow-sun)] px-1.5 text-xs font-extrabold tabular-nums text-[var(--ink-dark)]">
                {totalCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center rounded-full border border-[var(--border-dark)] bg-[var(--surface-dark)] p-2 text-[var(--yellow-sun)] transition-colors hover:border-[var(--yellow-sun)] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <nav
          aria-label="Menú móvil"
          className="border-t border-[var(--border-dark)] bg-[var(--surface-dark)] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.to)
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--yellow-sun)] text-[var(--ink-dark)]'
                      : 'text-[var(--ink-light)] hover:bg-[var(--green-deep)]'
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
