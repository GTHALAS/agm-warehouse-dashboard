import { ATTENTION_FLAGS } from '../types'

export function statusTone(status: string): string {
  if (status === 'En Route') return 'text-[var(--gold)]'
  if (status === 'Inbound to Warehouse') return 'text-[var(--accent)]'
  if (status === 'Ready EXW') return 'text-[#c084fc]'
  if (status === 'Closed / Cleanup K+N') return 'text-[var(--muted)]'
  return 'text-[var(--ok)]'
}

export function flagTone(flag: string): string {
  if (flag === 'Mismatch') return 'bg-[color-mix(in_srgb,var(--danger)_16%,transparent)] text-[var(--danger)]'
  if (flag === 'Urgent Cut-off 23/12' || flag === 'Action Needed') {
    return 'bg-[color-mix(in_srgb,var(--warn)_18%,transparent)] text-[var(--warn)]'
  }
  if (flag === 'Verify' || flag === 'Waiting' || flag === 'Pending Receipt') {
    return 'bg-[color-mix(in_srgb,var(--info)_16%,transparent)] text-[var(--info)]'
  }
  if (flag === 'Matched K+N + CSS') {
    return 'bg-[color-mix(in_srgb,var(--ok)_16%,transparent)] text-[var(--ok)]'
  }
  return 'bg-[var(--bg-soft)] text-[var(--muted)]'
}

export function isLiveStatus(status: string, flag: string): boolean {
  return status === 'En Route' || flag === 'Urgent Cut-off 23/12'
}

export function isAttentionFlag(flag: string): boolean {
  return (ATTENTION_FLAGS as readonly string[]).includes(flag)
}
