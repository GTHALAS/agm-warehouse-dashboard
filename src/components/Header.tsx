import { Anchor, Clock3, ShieldAlert } from 'lucide-react'
import type { DashboardMetadata, ThemeMode } from '../types'
import { ThemeToggle } from './ThemeToggle'

interface HeaderProps {
  metadata: DashboardMetadata
  theme: ThemeMode
  onToggleTheme: () => void
}

function crosscheckLabel(status: string): string {
  if (status === 'pending_login') return 'Pending K+N OGS login'
  return status.replaceAll('_', ' ')
}

export function Header({ metadata, theme, onToggleTheme }: HeaderProps) {
  const pending = metadata.kn_portal_crosscheck.status === 'pending_login'

  return (
    <header className="glass-card rise-in min-w-0 overflow-hidden rounded-2xl">
      <div className="gold-rule" />
      <div className="flex flex-col gap-4 p-4 md:flex-row md:items-start md:justify-between md:p-5">
        <div className="min-w-0 space-y-3">
          <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg-soft)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--gold)] md:text-xs">
            <Anchor size={14} className="shrink-0" />
            <span className="truncate">Maritime Control Center</span>
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight md:text-4xl">
              AGM Forwarding — Warehouse Orders
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)] md:text-base">
              Giannis Thalassinos — Anthony Giavridis Maritime Inc.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="inline-flex min-h-10 max-w-full items-center gap-2 rounded-full bg-[var(--bg-soft)] px-3 py-1.5 text-[var(--muted)]">
              <Clock3 size={14} className="shrink-0" />
              <span className="min-w-0">Last Updated: {metadata.last_updated}</span>
            </span>
            <a
              href={metadata.kn_portal_crosscheck.url}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex min-h-10 max-w-full items-center gap-2 rounded-full px-3 py-1.5 ${
                pending
                  ? 'bg-[color-mix(in_srgb,var(--warn)_16%,transparent)] text-[var(--warn)]'
                  : 'bg-[color-mix(in_srgb,var(--ok)_16%,transparent)] text-[var(--ok)]'
              }`}
              title={metadata.kn_portal_crosscheck.note}
            >
              <ShieldAlert size={14} className="shrink-0" />
              <span className="min-w-0">K+N OGS Cross-Check: {crosscheckLabel(metadata.kn_portal_crosscheck.status)}</span>
            </a>
          </div>
          <p className="max-w-3xl text-sm leading-5 text-[var(--muted)]">
            {metadata.kn_portal_crosscheck.note}
          </p>
        </div>
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </header>
  )
}
