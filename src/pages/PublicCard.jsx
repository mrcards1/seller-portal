import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  Phone, Mail, Globe, MessageCircle, UserPlus, Instagram, Linkedin,
  Youtube, Facebook, IndianRupee, MapPin, Share2, Clock, Twitter,
  Utensils, Star, Calendar, FileText, PlayCircle, ShoppingBag
} from 'lucide-react'
import { supabase } from '../supabaseClient'
import {
  getBackgroundStyle, isLightHex, normalizeHex,
  getContrastText, detectBrandIconKey
} from '../utils/bgPatterns'

export const BRAND_ICONS = {
  instagram: { icon: Instagram, color: '#ec4899' },
  whatsapp: { icon: MessageCircle, color: '#10b981' },
  review: { icon: Star, color: '#facc15' },
  youtube: { icon: Youtube, color: '#ef4444' },
  linkedin: { icon: Linkedin, color: '#2563eb' },
  facebook: { icon: Facebook, color: '#3b82f6' },
  twitter: { icon: Twitter, color: '#38bdf8' },
  menu: { icon: Utensils, color: '#f97316' },
  location: { icon: MapPin, color: '#f43f5e' },
  upi: { icon: IndianRupee, color: '#14b8a6' },
  pdf: { icon: FileText, color: '#f87171' },
  booking: { icon: Calendar, color: '#a855f7' },
  shop: { icon: ShoppingBag, color: '#2dd4bf' },
  video: { icon: PlayCircle, color: '#fb7185' },
  phone: { icon: Phone, color: '#0ea5e9' },
  email: { icon: Mail, color: '#f59e0b' },
  link: { icon: Globe, color: '#6366f1' },
}

