import { Link } from '@tanstack/react-router'
import { TeamSection } from '@/components/TeamSection'
import { assetUrl } from '@/lib/assets'

export function TeamPage() {
  return (
    <div>
      {/* Dark Studio Hero */}
      <section className="bg-[var(--studio-black)] text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 md:grid-cols-12 md:py-16">
          <div className="space-y-4 md:col-span-5">
            <h1 className="text-3xl leading-tight text-white sm:text-5xl">Nuestro equipo</h1>
            <p className="text-sm leading-relaxed text-white/75 sm:text-base">
              Las personas (y supervisores felinos) detrás de ECOMIAU, combinando innovación,
              sostenibilidad y mucho carisma desde Oaxaca.
            </p>
            <div className="pt-2">
              <Link
                to="/tienda"
                className="inline-block rounded-full bg-[#6aa84f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--leaf)]"
              >
                Conoce la tienda
              </Link>
            </div>
          </div>

          <div className="md:col-span-7">
            <img
              src={assetUrl('images/hero-team.jpg')}
              alt="Gato persa blanco y gatito jugando con una gorra ECOMIAU"
              className="w-full rounded-2xl object-cover"
            />
          </div>
        </div>
      </section>

      {/* Team Members */}
      <TeamSection showHeading={false} />
    </div>
  )
}
