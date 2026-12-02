import { Link } from '@tanstack/react-router'
import { Leaf, Phone } from 'lucide-react'
import { CONTACT_PHONES } from '@/data/siteContent'
import { assetUrl } from '@/lib/assets'

export function Footer() {
  return (
    <footer className="border-t-4 border-[var(--yellow-sun)] bg-[var(--green-deep)] text-[var(--ink-light)]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div className="space-y-4">
          <div className="inline-flex items-center rounded-xl bg-[var(--yellow-soft)] px-3 py-1.5">
            <img
              src={assetUrl('images/logo.png')}
              alt="ECOMIAU"
              width={108}
              height={36}
              loading="lazy"
              className="h-9 w-auto object-contain"
            />
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-[var(--ink-light)]/85">
            Menos basura, más ternura. Sustituto ecológico 100% biodegradable para el cuidado
            responsable de tus gatos.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-bold text-[var(--yellow-sun)]">Explora</h3>
          <ul className="space-y-2.5 text-sm text-[var(--ink-light)]/90">
            <li>
              <Link to="/" className="transition-colors hover:text-[var(--yellow-sun)]">
                Inicio
              </Link>
            </li>
            <li>
              <Link to="/quienes-somos" className="transition-colors hover:text-[var(--yellow-sun)]">
                ¿Quiénes somos?
              </Link>
            </li>
            <li>
              <Link
                to="/quienes-somos/nuestro-equipo"
                className="transition-colors hover:text-[var(--yellow-sun)]"
              >
                Nuestro equipo
              </Link>
            </li>
            <li>
              <Link to="/tienda" className="transition-colors hover:text-[var(--yellow-sun)]">
                Tienda en línea
              </Link>
            </li>
            <li>
              <Link to="/inventario" className="transition-colors hover:text-[var(--yellow-sun)]">
                Stock en vivo
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-bold text-[var(--yellow-sun)]">Contáctanos</h3>
          <div className="space-y-2.5 text-sm text-white">
            {CONTACT_PHONES.map((phone) => (
              <a
                key={phone}
                href={`tel:${phone.replace(/[^0-9]/g, '')}`}
                className="flex items-center gap-2 transition-colors hover:text-[var(--yellow-sun)]"
              >
                <Phone className="h-4 w-4 text-[var(--yellow-sun)]" aria-hidden="true" />
                <span className="tabular-nums">{phone}</span>
              </a>
            ))}
          </div>
          <p className="inline-flex items-center gap-1.5 pt-2 text-xs text-[var(--yellow-soft)]/85">
            <Leaf className="h-3.5 w-3.5 text-[var(--yellow-sun)]" aria-hidden="true" />
            <span translate="no">ECOMIAU</span> · Oaxaca, México
          </p>
        </div>
      </div>

      <div className="border-t border-white/15 bg-[var(--bg-black)]/50 py-4 text-center text-xs text-[var(--ink-muted)]">
        © {new Date().getFullYear()} <span translate="no">ECOMIAU</span>. Todos los derechos
        reservados.
      </div>
    </footer>
  )
}
