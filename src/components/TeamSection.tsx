import { TEAM_MEMBERS } from '@/data/siteContent'
import { assetUrl } from '@/lib/assets'

interface TeamSectionProps {
  showHeading?: boolean
}

export function TeamSection({ showHeading = true }: TeamSectionProps) {
  return (
    <section id="equipo" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      {showHeading && (
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="brush-yellow inline-block px-3.5 py-1 text-sm font-bold">
              Nuestro equipo
            </span>
            <h2 className="mt-3 text-3xl text-white sm:text-4xl">
              Las personas detrás de <span translate="no">ECOMIAU</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--ink-muted)]">
            Cuatro perfiles distintos unidos por una misma meta: cuidar a los gatos con innovación y
            conciencia ecológica.
          </p>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        {TEAM_MEMBERS.map((member) => (
          <article
            key={member.name}
            className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--border-dark)] bg-[var(--surface-dark)] transition-colors hover:border-[var(--yellow-sun)]/60"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-black">
              <img
                src={assetUrl(member.image)}
                alt={`${member.name} — ${member.role}`}
                width={800}
                height={600}
                loading="lazy"
                className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${member.imagePosition ?? 'object-top'}`}
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[var(--surface-dark)] via-[var(--surface-dark)]/40 to-transparent" />
              <span className="absolute bottom-3 left-4 rounded-full bg-[var(--yellow-sun)] px-3 py-1 text-xs font-bold text-[var(--ink-dark)] shadow-md">
                {member.role}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-6">
              <h3 className="font-display text-xl text-white sm:text-2xl">{member.name}</h3>
              <p className="mt-3 border-l-2 border-[var(--green-bright)] pl-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                “{member.bio}”
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
