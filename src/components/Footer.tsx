import { Link } from '@tanstack/react-router'
import { Leaf, Phone } from 'lucide-react'
import { CONTACT_PHONES } from '@/data/siteContent'
import { assetUrl } from '@/lib/assets'

export function Footer() {
  return (
    <footer className="border-t border-[var(--forest)]/15 bg-[var(--forest)] text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div className="space-y-3">
          <div className="inline-flex items-center rounded-xl bg-white px-3 py-1.5">
            <img
              src={assetUrl('images/logo.png')}
              alt="ECOMIAU"
              className="h-9 w-auto object-contain"
            />
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-white/80">
            Menos basura, más ternura. Sustituto ecológico 100% biodegradable para el cuidado
            responsable de tus gatos.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-[#ffd966]">Explora</h3>
          <ul className="space-y-2 text-sm text-white/85">
            <li>
              <Link to="/" className="hover:text-[#ffd966]">
                Inicio
              </Link>
            </li>
            <li>
              <Link to="/quienes-somos" className="hover:text-[#ffd966]">
                ¿Quiénes somos?
              </Link>
            </li>
            <li>
              <Link to="/quienes-somos/nuestro-equipo" className="hover:text-[#ffd966]">
                Nuestro equipo
              </Link>
            </li>
            <li>
              <Link to="/tienda" className="hover:text-[#ffd966]">
                Tienda en línea
              </Link>
            </li>
            <li>
              <Link to="/inventario" className="hover:text-[#ffd966]">
                Control de stock y pedidos
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-[#ffd966]">Contáctanos</h3>
          <div className="space-y-2 text-sm text-white/90">
            {CONTACT_PHONES.map((phone) => (
              <a
                key={phone}
                href={`tel:${phone.replace(/[^0-9]/g, '')}`}
                className="flex items-center gap-2 hover:text-[#ffd966]"
              >
                <Phone className="h-4 w-4 text-[#ffd966]" />
                <span>{phone}</span>
              </a>
            ))}
          </div>
          <p className="inline-flex items-center gap-1.5 pt-2 text-xs text-white/70">
            <Leaf className="h-3.5 w-3.5 text-[#6dd540]" />
            Proyecto ECOMIAU · Oaxaca, México
          </p>
        </div>
      </div>

      <div className="border-t border-white/15 py-4 text-center text-xs text-white/65">
        © {new Date().getFullYear()} ECOMIAU. Todos los derechos reservados.
      </div>
    </footer>
  )
}
