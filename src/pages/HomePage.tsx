import { Link } from '@tanstack/react-router'
import { Check, Leaf, ShieldCheck, Sparkles, Wind } from 'lucide-react'
import { TEAM_MEMBERS } from '@/data/siteContent'
import { useProducts } from '@/hooks/useInventory'
import { assetUrl } from '@/lib/assets'
import { formatMxn } from '@/lib/format'

const HIGHLIGHTS = [
  {
    icon: Leaf,
    title: '100% biodegradable',
    text: 'Materiales naturales que reducen CO₂ y se reintegran sin contaminar.',
  },
  {
    icon: Wind,
    title: 'Neutraliza olores',
    text: 'Control natural de aromas para mantener tu hogar fresco sin químicos agresivos.',
  },
  {
    icon: Sparkles,
    title: 'Aglutinante y absorbente',
    text: 'Retiene humedad al instante y forma terrones firmes fáciles de retirar.',
  },
  {
    icon: ShieldCheck,
    title: 'Suave para sus patitas',
    text: 'Libre de polvos molestos y pensada para la comodidad diaria de tu felino.',
  },
]

export function HomePage() {
  const { data: products = [] } = useProducts()
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0)

  return (
    <div>
      {/* BAND 1: Studio Black Visual Hero (Verde + Negro + Amarillito) */}
      <section className="relative overflow-hidden border-b border-[var(--border-dark)] bg-[var(--bg-black)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-24 h-96 w-96 rounded-full bg-[var(--green-leaf)]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-[var(--yellow-sun)]/12 blur-3xl"
        />

        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="hero-reveal space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--green-bright)]/50 bg-[var(--green-deep)] px-3.5 py-1.5 text-xs font-semibold text-[var(--yellow-sun)]">
              <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sustituto ecológico 100% biodegradable</span>
              {totalStock > 0 && (
                <span className="rounded-full bg-[var(--yellow-sun)] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[var(--ink-dark)]">
                  {totalStock} en stock
                </span>
              )}
            </div>

            <h1 className="text-4xl leading-[1.08] text-white sm:text-5xl lg:text-6xl">
              Menos basura, más ternura
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
              Arena natural hecha para consentir a tu gato y cuidar el planeta: absorbe al
              instante, neutraliza olores y no deja huella plástica.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/tienda"
                className="rounded-full bg-[var(--yellow-sun)] px-7 py-3.5 text-sm font-extrabold text-[var(--ink-dark)] transition-colors hover:bg-[var(--yellow-sun-hover)]"
              >
                Comprar ahora
              </Link>
              <Link
                to="/quienes-somos"
                className="rounded-full border-2 border-[var(--green-bright)] bg-[var(--green-deep)]/60 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--green-leaf)]"
              >
                Conócenos
              </Link>
            </div>
          </div>

          {/* Visual 2-product studio showcase */}
          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            {products.map((product, index) => (
              <Link
                key={product.id}
                to="/tienda"
                className={`group relative overflow-hidden rounded-3xl border border-[var(--border-dark)] bg-black transition-colors hover:border-[var(--yellow-sun)] ${
                  index === 1 ? 'sm:translate-y-5' : ''
                }`}
              >
                <img
                  src={assetUrl(product.image_path)}
                  alt={product.name}
                  width={460}
                  height={576}
                  fetchPriority="high"
                  className="aspect-[4/5] w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black via-black/75 to-transparent" />
                <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-display text-base text-white sm:text-lg">
                      {product.name}
                    </p>
                    <p className="text-xs font-semibold tabular-nums text-[var(--green-bright)]">
                      {product.stock > 0 ? `${product.stock} disponibles` : 'Agotado'}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[var(--yellow-sun)] px-2.5 py-1 text-xs font-extrabold tabular-nums text-[var(--ink-dark)]">
                    {formatMxn(product.price_mxn)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BAND 2: Amarillito Suave — Ilustración + Beneficios visuales */}
      <section className="border-b-4 border-[var(--green-deep)] bg-[var(--yellow-soft)] text-[var(--ink-dark)]">
        <div className="mx-auto max-w-6xl space-y-12 px-4 py-14 sm:px-6 sm:py-20">
          {/* Illustrated brand panorama */}
          <div className="overflow-hidden rounded-3xl border-4 border-[var(--ink-dark)] bg-[#faf8f2] shadow-lg">
            <img
              src={assetUrl('images/hero-home.jpg')}
              alt="Ilustración ECOMIAU con gato naranja, estambres y bolsa ecológica"
              width={1584}
              height={672}
              loading="lazy"
              className="w-full object-cover"
            />
          </div>

          {/* Cat photo + 4 Green Benefit Cards */}
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border-4 border-[var(--green-deep)] bg-[var(--ink-dark)]">
                <img
                  src={assetUrl('images/cat-armchair.jpg')}
                  alt="Gato naranja descansando sobre un sillón amarillo"
                  width={1280}
                  height={980}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>

            <div className="space-y-6 lg:col-span-7">
              <div>
                <span className="brush-green inline-block px-3.5 py-1 text-xs font-bold">
                  Por qué cambiar a ECOMIAU
                </span>
                <h2 className="mt-3 text-3xl text-[var(--green-deep)] sm:text-4xl">
                  Natural para tu gato, ligera para tu hogar
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {HIGHLIGHTS.map((item) => {
                  const Icon = item.icon
                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl border-2 border-[var(--green-deep)] bg-[var(--green-deep)] p-5 text-white"
                    >
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--yellow-sun)] text-[var(--ink-dark)]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="mt-3 text-base font-bold text-[var(--yellow-sun)]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--ink-light)]/90">
                        {item.text}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 3: Verde Bosque — Presentaciones con stock en vivo */}
      <section className="border-b border-[var(--border-dark)] bg-[var(--green-deep)] text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="brush-yellow inline-block px-3.5 py-1 text-xs font-extrabold">
                Stock en vivo con Supabase
              </span>
              <h2 className="mt-3 text-3xl text-white sm:text-4xl">Elige tu presentación</h2>
            </div>
            <Link
              to="/tienda"
              className="inline-flex items-center self-start rounded-full bg-[var(--yellow-sun)] px-5 py-2.5 text-sm font-extrabold text-[var(--ink-dark)] transition-colors hover:bg-[var(--yellow-sun-hover)] sm:self-auto"
            >
              Ir a la tienda completa
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {products.map((product) => (
              <article
                key={product.id}
                className="flex flex-col overflow-hidden rounded-3xl border-2 border-[var(--border-green)] bg-[var(--bg-black)] sm:flex-row"
              >
                <div className="bg-black sm:w-52 sm:shrink-0">
                  <img
                    src={assetUrl(product.image_path)}
                    alt={product.name}
                    width={460}
                    height={576}
                    loading="lazy"
                    className="h-64 w-full object-cover sm:h-full"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-2xl text-white">{product.name}</h3>
                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold tabular-nums ${
                          product.stock > 10
                            ? 'bg-[var(--green-leaf)] text-white'
                            : product.stock > 0
                              ? 'bg-[var(--yellow-sun)] text-[var(--ink-dark)]'
                              : 'bg-red-700 text-white'
                        }`}
                      >
                        {product.stock > 0 ? `${product.stock} en stock` : 'Agotado'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--yellow-soft)]/80">{product.subtitle}</p>
                    <ul className="mt-4 space-y-1.5">
                      {product.features.slice(0, 4).map((feat) => (
                        <li
                          key={feat}
                          className="flex items-center gap-2 text-xs text-[var(--ink-light)]"
                        >
                          <Check
                            className="h-3.5 w-3.5 text-[var(--yellow-sun)]"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[var(--border-dark)] pt-4">
                    <span className="text-2xl font-extrabold tabular-nums text-[var(--yellow-sun)]">
                      {formatMxn(product.price_mxn)}
                    </span>
                    <Link
                      to="/tienda"
                      className="rounded-full bg-[var(--yellow-sun)] px-5 py-2 text-xs font-extrabold text-[var(--ink-dark)] transition-colors hover:bg-[var(--yellow-sun-hover)]"
                    >
                      Comprar
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* BAND 4: Negro Estudio — Avance visual del equipo */}
      <section className="bg-[var(--bg-black)]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl text-white sm:text-4xl">Hecho con garra desde Oaxaca</h2>
              <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
                Conoce al equipo detrás de cada bolsa de <span translate="no">ECOMIAU</span>.
              </p>
            </div>
            <Link
              to="/quienes-somos/nuestro-equipo"
              className="text-sm font-bold text-[var(--yellow-sun)] underline decoration-[var(--green-bright)] decoration-2 underline-offset-4 transition-colors hover:text-white"
            >
              Conocer al equipo
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {TEAM_MEMBERS.map((member) => (
              <Link
                key={member.name}
                to="/quienes-somos/nuestro-equipo"
                className="group relative overflow-hidden rounded-2xl border border-[var(--border-dark)] bg-[var(--surface-dark)] transition-colors hover:border-[var(--yellow-sun)]"
              >
                <img
                  src={assetUrl(member.image)}
                  alt={member.name}
                  width={400}
                  height={400}
                  loading="lazy"
                  className={`aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] ${member.imagePosition ?? 'object-top'}`}
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black via-black/75 to-transparent" />
                <div className="absolute inset-x-3 bottom-3">
                  <p className="truncate text-sm font-bold text-white">{member.name}</p>
                  <p className="truncate text-[11px] font-semibold text-[var(--yellow-sun)]">
                    {member.role}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
