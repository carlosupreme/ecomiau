import { TeamSection } from '@/components/TeamSection'
import { BRAND_VALUES, MISSION_TEXT, VISION_TEXT } from '@/data/siteContent'
import { assetUrl } from '@/lib/assets'

export function AboutPage() {
  return (
    <div>
      {/* Illustrated Banner */}
      <section className="border-b border-[var(--border-warm)] bg-[#fdfbf6]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
          <div className="overflow-hidden rounded-2xl border border-[var(--border-warm)] bg-[#fcfaf4]">
            <img
              src={assetUrl('images/hero-about.jpg')}
              alt="Gato curioso explorando una bolsa ecológica ECOMIAU"
              className="max-h-[420px] w-full object-contain"
            />
          </div>
          <div className="mt-6 max-w-2xl">
            <h1 className="text-3xl text-[var(--forest)] sm:text-4xl">¿Quiénes somos?</h1>
            <p className="mt-2 text-base leading-relaxed text-[var(--ink-muted)]">
              Nacimos con una convicción sencilla: cuidar a nuestros gatos no tiene por qué generar
              toneladas de basura. Transformamos un hábito diario en una decisión consciente.
            </p>
          </div>
        </div>
      </section>

      {/* Visión y Misión */}
      <section className="mx-auto max-w-6xl space-y-16 px-4 py-16 sm:px-6 sm:py-20">
        {/* Visión */}
        <div className="grid items-center gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[var(--border-warm)] bg-white">
              <img
                src={assetUrl('images/family-cat.jpg')}
                alt="Familia disfrutando junto a su gato en casa"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
          <div className="space-y-3 md:col-span-6">
            <span className="brush-banner inline-block px-3.5 py-1 text-sm font-semibold">
              Visión
            </span>
            <h2 className="text-2xl text-[var(--forest)] sm:text-3xl">
              Líderes en cuidado felino sostenible
            </h2>
            <p className="max-w-prose text-base leading-relaxed text-[var(--ink-muted)]">
              {VISION_TEXT}
            </p>
          </div>
        </div>

        {/* Misión */}
        <div className="grid items-center gap-8 md:grid-cols-12">
          <div className="order-2 space-y-3 md:order-1 md:col-span-6">
            <span className="brush-banner inline-block px-3.5 py-1 text-sm font-semibold">
              Misión
            </span>
            <h2 className="text-2xl text-[var(--forest)] sm:text-3xl">
              Calidad natural y bienestar felino
            </h2>
            <p className="max-w-prose text-base leading-relaxed text-[var(--ink-muted)]">
              {MISSION_TEXT}
            </p>
          </div>
          <div className="order-1 md:order-2 md:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[var(--border-warm)] bg-white">
              <img
                src={assetUrl('images/cuddle-cat.png')}
                alt="Persona abrazando con cariño a su gato"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Nuestros Valores */}
      <section className="border-t border-[var(--border-warm)] bg-[var(--surface-kraft)]/65">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <h2 className="text-center text-2xl text-[var(--forest)] sm:text-3xl">
            Nuestros valores
          </h2>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {BRAND_VALUES.map((val) => (
              <div
                key={val.title}
                className="flex flex-col items-center rounded-2xl border border-[var(--border-warm)] bg-white px-6 py-8 text-center"
              >
                <img
                  src={assetUrl(val.image)}
                  alt={val.title}
                  className="h-44 w-44 object-contain"
                />
                <h3 className="mt-4 font-display text-xl text-[var(--forest)]">{val.title}</h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-[var(--ink-muted)]">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sección Nuestro Equipo */}
      <div className="border-t border-[var(--border-warm)] bg-[var(--bg-paper)]">
        <TeamSection />
      </div>
    </div>
  )
}
