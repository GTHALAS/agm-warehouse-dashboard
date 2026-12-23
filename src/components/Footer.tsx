import type { SourceRef } from '../types'

interface FooterProps {
  sources: SourceRef[]
  onExport: () => void
}

export function Footer({ sources, onExport }: FooterProps) {
  return (
    <footer className="glass-card rise-in min-w-0 rounded-2xl p-4 md:p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--gold)]">
            Sources
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[var(--muted)]">
            {sources.map((source) => (
              <li key={`${source.name}-${source.mail_id}`} className="break-words">
                {source.name} · {source.mail_id} · {source.date}
              </li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          onClick={onExport}
          className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[var(--gold)] px-4 py-2.5 text-sm font-semibold text-[var(--gold)] transition hover:-translate-y-0.5 hover:bg-[color-mix(in_srgb,var(--gold)_12%,transparent)]"
        >
          Export Filtered CSV
        </button>
      </div>
    </footer>
  )
}
