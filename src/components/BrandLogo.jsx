import React from 'react'

export const BRAND_CATALOG = {
  instagram: { label: 'Instagram', accent: '#E1306C' },
  whatsapp: { label: 'WhatsApp', accent: '#25D366' },
  review: { label: 'Google Review', accent: '#FBBC05' },
  youtube: { label: 'YouTube', accent: '#FF0000' },
  linkedin: { label: 'LinkedIn', accent: '#0A66C2' },
  facebook: { label: 'Facebook', accent: '#1877F2' },
  twitter: { label: 'X / Twitter', accent: '#111111' },
  maps: { label: 'Google Maps', accent: '#34A853' },
  upi: { label: 'UPI Pay', accent: '#5F259F' },
  menu: { label: 'Digital Menu', accent: '#F97316' },
  telegram: { label: 'Telegram', accent: '#26A5E4' },
  spotify: { label: 'Spotify', accent: '#1DB954' },
  phone: { label: 'Call', accent: '#0EA5E9' },
  email: { label: 'Email', accent: '#F59E0B' },
  pdf: { label: 'Brochure / PDF', accent: '#EF4444' },
  booking: { label: 'Book Now', accent: '#8B5CF6' },
  shop: { label: 'Online Store', accent: '#14B8A6' },
  website: { label: 'Website', accent: '#3B82F6' },
}

export function detectBrandKey(iconKey = '', label = '', url = '') {
  const explicit = (iconKey || '').toLowerCase().trim()
  if (explicit && explicit !== 'auto' && explicit !== 'link' && BRAND_CATALOG[explicit]) {
    return explicit
  }

  const hay = `${label} ${url}`.toLowerCase()
  if (hay.includes('insta')) return 'instagram'
  if (hay.includes('whatsapp') || hay.includes('wa.me')) return 'whatsapp'
  if (hay.includes('review') || hay.includes('g.page') || hay.includes('google.com/maps/place')) return 'review'
  if (hay.includes('youtube') || hay.includes('youtu.be')) return 'youtube'
  if (hay.includes('linkedin')) return 'linkedin'
  if (hay.includes('facebook') || hay.includes('fb.com')) return 'facebook'
  if (hay.includes('twitter') || hay.includes('x.com')) return 'twitter'
  if (hay.includes('telegram') || hay.includes('t.me')) return 'telegram'
  if (hay.includes('spotify')) return 'spotify'
  if (hay.includes('map') || hay.includes('location') || hay.includes('goo.gl/maps')) return 'maps'
  if (hay.includes('upi') || hay.includes('pay') || hay.includes('razorpay')) return 'upi'
  if (hay.includes('menu') || hay.includes('zomato') || hay.includes('swiggy') || hay.includes('food')) return 'menu'
  if (hay.includes('pdf') || hay.includes('brochure') || hay.includes('catalogue')) return 'pdf'
  if (hay.includes('book') || hay.includes('calendly') || hay.includes('appointment')) return 'booking'
  if (hay.includes('shop') || hay.includes('store') || hay.includes('amazon') || hay.includes('flipkart')) return 'shop'
  if (hay.includes('call') || hay.includes('tel:')) return 'phone'
  if (hay.includes('mail')) return 'email'
  return 'website'
}

