/**
 * Brand & Logo Presets for Cyber Defense HQ
 *
 * Users can customize their Agent Name, HQ Title, Subtitle, and Logo live
 * inside Agent HQ (persisted to localStorage), or developers can change the
 * default values here.
 */

export const DEFAULT_BRAND = {
  agentName: 'Nova',
  hqTitle: 'Cyber Defense HQ',
  hqSubtitle: 'Junior Cyber Defense Lab',
  logoId: 'shield',
  customLogoUrl: '',
}

export const LOGO_PRESETS = [
  {
    id: 'shield',
    label: 'Cyber Shield',
    accentFrom: 'from-cyan-500/20',
    accentTo: 'to-blue-600/25',
    border: 'border-cyan-400/40',
    iconColor: 'text-cyan-300',
    svgColor: '#67e8f9',
    svgBg: '#0c1f38',
    svgPath:
      'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  },
  {
    id: 'radar',
    label: 'Defense Radar',
    accentFrom: 'from-emerald-500/20',
    accentTo: 'to-teal-600/25',
    border: 'border-emerald-400/40',
    iconColor: 'text-emerald-300',
    svgColor: '#6ee7b7',
    svgBg: '#082620',
    svgPath:
      'M12 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0 M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14',
  },
  {
    id: 'rocket',
    label: 'Star Rocket',
    accentFrom: 'from-pink-500/20',
    accentTo: 'to-purple-600/25',
    border: 'border-pink-400/40',
    iconColor: 'text-pink-300',
    svgColor: '#f9a8d4',
    svgBg: '#271030',
    svgPath:
      'M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z',
  },
  {
    id: 'bot',
    label: 'Cyber Bot',
    accentFrom: 'from-violet-500/20',
    accentTo: 'to-indigo-600/25',
    border: 'border-violet-400/40',
    iconColor: 'text-violet-300',
    svgColor: '#c4b5fd',
    svgBg: '#1c1238',
    svgPath:
      'M12 8V4H8 M4 8h16v12H4z M2 14h2 M20 14h2 M9 13v2 M15 13v2',
  },
  {
    id: 'terminal',
    label: 'Hacker Terminal',
    accentFrom: 'from-lime-500/20',
    accentTo: 'to-emerald-600/25',
    border: 'border-lime-400/40',
    iconColor: 'text-lime-300',
    svgColor: '#bef264',
    svgBg: '#0b2416',
    svgPath:
      'M4 17l6-6-6-6 M12 19h8',
  },
  {
    id: 'lock',
    label: 'Vault Lock',
    accentFrom: 'from-amber-500/20',
    accentTo: 'to-orange-600/25',
    border: 'border-amber-400/40',
    iconColor: 'text-amber-300',
    svgColor: '#fcd34d',
    svgBg: '#2b1e08',
    svgPath:
      'M5 11h14v10H5z M7 11V7a5 5 0 0 1 10 0v4',
  },
  {
    id: 'zap',
    label: 'Cyber Spark',
    accentFrom: 'from-sky-500/20',
    accentTo: 'to-cyan-600/25',
    border: 'border-sky-400/40',
    iconColor: 'text-sky-300',
    svgColor: '#7dd3fc',
    svgBg: '#092238',
    svgPath:
      'M13 2L3 14h9l-1 8 10-12h-9l1-8z',
  },
  {
    id: 'star',
    label: 'Guardian Star',
    accentFrom: 'from-fuchsia-500/20',
    accentTo: 'to-pink-600/25',
    border: 'border-fuchsia-400/40',
    iconColor: 'text-fuchsia-300',
    svgColor: '#f0abfc',
    svgBg: '#2b0f30',
    svgPath:
      'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
  },
]

export function getLogoPreset(logoId) {
  return LOGO_PRESETS.find((p) => p.id === logoId) || LOGO_PRESETS[0]
}

/**
 * Generates a crisp SVG data URL for the browser favicon matching the active logo preset.
 */
export function buildLogoFaviconDataUrl(logoId) {
  const preset = getLogoPreset(logoId)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${preset.svgBg}" stroke="${preset.svgColor}" stroke-width="3"/><g transform="translate(14,14) scale(1.5)" fill="none" stroke="${preset.svgColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${preset.svgPath}"/></g></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

/**
 * Converts an agent display name into a clean lowercase terminal username slug.
 */
export function toAgentSlug(name) {
  const cleaned = String(name || 'agent')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 14)
  return cleaned || 'agent'
}
