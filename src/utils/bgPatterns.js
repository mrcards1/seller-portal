export const BG_PATTERNS = [
  { id: 'none', name: 'Solid Clean' },
  { id: 'dots', name: 'Micro Dots' },
  { id: 'grid', name: 'Tech Grid' },
  { id: 'diagonal', name: 'Diagonal Lines' },
  { id: 'carbon', name: 'Carbon Weave' },
  { id: 'glow', name: 'Spotlight Glow' },
  { id: 'waves', name: 'Topo Rings' },
]

export const THEME_PRESETS = [
  {
    id: 'obsidian',
    name: 'Obsidian Pro',
    bg_color: '#09090b',
    bg_pattern: 'dots',
    theme_color: '#2563eb',
    card_mode: 'dark',
  },
  {
    id: 'royal-gold',
    name: 'Royal Gold',
    bg_color: '#0c0a09',
    bg_pattern: 'diagonal',
    theme_color: '#d97706',
    card_mode: 'dark',
  },
  {
    id: 'clean-daylight',
    name: 'Daylight White',
    bg_color: '#f4f4f5',
    bg_pattern: 'grid',
    theme_color: '#18181b',
    card_mode: 'light',
  },
  {
    id: 'emerald-executive',
    name: 'Emerald Studio',
    bg_color: '#022c22',
    bg_pattern: 'glow',
    theme_color: '#10b981',
    card_mode: 'dark',
  },
  {
    id: 'midnight-indigo',
    name: 'Midnight Glow',
    bg_color: '#0f172a',
    bg_pattern: 'glow',
    theme_color: '#6366f1',
    card_mode: 'dark',
  },
  {
    id: 'warm-sand',
    name: 'Warm Cream',
    bg_color: '#fef3c7',
    bg_pattern: 'dots',
    theme_color: '#b45309',
    card_mode: 'light',
  },
  {
    id: 'crimson-bold',
    name: 'Crimson Matte',
    bg_color: '#18181b',
    bg_pattern: 'carbon',
    theme_color: '#e11d48',
    card_mode: 'dark',
  },
  {
    id: 'ocean-breeze',
    name: 'Ocean Sky',
    bg_color: '#e0f2fe',
    bg_pattern: 'waves',
    theme_color: '#0284c7',
    card_mode: 'light',
  },
]

// Normalizes 3-digit (#fff) or 6-digit (#ffffff) hex codes safely so colors never glitch
export function normalizeHex(hex, fallback = '#09090b') {
  if (!hex || typeof hex !== 'string') return fallback
  let clean = hex.trim().replace('#', '')
  if (clean.length === 3) {
    clean = clean.split('').map((c) => c + c).join('')
  }
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return fallback
  return `#${clean.toLowerCase()}`
}

export function isLightHex(hex = '#09090b') {
  const valid = normalizeHex(hex, '#09090b').replace('#', '')
  const r = parseInt(valid.substring(0, 2), 16)
  const g = parseInt(valid.substring(2, 4), 16)
  const b = parseInt(valid.substring(4, 6), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.6
}

// Ensures white or black text on brand accent buttons always has crisp readability
export function getContrastText(bgHex = '#2563eb') {
  return isLightHex(bgHex) ? '#09090b' : '#ffffff'
}

export function getBackgroundStyle(rawBg = '#09090b', pattern = 'none', rawAccent = '#2563eb') {
  const bgColor = normalizeHex(rawBg, '#09090b')
  const accentColor = normalizeHex(rawAccent, '#2563eb')
  const light = isLightHex(bgColor)
  const lineCol = light ? 'rgba(0, 0, 0, 0.06)' : 'rgba(255, 255, 255, 0.07)'
  const lineColStrong = light ? 'rgba(0, 0, 0, 0.11)' : 'rgba(255, 255, 255, 0.12)'

  switch (pattern) {
    case 'dots':
      return {
        backgroundColor: bgColor,
        backgroundImage: `radial-gradient(${lineColStrong} 1.3px, transparent 1.3px)`,
        backgroundSize: '18px 18px',
      }
    case 'grid':
      return {
        backgroundColor: bgColor,
        backgroundImage: `linear-gradient(to right, ${lineCol} 1px, transparent 1px), linear-gradient(to bottom, ${lineCol} 1px, transparent 1px)`,
        backgroundSize: '26px 26px',
      }
    case 'diagonal':
      return {
        backgroundColor: bgColor,
        backgroundImage: `repeating-linear-gradient(45deg, ${lineCol} 0, ${lineCol} 1.5px, transparent 0, transparent 50%)`,
        backgroundSize: '14px 14px',
      }
    case 'carbon':
      return {
        backgroundColor: bgColor,
        backgroundImage: `radial-gradient(${lineColStrong} 15%, transparent 16%), radial-gradient(${lineColStrong} 15%, transparent 16%)`,
        backgroundSize: '16px 16px',
        backgroundPosition: '0 0, 8px 8px',
      }
    case 'glow':
      return {
        backgroundColor: bgColor,
        backgroundImage: `radial-gradient(circle at 50% 0%, ${accentColor}66 0%, transparent 65%)`,
      }
    case 'waves':
      return {
        backgroundColor: bgColor,
        backgroundImage: `repeating-radial-gradient(circle at 0 0, transparent 0, ${bgColor} 14px), repeating-linear-gradient(${lineCol}, ${lineCol})`,
      }
    default:
      return {
        backgroundColor: bgColor,
      }
  }
}
