export const BG_PATTERNS = [
  { id: 'none', name: 'Solid Clean' },
  { id: 'dots', name: 'Micro Dots' },
  { id: 'grid', name: 'Tech Grid' },
  { id: 'glow', name: 'Spotlight Glow' },
]

export const THEME_PRESETS = [
  {
    id: 'obsidian-carbon',
    name: 'Obsidian Carbon',
    bg_color: '#09090b',
    bg_pattern: 'dots',
    theme_color: '#3b82f6',
  },
  {
    id: 'royal-gold',
    name: 'Royal Gold',
    bg_color: '#0c0a09',
    bg_pattern: 'glow',
    theme_color: '#eab308',
  },
  {
    id: 'midnight-violet',
    name: 'Midnight Neon',
    bg_color: '#0b0f19',
    bg_pattern: 'grid',
    theme_color: '#8b5cf6',
  },
  {
    id: 'emerald-luxe',
    name: 'Emerald Luxe',
    bg_color: '#022c22',
    bg_pattern: 'glow',
    theme_color: '#10b981',
  },
  {
    id: 'studio-paper',
    name: 'Studio Light',
    bg_color: '#f4f4f5',
    bg_pattern: 'dots',
    theme_color: '#18181b',
  },
]

// Automatically detects the right brand icon & color from either the selected icon key, label, or URL
export function detectBrandIconKey(iconKey = '', label = '', url = '') {
  const explicit = (iconKey || '').toLowerCase()
  if (explicit && explicit !== 'auto' && explicit !== 'link') return explicit

  const text = `${label} ${url}`.toLowerCase()
  if (text.includes('insta')) return 'instagram'
  if (text.includes('whatsapp') || text.includes('wa.me')) return 'whatsapp'
  if (text.includes('review') || text.includes('g.page') || text.includes('google')) return 'review'
  if (text.includes('youtube') || text.includes('youtu.be')) return 'youtube'
  if (text.includes('linkedin')) return 'linkedin'
  if (text.includes('facebook') || text.includes('fb.com')) return 'facebook'
  if (text.includes('twitter') || text.includes('x.com')) return 'twitter'
  if (text.includes('menu') || text.includes('zomato') || text.includes('swiggy') || text.includes('food')) return 'menu'
  if (text.includes('map') || text.includes('location') || text.includes('direction')) return 'location'
  if (text.includes('upi') || text.includes('pay') || text.includes('razorpay')) return 'upi'
  if (text.includes('pdf') || text.includes('brochure') || text.includes('catalogue')) return 'pdf'
  if (text.includes('book') || text.includes('calendar') || text.includes('appointment')) return 'booking'
  if (text.includes('shop') || text.includes('store') || text.includes('order')) return 'shop'
  if (text.includes('call') || text.includes('tel:')) return 'phone'
  if (text.includes('mail')) return 'email'
  return 'link'
}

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

export function getContrastText(bgHex = '#3b82f6') {
  return isLightHex(bgHex) ? '#09090b' : '#ffffff'
}

export function getBackgroundStyle(rawBg = '#09090b', pattern = 'none', rawAccent = '#3b82f6') {
  const bgColor = normalizeHex(rawBg, '#09090b')
  const accentColor = normalizeHex(rawAccent, '#3b82f6')
  const light = isLightHex(bgColor)
  const lineCol = light ? 'rgba(0, 0, 0, 0.06)' : 'rgba(255, 255, 255, 0.07)'
  const dotCol = light ? 'rgba(0, 0, 0, 0.12)' : 'rgba(255, 255, 255, 0.13)'

  switch (pattern) {
    case 'dots':
      return {
        backgroundColor: bgColor,
        backgroundImage: `radial-gradient(${dotCol} 1.3px, transparent 1.3px)`,
        backgroundSize: '18px 18px',
      }
    case 'grid':
      return {
        backgroundColor: bgColor,
        backgroundImage: `linear-gradient(to right, ${lineCol} 1px, transparent 1px), linear-gradient(to bottom, ${lineCol} 1px, transparent 1px)`,
        backgroundSize: '26px 26px',
      }
    case 'glow':
      return {
        backgroundColor: bgColor,
        backgroundImage: `radial-gradient(circle at 50% 0%, ${accentColor}66 0%, transparent 68%)`,
      }
    default:
      return {
        backgroundColor: bgColor,
      }
  }
}
