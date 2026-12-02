import { TeamSection } from '@/components/TeamSection'
import { BRAND_VALUES, MISSION_TEXT, VISION_TEXT } from '@/data/siteContent'
import { assetUrl } from '@/lib/assets'

export function AboutPage() {
  return (
    <div>
      {/* BAND 1: Amarillito Suave — Hero ilustrado */}
      <section className="border-b-4 border-[var(--green-deep)] bg-[var(--yellow-soft)] text-[var(--ink-dark)]">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <span className="brush-green inline-block px-3.5 py-1 text-xs font-bold">
              Nuestra historia
            </span>
            <h1 className="text-4xl text-[var(--green-deep)] sm:text-5xl">¿Quiénes somos?</h1>
            <p className="text-base leading-relaxed text-[var(--ink-dark)]/85">
              Nacimos con una convicción sencilla: cuidar a nuestros gatos no tiene por qué generar
              toneladas de basura. Transformamos un hábito diario en una decisión consciente.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border-4 border-[var(--ink-dark)] bg-[#fcfaf4]">
              <img
                src={assetUrl('images/hero-about.jpg')}
                alt="Gato curioso explorando una bolsa ecológica ECOMIAU"
                width={1584}
                height={672}
                fetchPriority="high"
                className="w-full object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* BAND 2: Verde Bosque — Visión */}
      <section className="border-b border-[var(--border-dark)] bg-[var(--green-deep)] text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="overflow-hidden rounded-3xl border-4 border-[var(--yellow-sun)] bg-black">
              <img
                src={assetUrl('images/family-cat.jpg')}
                alt="Familia disfrutando junto a su gato en casa"
                width={1012}
                height={569}
                loading="lazy"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
          <div className="space-y-4 md:col-span-6">
            <span className="brush-yellow inline-block px-3.5 py-1 text-sm font-extrabold">
              Visión
            </span>
            <h2 className="text-3xl text-white sm:text-4xl">
              Líderes en cuidado felino sostenible
            </h2>
            <p className="max-w-prose text-base leading-relaxed text-[var(--ink-light)]/90">
              {VISION_TEXT}
            </p>
          </div>
        </div>
      </section>

      {/* BAND 3: Negro Estudio — Misión */}
      <section className="border-b border-[var(--border-dark)] bg-[var(--bg-black)] text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-12">
          <div className="order-2 space-y-4 md:order-1 md:col-span-6">
            <span className="brush-green inline-block px-3.5 py-1 text-sm font-bold">Misión</span>
            <h2 className="text-3xl text-[var(--yellow-sun)] sm:text-4xl">
              Calidad natural y bienestar felino
            </h2>
            <p className="max-w-prose text-base leading-relaxed text-[var(--ink-muted)]">
              {MISSION_TEXT}
            </p>
          </div>
          <div className="order-1 md:order-2 md:col-span-6">
            <div className="overflow-hidden rounded-3xl border-4 border-[var(--green-bright)] bg-black">
              <img
                src={assetUrl('images/cuddle-cat.png')}
                alt="Persona abrazando con cariño a su gato"
                width={612}
                height={322}
                loading="lazy"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* BAND 4: Amarillito — Nuestros Valores */}
      <section className="border-b-4 border-[var(--green-deep)] bg-[var(--yellow-sun)] text-[var(--ink-dark)]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <h2 className="text-center text-3xl text-[var(--ink-dark)] sm:text-4xl">
            Nuestros valores
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {BRAND_VALUES.map((val) => (
              <div
                key={val.title}
                className="flex flex-col items-center rounded-3xl border-4 border-[var(--ink-dark)] bg-[var(--bg-black)] px-6 py-8 text-center text-white"
              >
                <div className="flex h-44 w-44 items-center justify-center rounded-full bg-[var(--green-deep)] p-3">
                  <img
                    src={assetUrl(val.image)}
                    alt={val.title}
                    width={176}
                    height={176}
                    loading="lazy"
                    className="h-36 w-36 object-contain"
                  />
                </div>
                <h3 className="mt-5 font-display text-2xl text-[var(--yellow-sun)]">{val.title}</h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-[var(--ink-muted)]">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BAND 5: Negro Estudio — Nuestro Equipo */}
      <div className="bg-[var(--bg-black)]">
        <TeamSection />
      </div>
    </div>
  )
}
