export const BG_PATTERNS = [
  { id: 'none', name: 'Solid Clean' },
  { id: 'dots', name: 'Micro Dots' },
  { id: 'grid', name: 'Tech Grid' },
  { id: 'diagonal', name: 'Diagonal Lines' },
  { id: 'carbon', name: 'Carbon Weave' },
  { id: 'glow', name: 'Spotlight Glow' },
]

// Automatically detects whether text over bgColor should be white or dark
export function isLightHex(hex = '#09090b') {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return false
  const r = parseInt(clean.substring(0, 2), 16)
  const g = parseInt(clean.substring(2, 4), 16)
  const b = parseInt(clean.substring(4, 6), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.62
}

export function getBackgroundStyle(bgColor = '#09090b', pattern = 'none', accentColor = '#2563eb') {
  const light = isLightHex(bgColor)
  const lineCol = light ? 'rgba(0, 0, 0, 0.07)' : 'rgba(255, 255, 255, 0.08)'
  const lineColStrong = light ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.12)'

  switch (pattern) {
    case 'dots':
      return {
        backgroundColor: bgColor,
        backgroundImage: `radial-gradient(${lineColStrong} 1.25px, transparent 1.25px)`,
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
        backgroundImage: `repeating-linear-gradient(45deg, ${lineCol} 0, ${lineCol} 1px, transparent 0, transparent 50%)`,
        backgroundSize: '14px 14px',
      }
    case 'carbon':
      return {
        backgroundColor: bgColor,
        backgroundImage: `radial-gradient(${lineCol} 15%, transparent 16%), radial-gradient(${lineCol} 15%, transparent 16%)`,
        backgroundSize: '16px 16px',
        backgroundPosition: '0 0, 8px 8px',
      }
    case 'glow':
      return {
        backgroundColor: bgColor,
        backgroundImage: `radial-gradient(circle at 50% 0%, ${accentColor}55 0%, transparent 65%)`,
      }
    default:
      return {
        backgroundColor: bgColor,
      }
  }
}