export default function PublicCard() {
  const { slug } = useParams()
  const cacheKey = `vcard_v5_${slug}`

  const [card, setCard] = useState(() => {
    try {
      const saved = localStorage.getItem(cacheKey)
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })
  const [notFound, setNotFound] = useState(false)
  const [bannerFailed, setBannerFailed] = useState(false)
  const [avatarFailed, setAvatarFailed] = useState(false)
  const [logoFailed, setLogoFailed] = useState(false)

  useEffect(() => {
    let active = true
    supabase
      .from('cards')
      .select('*')
      .eq('slug', slug)
      .single()
      .then(({ data, error }) => {
        if (!active) return
        if (error || !data) {
          if (!card) setNotFound(true)
        } else {
          setCard(data)
          try {
            localStorage.setItem(cacheKey, JSON.stringify(data))
          } catch {}
          supabase.rpc('increment_card_views', { card_slug: slug })
        }
      })
    return () => { active = false }
  }, [slug])

  const downloadVCard = () => {
    const vcard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${card.full_name}`,
      card.company ? `ORG:${card.company}` : '',
      card.job_title ? `TITLE:${card.job_title}` : '',
      card.phone ? `TEL;TYPE=CELL:${card.phone}` : '',
      card.email ? `EMAIL:${card.email}` : '',
      card.website ? `URL:${card.website}` : '',
      card.address ? `ADR:;;${card.address};;;;` : '',
      'END:VCARD',
    ].filter(Boolean).join('\n')

    const blob = new Blob([vcard], { type: 'text/vcard' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${card.full_name}.vcf`
    link.click()
  }

  const shareCard = () => {
    if (navigator.share) {
      navigator.share({ title: card.full_name, url: window.location.href })
    } else {
      navigator.clipboard.writeText(window.location.href)
      alert('Profile link copied!')
    }
  }

  if (notFound) {
    return <div className="min-h-screen flex items-center justify-center bg-black text-zinc-400 text-sm">Profile not found.</div>
  }
  if (!card) {
    return <div className="min-h-screen flex items-center justify-center bg-black text-zinc-400 text-sm">Loading...</div>
  }

  const profileBg = normalizeHex(card.bg_color, '#09090b')
  const brandColor = normalizeHex(card.theme_color, '#3b82f6')
  const brandTextColor = getContrastText(brandColor)
  const lightProfile = isLightHex(profileBg)
  const profileBgStyle = getBackgroundStyle(profileBg, card.bg_pattern || 'none', brandColor)

  const customLinks = Array.isArray(card.custom_links) ? card.custom_links : []
  const services = Array.isArray(card.services) ? card.services : []
  const gallery = Array.isArray(card.gallery) ? card.gallery : []

  // Core direct contact icons + custom icon list (also preserves any legacy social links on older cards)
  const allActionIcons = [
    card.phone && { label: 'Call', href: `tel:${card.phone}`, key: 'phone' },
    card.whatsapp && { label: 'WhatsApp', href: `https://wa.me/${card.whatsapp}`, key: 'whatsapp' },
    card.email && { label: 'Email', href: `mailto:${card.email}`, key: 'email' },
    ...customLinks.map((item) => ({
      label: item.label,
      href: item.url,
      key: detectBrandIconKey(item.icon, item.label, item.url),
      highlight: !!item.highlight,
    })),
    // Backwards compatibility for any previously saved standalone social fields
    ...(customLinks.length === 0
      ? [
          card.instagram && { label: 'Instagram', href: card.instagram, key: 'instagram' },
          card.linkedin && { label: 'LinkedIn', href: card.linkedin, key: 'linkedin' },
          card.youtube && { label: 'YouTube', href: card.youtube, key: 'youtube' },
          card.facebook && { label: 'Facebook', href: card.facebook, key: 'facebook' },
          card.website && { label: 'Website', href: card.website, key: 'link' },
          card.maps_url && { label: 'Location', href: card.maps_url, key: 'location' },
          card.upi_id && { label: 'UPI Pay', href: `upi://pay?pa=${card.upi_id}`, key: 'upi' },
        ]
      : []),
  ].filter(Boolean)

  const iconBoxSurface = lightProfile
    ? 'bg-black/[0.05] hover:bg-black/[0.1] border-black/10 text-zinc-900'
    : 'bg-white/[0.07] hover:bg-white/[0.13] border-white/10 text-white'

  const subtleCardSurface = lightProfile
    ? 'bg-black/[0.04] border-black/10 text-zinc-800'
    : 'bg-white/[0.06] border-white/10 text-zinc-200'

  return (
    <div className="min-h-screen w-full bg-black flex justify-center">
      <div
        style={profileBgStyle}
        className={`w-full max-w-[440px] min-h-screen flex flex-col justify-between relative overflow-x-hidden ${
          lightProfile ? 'text-zinc-900' : 'text-white'
        }`}
      >
        <div className="pb-24">
          {/* Cover Banner */}
          <div style={{ backgroundColor: brandColor }} className="h-44 relative overflow-hidden">
            {card.banner_url && !bannerFailed && (
              <img
                src={card.banner_url}
                alt="Cover"
                loading="eager"
                onError={() => setBannerFailed(true)}
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15" />

            {card.logo_url && !logoFailed && (
              <img
                src={card.logo_url}
                alt="Logo"
                onError={() => setLogoFailed(true)}
                className="absolute top-4 left-4 h-9 w-auto max-w-[125px] object-contain bg-white/95 rounded-xl px-2.5 py-1 shadow-md"
              />
            )}
          </div>

          {/* Profile Photo & Identity */}
          <div className="px-6 text-center -mt-14 relative z-10">
            {card.avatar_url && !avatarFailed ? (
              <img
                src={card.avatar_url}
                alt={card.full_name}
                onError={() => setAvatarFailed(true)}
                style={{ borderColor: profileBg }}
                className="w-28 h-28 mx-auto rounded-full object-cover border-4 shadow-xl bg-zinc-900"
              />
            ) : (
              <div
                style={{ backgroundColor: brandColor, color: brandTextColor, borderColor: profileBg }}
                className="w-28 h-28 mx-auto rounded-full border-4 shadow-xl flex items-center justify-center text-4xl font-bold"
              >
                {card.full_name.charAt(0)}
              </div>
            )}

            <h1 className="mt-3 text-2xl font-bold tracking-tight">{card.full_name}</h1>

            {(card.job_title || card.company) && (
              <p className={`text-sm mt-1 ${lightProfile ? 'text-zinc-600' : 'text-zinc-300'}`}>
                {card.job_title}
                {card.job_title && card.company ? ' • ' : ''}
                {card.company && <span className="font-semibold">{card.company}</span>}
              </p>
            )}

            {card.bio && (
              <p className={`mt-2.5 text-xs leading-relaxed max-w-sm mx-auto ${lightProfile ? 'text-zinc-600' : 'text-zinc-400'}`}>
                {card.bio}
              </p>
            )}
          </div>

          {/* Unified Compact Social & Custom Icon Grid */}
          {allActionIcons.length > 0 && (
            <div className="px-6 mt-7">
              <div className="grid grid-cols-4 gap-y-4 gap-x-3">
                {allActionIcons.map((item, idx) => {
                  const brand = BRAND_ICONS[item.key] || BRAND_ICONS.link
                  const Icon = brand.icon
                  return (
                    <a
                      key={idx}
                      href={item.href}
                      target={item.href.startsWith('http') ? '_blank' : undefined}
                      rel="noreferrer"
                      className="flex flex-col items-center group"
                    >
                      <div
                        style={item.highlight ? { backgroundColor: brandColor } : {}}
                        className={`w-14 h-14 rounded-2xl border flex items-center justify-center transition-transform group-hover:scale-105 group-active:scale-95 shadow-xs ${
                          item.highlight ? 'border-transparent' : iconBoxSurface
                        }`}
                      >
                        <Icon
                          className="w-6 h-6"
                          fill={item.key === 'review' && !item.highlight ? brand.color : 'none'}
                          style={item.highlight ? { color: brandTextColor } : { color: brand.color }}
                        />
                      </div>
                      <span className="text-[11px] font-medium mt-1.5 text-center leading-tight line-clamp-1 w-full opacity-90">
                        {item.label}
                      </span>
                    </a>
                  )
                })}
              </div>
            </div>
          )}

          {/* Featured Offerings */}
          {services.length > 0 && (
            <div className="px-6 mt-8">
              <h2 className="text-[11px] font-bold uppercase tracking-wider opacity-50 mb-2.5">Offerings</h2>
              <div className="grid grid-cols-2 gap-2.5">
                {services.map((srv, idx) => (
                  <div key={idx} className={`p-3 rounded-2xl border ${subtleCardSurface}`}>
                    <h3 className="font-semibold text-xs truncate">{srv.title}</h3>
                    {srv.price && (
                      <p style={{ color: brandColor }} className="text-xs font-bold mt-0.5">
                        {srv.price}
                      </p>
                    )}
                    {srv.desc && <p className="text-[11px] opacity-70 mt-1 line-clamp-2">{srv.desc}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Photo Gallery */}
          {gallery.length > 0 && (
            <div className="px-6 mt-7">
              <h2 className="text-[11px] font-bold uppercase tracking-wider opacity-50 mb-2.5">Gallery</h2>
              <div className="grid grid-cols-2 gap-2">
                {gallery.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    loading="lazy"
                    alt="Gallery"
                    className="h-32 w-full object-cover rounded-2xl border border-white/10"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Address & Hours */}
          {(card.address || card.business_hours) && (
            <div className="px-6 mt-7 space-y-2">
              {card.address && (
                <div className={`flex items-start gap-2.5 p-3 rounded-xl text-xs border ${subtleCardSurface}`}>
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5 opacity-70" />
                  <span>{card.address}</span>
                </div>
              )}
              {card.business_hours && (
                <div className={`flex items-center gap-2.5 p-3 rounded-xl text-xs border ${subtleCardSurface}`}>
                  <Clock className="w-4 h-4 shrink-0 opacity-70" />
                  <span>{card.business_hours}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Bottom Bar: Share Left, Save Contact Bottom-Right */}
        <div
          style={{
            backgroundColor: lightProfile ? 'rgba(255,255,255,0.85)' : 'rgba(9,9,11,0.85)',
          }}
          className={`sticky bottom-0 z-30 px-5 py-3.5 backdrop-blur-md border-t flex items-center justify-between gap-3 ${
            lightProfile ? 'border-black/10' : 'border-white/10'
          }`}
        >
          <button
            onClick={shareCard}
            className={`p-3 rounded-2xl border transition hover:scale-105 ${iconBoxSurface}`}
            aria-label="Share Profile"
            title="Share Profile"
          >
            <Share2 className="w-5 h-5" />
          </button>

          <button
            onClick={downloadVCard}
            style={{ backgroundColor: brandColor, color: brandTextColor }}
            className="ml-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold shadow-lg hover:opacity-95 active:scale-[0.98] transition"
          >
            <UserPlus className="w-4 h-4" /> Save Contact
          </button>
        </div>
      </div>
    </div>
  )
}
