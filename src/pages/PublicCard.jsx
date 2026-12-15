import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  Phone, Mail, Globe, MessageCircle, UserPlus, Instagram, Linkedin,
  Youtube, Facebook, IndianRupee, MapPin, ArrowUpRight, Share2, Clock,
  Utensils, Star, Calendar, FileText, PlayCircle, ShoppingBag
} from 'lucide-react'
import { supabase } from '../supabaseClient'
import { getBackgroundStyle, isLightHex, normalizeHex, getContrastText } from '../utils/bgPatterns'

const ICON_MAP = {
  link: Globe,
  menu: Utensils,
  whatsapp: MessageCircle,
  review: Star,
  booking: Calendar,
  pdf: FileText,
  video: PlayCircle,
  shop: ShoppingBag,
  location: MapPin,
}

export default function PublicCard() {
  const { slug } = useParams()
  const cacheKey = `vcard_v3_${slug}`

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
    // Clear any legacy v1/v2 cache keys
    try { localStorage.removeItem(`vcard_cache_${slug}`) } catch {}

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
    return <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-400 text-sm">Profile not found.</div>
  }
  if (!card) {
    return <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-400 text-sm">Loading...</div>
  }

  const pageBg = normalizeHex(card.bg_color, '#09090b')
  const brandColor = normalizeHex(card.theme_color, '#2563eb')
  const brandTextColor = getContrastText(brandColor)
  const lightBg = isLightHex(pageBg)
  const bgStyle = getBackgroundStyle(pageBg, card.bg_pattern || 'none', brandColor)

  const customLinks = Array.isArray(card.custom_links) ? card.custom_links : []
  const services = Array.isArray(card.services) ? card.services : []
  const gallery = Array.isArray(card.gallery) ? card.gallery : []

  const quickIcons = [
    card.phone && { label: 'Call', href: `tel:${card.phone}`, icon: Phone, color: '#0ea5e9' },
    card.whatsapp && { label: 'WhatsApp', href: `https://wa.me/${card.whatsapp}`, icon: MessageCircle, color: '#10b981' },
    card.email && { label: 'Email', href: `mailto:${card.email}`, icon: Mail, color: '#f59e0b' },
    card.website && { label: 'Website', href: card.website, icon: Globe, color: '#6366f1' },
    card.instagram && { label: 'Instagram', href: card.instagram, icon: Instagram, color: '#ec4899' },
    card.linkedin && { label: 'LinkedIn', href: card.linkedin, icon: Linkedin, color: '#2563eb' },
    card.youtube && { label: 'YouTube', href: card.youtube, icon: Youtube, color: '#ef4444' },
    card.facebook && { label: 'Facebook', href: card.facebook, icon: Facebook, color: '#3b82f6' },
    (card.maps_url || card.address) && {
      label: 'Location',
      href: card.maps_url || `https://maps.google.com/?q=${encodeURIComponent(card.address)}`,
      icon: MapPin,
      color: '#f43f5e',
    },
    card.upi_id && {
      label: 'UPI Pay',
      href: `upi://pay?pa=${card.upi_id}&pn=${encodeURIComponent(card.full_name)}`,
      icon: IndianRupee,
      color: '#14b8a6',
    },
  ].filter(Boolean)

  const cardSurface = lightBg
    ? 'bg-white/95 text-zinc-900 border-black/10'
    : 'bg-zinc-900/90 text-white border-white/10'

  const tileSurface = lightBg
    ? 'bg-zinc-100/90 hover:bg-zinc-200/80 border-zinc-200/80 text-zinc-900'
    : 'bg-white/5 hover:bg-white/10 border-white/10 text-white'

  return (
    <div style={bgStyle} className="min-h-screen flex justify-center sm:py-8 sm:px-4">
      <div className={`w-full max-w-[430px] sm:rounded-[2rem] shadow-2xl overflow-hidden border backdrop-blur-md flex flex-col justify-between ${cardSurface}`}>
        <div>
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
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />

            {card.logo_url && !logoFailed && (
              <img
                src={card.logo_url}
                alt="Logo"
                onError={() => setLogoFailed(true)}
                className="absolute top-3.5 left-3.5 h-9 w-auto max-w-[125px] object-contain bg-white/95 rounded-xl px-2.5 py-1 shadow"
              />
            )}

            <button
              onClick={shareCard}
              className="absolute top-3.5 right-3.5 p-2.5 rounded-full bg-black/45 text-white hover:bg-black/70 backdrop-blur-md transition"
              aria-label="Share"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          {/* Profile Photo & Identity */}
          <div className="px-6 text-center -mt-14 relative z-10">
            {card.avatar_url && !avatarFailed ? (
              <img
                src={card.avatar_url}
                alt={card.full_name}
                onError={() => setAvatarFailed(true)}
                className={`w-28 h-28 mx-auto rounded-full object-cover border-4 shadow-xl ${
                  lightBg ? 'border-white bg-white' : 'border-zinc-900 bg-zinc-900'
                }`}
              />
            ) : (
              <div
                style={{ backgroundColor: brandColor, color: brandTextColor }}
                className={`w-28 h-28 mx-auto rounded-full border-4 shadow-xl flex items-center justify-center text-4xl font-bold ${
                  lightBg ? 'border-white' : 'border-zinc-900'
                }`}
              >
                {card.full_name.charAt(0)}
              </div>
            )}

            <h1 className="mt-3 text-2xl font-bold tracking-tight">{card.full_name}</h1>

            {(card.job_title || card.company) && (
              <p className={`text-sm mt-1 ${lightBg ? 'text-zinc-600' : 'text-zinc-300'}`}>
                {card.job_title}
                {card.job_title && card.company ? ' • ' : ''}
                {card.company && <span className="font-semibold">{card.company}</span>}
              </p>
            )}

            {card.bio && (
              <p className={`mt-2.5 text-xs leading-relaxed max-w-sm mx-auto ${lightBg ? 'text-zinc-500' : 'text-zinc-400'}`}>
                {card.bio}
              </p>
            )}

            {/* Primary Save Contact CTA */}
            <div className="mt-5">
              <button
                onClick={downloadVCard}
                style={{ backgroundColor: brandColor, color: brandTextColor }}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-semibold shadow-lg hover:opacity-95 active:scale-[0.99] transition"
              >
                <UserPlus className="w-4 h-4" /> Save Contact
              </button>
            </div>
          </div>

          {/* Quick-Tap Icon Grid */}
          {quickIcons.length > 0 && (
            <div className="px-6 mt-6">
              <div className="grid grid-cols-4 gap-2.5">
                {quickIcons.map((item, idx) => {
                  const Icon = item.icon
                  return (
                    <a
                      key={idx}
                      href={item.href}
                      target={item.href.startsWith('http') ? '_blank' : undefined}
                      rel="noreferrer"
                      className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition hover:scale-[1.03] ${tileSurface}`}
                    >
                      <Icon className="w-5 h-5" style={{ color: item.color }} />
                      <span className="text-[11px] font-medium mt-1.5 truncate w-full text-center opacity-85">
                        {item.label}
                      </span>
                    </a>
                  )
                })}
              </div>
            </div>
          )}

          {/* Custom Action Links (Menu, WhatsApp, Reviews, Booking, Any URL) */}
          {customLinks.length > 0 && (
            <div className="px-6 mt-6 space-y-2.5">
              {customLinks.map((item, idx) => {
                const IconComp = ICON_MAP[item.icon] || Globe
                return (
                  <a
                    key={idx}
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    style={item.highlight ? { backgroundColor: brandColor, color: brandTextColor } : {}}
                    className={`flex items-center justify-between p-4 rounded-2xl font-semibold text-sm border transition hover:scale-[1.01] ${
                      item.highlight ? 'border-transparent shadow-md' : tileSurface
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <IconComp className="w-5 h-5 shrink-0 opacity-90" />
                      <span className="truncate">{item.label}</span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 shrink-0 opacity-70" />
                  </a>
                )
              })}
            </div>
          )}

          {/* Featured Offerings */}
          {services.length > 0 && (
            <div className="px-6 mt-6">
              <h2 className="text-[11px] font-bold uppercase tracking-wider opacity-50 mb-2.5">Featured Offerings</h2>
              <div className="space-y-2">
                {services.map((srv, idx) => (
                  <div key={idx} className={`p-3.5 rounded-2xl border ${tileSurface}`}>
                    <div className="flex justify-between items-center gap-2">
                      <h3 className="font-semibold text-sm">{srv.title}</h3>
                      {srv.price && (
                        <span
                          style={{ backgroundColor: brandColor, color: brandTextColor }}
                          className="text-xs font-bold px-2.5 py-0.5 rounded-full shrink-0"
                        >
                          {srv.price}
                        </span>
                      )}
                    </div>
                    {srv.desc && <p className="text-xs opacity-70 mt-1 leading-relaxed">{srv.desc}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Photo Gallery */}
          {gallery.length > 0 && (
            <div className="px-6 mt-6">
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
            <div className="px-6 mt-6 space-y-2">
              {card.address && (
                <div className={`flex items-start gap-2.5 p-3 rounded-xl text-xs border ${tileSurface}`}>
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5 opacity-70" />
                  <span>{card.address}</span>
                </div>
              )}
              {card.business_hours && (
                <div className={`flex items-center gap-2.5 p-3 rounded-xl text-xs border ${tileSurface}`}>
                  <Clock className="w-4 h-4 shrink-0 opacity-70" />
                  <span>{card.business_hours}</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="py-6 text-center">
          <span className="text-[11px] opacity-40 font-medium tracking-wide">Smart Digital Profile</span>
        </div>
      </div>
    </div>
  )
}
