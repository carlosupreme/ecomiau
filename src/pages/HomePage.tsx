import { Link } from '@tanstack/react-router'
import { Check, Leaf, ShieldCheck, Sparkles, Wind } from 'lucide-react'
import { useProducts } from '@/hooks/useInventory'
import { assetUrl } from '@/lib/assets'

const HIGHLIGHTS = [
  {
    icon: Leaf,
    title: '100% biodegradable',
    text: 'Elaborado con materiales naturales que reducen la huella de CO₂ y se reintegran sin contaminar.',
  },
  {
    icon: Wind,
    title: 'Neutraliza olores',
    text: 'Control natural de aromas para mantener tu hogar fresco sin fragancias artificiales agresivas.',
  },
  {
    icon: Sparkles,
    title: 'Aglutinante y absorbente',
    text: 'Retiene humedad al instante y forma terrones firmes que facilitan la limpieza diaria.',
  },
  {
    icon: ShieldCheck,
    title: 'Suave para sus patitas',
    text: 'Libre de polvos molestos y diseñado pensando en la comodidad y bienestar de tu felino.',
  },
]

export function HomePage() {
  const { data: products = [] } = useProducts()

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-[var(--border-warm)] bg-[var(--bg-paper)]">
        <div className="mx-auto max-w-6xl px-4 pt-6 pb-14 sm:px-6 sm:pt-10 sm:pb-20">
          <div className="overflow-hidden rounded-2xl border border-[var(--border-warm)] bg-[#f7f4ec]">
            <img
              src={assetUrl('images/hero-home.jpg')}
              alt="Ilustración ECOMIAU con gato naranja y productos ecológicos para gatos"
              className="w-full object-cover"
            />
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-6 md:mt-10 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h1 className="text-3xl leading-tight text-[var(--forest)] sm:text-5xl">
                Menos basura, más ternura
              </h1>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-[var(--ink-muted)] sm:text-lg">
                Sustituto ecológico 100% biodegradable para desechos de gatos. Cuida el bienestar
                de tu compañero felino mientras reduces residuos en casa.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/tienda"
                className="rounded-full bg-[var(--forest)] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[var(--leaf)]"
              >
                Comprar ahora
              </Link>
              <Link
                to="/quienes-somos"
                className="rounded-full border border-[var(--forest)]/30 bg-white px-6 py-3.5 text-sm font-semibold text-[var(--forest)] transition hover:border-[var(--forest)] hover:bg-[var(--surface-kraft)]"
              >
                Conócenos
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Split: Cat Photo + Benefits */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[var(--border-warm)] bg-white">
              <img
                src={assetUrl('images/cat-armchair.jpg')}
                alt="Gato naranja descansando cómodamente"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <div>
              <h2 className="text-2xl text-[var(--forest)] sm:text-3xl">
                Una arena natural pensada para tu gato y el planeta
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
                Cambiamos la arena convencional de arcilla por una alternativa sostenible, ligera y
                eficiente que responde a las necesidades reales de tu hogar.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.title}
                    className="rounded-xl border border-[var(--border-warm)] bg-white p-4"
                  >
                    <Icon className="h-5 w-5 text-[var(--leaf)]" />
                    <h3 className="mt-2.5 text-sm font-bold text-[var(--ink)]">{item.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                      {item.text}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Live Products Preview */}
      <section className="border-t border-[var(--border-warm)] bg-[var(--surface-kraft)]/60">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl text-[var(--forest)] sm:text-3xl">
                Nuestras presentaciones
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                Disponibilidad actualizada en tiempo real desde nuestra base de datos.
              </p>
            </div>
            <Link
              to="/tienda"
              className="text-sm font-semibold text-[var(--forest)] underline decoration-[var(--meadow)] decoration-2 underline-offset-4 hover:text-[var(--leaf)]"
            >
              Ver tienda completa
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {products.map((product) => (
              <article
                key={product.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border-warm)] bg-white sm:flex-row"
              >
                <div className="bg-[var(--studio-black)] sm:w-52 sm:shrink-0">
                  <img
                    src={assetUrl(product.image_path)}
                    alt={product.name}
                    className="h-60 w-full object-cover sm:h-full"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-xl text-[var(--forest)]">{product.name}</h3>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          product.stock > 10
                            ? 'bg-[var(--meadow)]/15 text-[var(--forest)]'
                            : product.stock > 0
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {product.stock > 0 ? `${product.stock} en stock` : 'Agotado'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">{product.subtitle}</p>
                    <ul className="mt-3 space-y-1">
                      {product.features.slice(0, 3).map((feat) => (
                        <li
                          key={feat}
                          className="flex items-center gap-1.5 text-xs text-[var(--ink)]"
                        >
                          <Check className="h-3.5 w-3.5 text-[var(--leaf)]" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[var(--border-warm)] pt-4">
                    <span className="text-xl font-bold text-[var(--forest)]">
                      ${product.price_mxn.toFixed(2)}{' '}
                      <span className="text-xs font-normal text-[var(--ink-muted)]">MXN</span>
                    </span>
                    <Link
                      to="/tienda"
                      className="rounded-full bg-[var(--forest)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--leaf)]"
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
    </div>
  )
}
