import { TEAM_MEMBERS } from '@/data/siteContent'
import { assetUrl } from '@/lib/assets'

interface TeamSectionProps {
  showHeading?: boolean
}

export function TeamSection({ showHeading = true }: TeamSectionProps) {
  return (
    <section
      id="equipo"
      className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20"
    >
      {showHeading && (
        <div className="mb-10 max-w-2xl">
          <span className="brush-banner inline-block px-3.5 py-1 text-sm font-semibold">
            Nuestro equipo
          </span>
          <h2 className="mt-3 text-2xl text-[var(--forest)] sm:text-3xl">
            Las personas detrás de ECOMIAU
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
            Cuatro perfiles distintos unidos por una misma meta: cuidar a los gatos con innovación y
            conciencia ecológica.
          </p>
        </div>
      )}

      <div className="grid gap-8 sm:grid-cols-2">
        {TEAM_MEMBERS.map((member) => (
          <article
            key={member.name}
            className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border-warm)] bg-white"
          >
            <div className="aspect-[4/3] overflow-hidden bg-[var(--studio-black)]">
              <img
                src={assetUrl(member.image)}
                alt={`${member.name} — ${member.role}`}
                className={`h-full w-full object-cover ${member.imagePosition ?? 'object-top'}`}
              />
            </div>

            <div className="flex flex-1 flex-col p-6">
              <span className="text-xs font-semibold text-[var(--leaf)]">
                {member.role}
              </span>
              <h3 className="mt-1 font-display text-xl text-[var(--forest)] sm:text-2xl">
                {member.name}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                “{member.bio}”
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
