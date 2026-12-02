import { Link } from '@tanstack/react-router'
import { TeamSection } from '@/components/TeamSection'
import { assetUrl } from '@/lib/assets'

export function TeamPage() {
  return (
    <div className="bg-[var(--bg-black)]">
      {/* Dark Studio Hero */}
      <section className="border-b-4 border-[var(--yellow-sun)] bg-[var(--bg-black)] text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 md:grid-cols-12 md:py-16">
          <div className="space-y-4 md:col-span-5">
            <span className="brush-yellow inline-block px-3.5 py-1 text-xs font-extrabold">
              Oaxaca · México
            </span>
            <h1 className="text-4xl leading-tight text-white sm:text-5xl">Nuestro equipo</h1>
            <p className="text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              Las personas (y supervisores felinos) detrás de <span translate="no">ECOMIAU</span>,
              combinando innovación, sostenibilidad y mucho carisma.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/tienda"
                className="inline-block rounded-full bg-[var(--yellow-sun)] px-6 py-3 text-sm font-extrabold text-[var(--ink-dark)] transition-colors hover:bg-[var(--yellow-sun-hover)]"
              >
                Conoce la tienda
              </Link>
              <Link
                to="/quienes-somos"
                className="inline-block rounded-full border border-[var(--green-bright)] bg-[var(--green-deep)] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--green-leaf)]"
              >
                Misión y valores
              </Link>
            </div>
          </div>

          <div className="md:col-span-7">
            <div className="overflow-hidden rounded-3xl border-2 border-[var(--border-dark)] bg-black">
              <img
                src={assetUrl('images/hero-team.jpg')}
                alt="Gato persa blanco y gatito jugando con una gorra ECOMIAU"
                width={1287}
                height={816}
                fetchPriority="high"
                className="w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Team Members */}
      <TeamSection showHeading={false} />
    </div>
  )
}
