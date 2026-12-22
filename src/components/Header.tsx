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
    <header className="glass-card rise-in overflow-hidden rounded-3xl">
      <div className="gold-rule" />
      <div className="flex flex-col gap-5 p-5 md:flex-row md:items-start md:justify-between md:p-7">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg-soft)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--gold)]">
            <Anchor size={14} />
            Maritime Control Center
          </div>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
              AGM Forwarding — Warehouse Orders
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)] md:text-base">
              Giannis Thalassinos — Anthony Giavridis Maritime Inc.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-sm">
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-soft)] px-3 py-1.5 text-[var(--muted)]">
              <Clock3 size={14} />
              Last Updated: {metadata.last_updated}
            </span>
            <a
              href={metadata.kn_portal_crosscheck.url}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 ${
                pending
                  ? 'bg-[color-mix(in_srgb,var(--warn)_16%,transparent)] text-[var(--warn)]'
                  : 'bg-[color-mix(in_srgb,var(--ok)_16%,transparent)] text-[var(--ok)]'
              }`}
              title={metadata.kn_portal_crosscheck.note}
            >
              <ShieldAlert size={14} />
              K+N OGS Cross-Check: {crosscheckLabel(metadata.kn_portal_crosscheck.status)}
            </a>
          </div>
          <p className="max-w-3xl text-sm text-[var(--muted)]">
            {metadata.kn_portal_crosscheck.note}
          </p>
        </div>
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </header>
  )
}