export default function BrandLogo({ brandKey = 'website', size = 28, monochromeColor = null }) {
  const s = { width: size, height: size }

  switch (brandKey) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" style={s} fill="none">
          <defs>
            <linearGradient id="ig-grad" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FD5949" />
              <stop offset="50%" stopColor="#D6249F" />
              <stop offset="100%" stopColor="#285AEB" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="20" height="20" rx="5.5" fill={monochromeColor || 'url(#ig-grad)'} />
          <circle cx="12" cy="12" r="4.2" stroke="#fff" strokeWidth="1.9" />
          <circle cx="17.3" cy="6.7" r="1.2" fill="#fff" />
        </svg>
      )

    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" style={s} fill="none">
          <circle cx="12" cy="12" r="10" fill={monochromeColor || '#25D366'} />
          <path
            d="M16.6 14.3c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.8.9-.1.2-.3.2-.5.1-.2-.1-1-.4-1.9-1.2-.7-.6-1.2-1.4-1.3-1.6-.1-.2 0-.4.1-.5.1-.1.2-.3.4-.4.1-.1.2-.2.2-.4.1-.1 0-.3 0-.4-.1-.1-.5-1.3-.7-1.8-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2 0 1.2.9 2.3 1 2.5.1.2 1.7 2.6 4.2 3.7.6.3 1.1.4 1.4.5.6.2 1.1.2 1.6.1.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1-.1-.1-.2-.2-.4-.3z"
            fill="#fff"
          />
        </svg>
      )

    case 'review':
      return (
        <svg viewBox="0 0 24 24" style={s} fill="none">
          <path
            d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.3-1 2.4-2.1 3.1v2.6h3.4c2-1.8 3-4.5 3-7.5z"
            fill={monochromeColor || '#4285F4'}
          />
          <path
            d="M12 22c2.8 0 5.1-.9 6.8-2.5l-3.4-2.6c-.9.6-2.1 1-3.4 1-2.6 0-4.9-1.8-5.7-4.2H2.8v2.7C4.5 19.8 8 22 12 22z"
            fill={monochromeColor || '#34A853'}
          />
          <path
            d="M6.3 13.7c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7H2.8C2.1 8.5 1.7 10.2 1.7 12s.4 3.5 1.1 5l3.5-3.3z"
            fill={monochromeColor || '#FBBC05'}
          />
          <path
            d="M12 5.9c1.5 0 2.9.5 3.9 1.5l2.9-2.9C17.1 2.9 14.8 2 12 2 8 2 4.5 4.2 2.8 7.5l3.5 2.7c.8-2.4 3.1-4.3 5.7-4.3z"
            fill={monochromeColor || '#EA4335'}
          />
        </svg>
      )

    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" style={s} fill="none">
          <rect x="2" y="4.5" width="20" height="15" rx="4" fill={monochromeColor || '#FF0000'} />
          <path d="M10 9l5.5 3-5.5 3V9z" fill="#fff" />
        </svg>
      )

    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" style={s} fill="none">
          <rect x="2" y="2" width="20" height="20" rx="4.5" fill={monochromeColor || '#0A66C2'} />
          <path
            d="M8.1 10.1v7.2H5.7v-7.2h2.4zm.2-2.4c0 .7-.5 1.3-1.4 1.3-.8 0-1.4-.6-1.4-1.3 0-.8.6-1.3 1.4-1.3s1.4.5 1.4 1.3zm10.1 5.4v4.2H16v-3.9c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.4-.1.6v4h-2.4s0-6.5 0-7.2h2.4v1c.3-.5.9-1.2 2.2-1.2 1.6 0 2.9 1 2.9 3.2z"
            fill="#fff"
          />
        </svg>
      )

    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" style={s} fill="none">
          <circle cx="12" cy="12" r="10" fill={monochromeColor || '#1877F2'} />
          <path
            d="M13.4 19v-6.3h2.1l.3-2.5h-2.4V8.6c0-.7.2-1.2 1.2-1.2h1.3V5.2c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.1-3.2 3.3v1.8H8.7v2.5h2.1V19h2.6z"
            fill="#fff"
          />
        </svg>
      )

    case 'twitter':
      return (
        <svg viewBox="0 0 24 24" style={s} fill="none">
          <rect x="2" y="2" width="20" height="20" rx="5" fill={monochromeColor || '#111111'} />
          <path
            d="M16.9 6.5h2.1l-4.6 5.3 5.4 7.2h-4.2l-3.3-4.3-3.8 4.3H6.4l4.9-5.6-5.2-6.9h4.3l3 4 3.5-4zm-.7 11.2h1.2L9.8 7.7H8.5l7.7 10z"
            fill="#fff"
          />
        </svg>
      )

    case 'telegram':
      return (
        <svg viewBox="0 0 24 24" style={s} fill="none">
          <circle cx="12" cy="12" r="10" fill={monochromeColor || '#26A5E4'} />
          <path
            d="M16.8 7.6L6.6 11.5c-.7.3-.7.7-.1.9l2.6.8 6-3.8c.3-.2.5-.1.3.1l-4.9 4.4-.2 2.7c.3 0 .4-.1.6-.3l1.3-1.2 2.6 1.9c.5.3.8.1.9-.4l1.7-8c.2-.7-.3-1-.8-.8z"
            fill="#fff"
          />
        </svg>
      )

    case 'spotify':
      return (
        <svg viewBox="0 0 24 24" style={s} fill="none">
          <circle cx="12" cy="12" r="10" fill={monochromeColor || '#1DB954'} />
          <path d="M7.5 10c3.2-.9 6.8-.6 9.5.9" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M8.2 12.8c2.6-.7 5.5-.5 7.8.8" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M8.9 15.4c2-.5 4.2-.3 6 .6" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )

    case 'maps':
      return (
        <svg viewBox="0 0 24 24" style={s} fill="none">
          <path
            d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7z"
            fill={monochromeColor || '#EA4335'}
          />
          <circle cx="12" cy="9" r="2.7" fill="#fff" />
        </svg>
      )

    case 'upi':
      return (
        <svg viewBox="0 0 24 24" style={s} fill="none">
          <rect x="2" y="3" width="20" height="18" rx="4.5" fill={monochromeColor || '#5F259F'} />
          <path d="M13.5 7l4 5-4 5v-3.2L15 12l-1.5-1.8V7z" fill="#FF7A00" />
          <path d="M9.5 7l4 5-4 5v-3.2L11 12l-1.5-1.8V7z" fill="#fff" />
        </svg>
      )

    case 'menu':
      return (
        <svg viewBox="0 0 24 24" style={s} fill="none">
          <rect x="2" y="2" width="20" height="20" rx="5.5" fill={monochromeColor || '#F97316'} />
          <path d="M8.5 6.5v5a2 2 0 002 2v4M8.5 6.5v3M10.5 6.5v3M15.5 6.5v11M15.5 6.5c1.4 0 2.2 1.2 2.2 2.8s-.8 2.7-2.2 2.7" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      )

    case 'phone':
      return (
        <svg viewBox="0 0 24 24" style={s} fill="none">
          <circle cx="12" cy="12" r="10" fill={monochromeColor || '#0EA5E9'} />
          <path
            d="M15.8 14.2c-.6-.5-1.3-.5-1.9 0l-.6.6c-.2.2-.5.2-.7.1-1-.6-1.9-1.5-2.5-2.5-.1-.2-.1-.5.1-.7l.6-.6c.5-.6.5-1.3 0-1.9l-1-1c-.6-.5-1.3-.5-1.9 0l-.5.5c-.7.7-1 1.7-.8 2.7.5 2.4 2.4 4.3 4.8 4.8 1 .2 2-.1 2.7-.8l.5-.5c.5-.6.5-1.3 0-1.9l-.8-.8z"
            fill="#fff"
          />
        </svg>
      )

    case 'email':
      return (
        <svg viewBox="0 0 24 24" style={s} fill="none">
          <rect x="2" y="4" width="20" height="16" rx="4" fill={monochromeColor || '#F59E0B'} />
          <path d="M5 8l7 5 7-5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    case 'pdf':
      return (
        <svg viewBox="0 0 24 24" style={s} fill="none">
          <rect x="3" y="2" width="18" height="20" rx="4" fill={monochromeColor || '#EF4444'} />
          <path d="M8 9h8M8 12.5h8M8 16h5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )

    case 'booking':
      return (
        <svg viewBox="0 0 24 24" style={s} fill="none">
          <rect x="3" y="4" width="18" height="17" rx="4" fill={monochromeColor || '#8B5CF6'} />
          <path d="M8 2.5v3M16 2.5v3M3 9h18M9.5 14l1.8 1.8 3.5-3.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )

    case 'shop':
      return (
        <svg viewBox="0 0 24 24" style={s} fill="none">
          <path d="M5 8h14l-1 12H6L5 8z" fill={monochromeColor || '#14B8A6'} />
          <path d="M9 8V6a3 3 0 016 0v2" stroke={monochromeColor || '#14B8A6'} strokeWidth="2" strokeLinecap="round" />
          <circle cx="9.5" cy="11.5" r="1" fill="#fff" />
          <circle cx="14.5" cy="11.5" r="1" fill="#fff" />
        </svg>
      )

    default:
      return (
        <svg viewBox="0 0 24 24" style={s} fill="none">
          <circle cx="12" cy="12" r="10" fill={monochromeColor || '#3B82F6'} />
          <ellipse cx="12" cy="12" rx="4.2" ry="9.5" stroke="#fff" strokeWidth="1.5" />
          <path d="M2.8 12h18.4" stroke="#fff" strokeWidth="1.5" />
        </svg>
      )
  }
}
