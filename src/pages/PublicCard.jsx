import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  Phone, Mail, Globe, MessageCircle, UserPlus, Instagram, Linkedin,
  Youtube, Facebook, IndianRupee, MapPin, ArrowUpRight, Share2, Clock,
  Utensils, Star, Calendar, FileText, PlayCircle, ShoppingBag, Repeat, X, CheckCircle2
} from 'lucide-react'
import { supabase } from '../supabaseClient'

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
  const [card, setCard] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [bannerFailed, setBannerFailed] = useState(false)
  const [avatarFailed, setAvatarFailed] = useState(false)
  const [logoFailed, setLogoFailed] = useState(false)

  // Clean popup modal for "Exchange Contact" (only opens on click)
  const [showExchange, setShowExchange] = useState(false)
  const [leadName, setLeadName] = useState('')
  const [leadPhone, setLeadPhone] = useState('')
  const [leadMsg, setLeadMsg] = useState('')
  const [leadSent, setLeadSent] = useState(false)
  const [sendingLead, setSendingLead] = useState(false)

  useEffect(() => {
    supabase
      .from('cards')
      .select('*')
      .eq('slug', slug)
      .single()
      .then(({ data, error }) => {
        if (error || !data) setNotFound(true)
        else {
          setCard(data)
          supabase.rpc('increment_card_views', { card_slug: slug })
        }
      })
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

  const handleExchangeSubmit = async (e) => {
    e.preventDefault()
    setSendingLead(true)
    await supabase.from('enquiries').insert([{
      card_id: card.id,
      visitor_name: leadName,
      visitor_phone: leadPhone,
      message: leadMsg,
    }])
    setSendingLead(false)
    setLeadSent(true)
    setTimeout(() => {
      setShowExchange(false)
      setLeadSent(false)
      setLeadName('')
      setLeadPhone('')
      setLeadMsg('')
    }, 1500)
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

  const isDark = card.template === 'dark'
  const isGlass = card.template === 'glass'
  const customLinks = Array.isArray(card.custom_links) ? card.custom_links : []
  const services = Array.isArray(card.services) ? card.services : []
  const gallery = Array.isArray(card.gallery) ? card.gallery : []

  // Build quick-action icon grid items dynamically
  const quickIcons = [
    card.phone && { label: 'Call', href: `tel:${card.phone}`, icon: Phone, color: 'text-sky-500' },
    card.whatsapp && { label: 'WhatsApp', href: `https://wa.me/${card.whatsapp}`, icon: MessageCircle, color: 'text-emerald-500' },
    card.email && { label: 'Email', href: `mailto:${card.email}`, icon: Mail, color: 'text-amber-500' },
    card.website && { label: 'Website', href: card.website, icon: Globe, color: 'text-indigo-500' },
    card.instagram && { label: 'Instagram', href: card.instagram, icon: Instagram, color: 'text-pink-500' },
    card.linkedin && { label: 'LinkedIn', href: card.linkedin, icon: Linkedin, color: 'text-blue-600' },
    card.youtube && { label: 'YouTube', href: card.youtube, icon: Youtube, color: 'text-red-500' },
    card.facebook && { label: 'Facebook', href: card.facebook, icon: Facebook, color: 'text-blue-500' },
    (card.maps_url || card.address) && {
      label: 'Location',
      href: card.maps_url || `https://maps.google.com/?q=${encodeURIComponent(card.address)}`,
      icon: MapPin,
      color: 'text-rose-500',
    },
    card.upi_id && {
      label: 'UPI Pay',
      href: `upi://pay?pa=${card.upi_id}&pn=${encodeURIComponent(card.full_name)}`,
      icon: IndianRupee,
      color: 'text-teal-500',
    },
  ].filter(Boolean)

  return (
    <div
      style={isGlass ? { background: `linear-gradient(145deg, ${card.theme_color}, #09090b 75%)` } : {}}
      className={`min-h-screen flex justify-center sm:py-6 sm:px-4 ${
        isDark ? 'bg-black' : isGlass ? '' : 'bg-zinc-100'
      }`}
    >
      <div
        className={`w-full max-w-[430px] sm:rounded-[2rem] shadow-2xl overflow-hidden flex flex-col justify-between ${
          isDark
            ? 'bg-zinc-950 text-white border border-zinc-800/90'
            : isGlass
            ? 'bg-zinc-900/80 backdrop-blur-xl text-white border border-white/15'
            : 'bg-white text-zinc-900'
        }`}
      >
        <div>
          {/* Cover Banner */}
          <div style={{ backgroundColor: card.theme_color }} className="h-44 relative overflow-hidden">
            {card.banner_url && !bannerFailed && (
              <img
                src={card.banner_url}
                alt="Cover"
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
                className="absolute top-3.5 left-3.5 h-9 w-auto max-w-[120px] object-contain bg-white/95 rounded-xl px-2.5 py-1 shadow"
              />
            )}

            <button
              onClick={shareCard}
              className="absolute top-3.5 right-3.5 p-2.5 rounded-full bg-black/40 text-white hover:bg-black/65 backdrop-blur-md transition"
              aria-label="Share"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          {/* Avatar & Profile Header */}
          <div className="px-6 text-center -mt-14 relative z-10">
            {card.avatar_url && !avatarFailed ? (
              <img
                src={card.avatar_url}
                alt={card.full_name}
                onError={() => setAvatarFailed(true)}
                className={`w-28 h-28 mx-auto rounded-full object-cover border-4 shadow-xl ${
                  isDark || isGlass ? 'border-zinc-950 bg-zinc-900' : 'border-white bg-white'
                }`}
              />
            ) : (
              <div
                style={{ backgroundColor: card.theme_color }}
                className={`w-28 h-28 mx-auto rounded-full border-4 shadow-xl flex items-center justify-center text-4xl font-bold text-white ${
                  isDark || isGlass ? 'border-zinc-950' : 'border-white'
                }`}
              >
                {card.full_name.charAt(0)}
              </div>
            )}

            <h1 className="mt-3 text-2xl font-bold tracking-tight">{card.full_name}</h1>

            {(card.job_title || card.company) && (
              <p className={`text-sm mt-1 ${isDark || isGlass ? 'text-zinc-300' : 'text-zinc-600'}`}>
                {card.job_title}
                {card.job_title && card.company ? ' • ' : ''}
                {card.company && <span className="font-semibold">{card.company}</span>}
              </p>
            )}

            {card.bio && (
              <p className={`mt-2.5 text-xs leading-relaxed max-w-sm mx-auto ${isDark || isGlass ? 'text-zinc-400' : 'text-zinc-500'}`}>
                {card.bio}
              </p>
            )}

            {/* Primary vKardz Action Pair: Save Contact + Exchange Contact */}
            <div className={`mt-5 grid ${card.enable_lead_form ? 'grid-cols-2' : 'grid-cols-1'} gap-2.5`}>
              <button
                onClick={downloadVCard}
                style={{ backgroundColor: card.theme_color }}
                className="inline-flex items-center justify-center gap-2 text-white px-4 py-3.5 rounded-2xl text-sm font-semibold shadow-lg hover:opacity-95 active:scale-[0.99] transition"
              >
                <UserPlus className="w-4 h-4" /> Save Contact
              </button>

              {card.enable_lead_form && (
                <button
                  onClick={() => setShowExchange(true)}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl text-sm font-semibold border transition active:scale-[0.99] ${
                    isDark || isGlass
                      ? 'bg-zinc-900 border-zinc-700 text-white hover:bg-zinc-800'
                      : 'bg-zinc-50 border-zinc-200 text-zinc-900 hover:bg-zinc-100'
                  }`}
                >
                  <Repeat className="w-4 h-4" /> Exchange
                </button>
              )}
            </div>
          </div>

          {/* Quick-Tap Icon Grid (WhatsApp, Call, Socials, UPI, Location) */}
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
                      className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition hover:scale-[1.03] ${
                        isDark || isGlass
                          ? 'bg-zinc-900/90 border-zinc-800 hover:border-zinc-700'
                          : 'bg-zinc-50/90 border-zinc-200/70 hover:bg-zinc-100'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${item.color}`} />
                      <span className={`text-[11px] font-medium mt-1.5 truncate w-full text-center ${
                        isDark || isGlass ? 'text-zinc-300' : 'text-zinc-700'
                      }`}>
                        {item.label}
                      </span>
                    </a>
                  )
                })}
              </div>
            </div>
          )}

          {/* Custom Action Links (Menu, Catalogue, Google Review, Booking, Any URL) */}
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
                    style={item.highlight ? { backgroundColor: card.theme_color } : {}}
                    className={`flex items-center justify-between p-4 rounded-2xl font-semibold text-sm transition hover:scale-[1.01] ${
                      item.highlight
                        ? 'text-white shadow-md'
                        : isDark || isGlass
                        ? 'bg-zinc-900 border border-zinc-800 text-white hover:border-zinc-700'
                        : 'bg-zinc-50 border border-zinc-200/80 text-zinc-900 hover:bg-zinc-100'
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

          {/* Products & Services Showcase */}
          {services.length > 0 && (
            <div className="px-6 mt-6">
              <h2 className="text-[11px] font-bold uppercase tracking-wider opacity-50 mb-2.5">Featured Offerings</h2>
              <div className="space-y-2">
                {services.map((srv, idx) => (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-2xl border ${
                      isDark || isGlass ? 'bg-zinc-900/90 border-zinc-800' : 'bg-zinc-50 border-zinc-200/80'
                    }`}
                  >
                    <div className="flex justify-between items-center gap-2">
                      <h3 className="font-semibold text-sm">{srv.title}</h3>
                      {srv.price && (
                        <span
                          style={{ backgroundColor: card.theme_color }}
                          className="text-white text-xs font-bold px-2.5 py-0.5 rounded-full shrink-0"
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
                    alt="Gallery"
                    className="h-32 w-full object-cover rounded-2xl border border-white/10"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Address & Hours Strip */}
          {(card.address || card.business_hours) && (
            <div className="px-6 mt-6 space-y-2">
              {card.address && (
                <div className={`flex items-start gap-2.5 p-3 rounded-xl text-xs ${
                  isDark || isGlass ? 'bg-zinc-900/70 text-zinc-400' : 'bg-zinc-50 text-zinc-600'
                }`}>
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5 opacity-70" />
                  <span>{card.address}</span>
                </div>
              )}
              {card.business_hours && (
                <div className={`flex items-center gap-2.5 p-3 rounded-xl text-xs ${
                  isDark || isGlass ? 'bg-zinc-900/70 text-zinc-400' : 'bg-zinc-50 text-zinc-600'
                }`}>
                  <Clock className="w-4 h-4 shrink-0 opacity-70" />
                  <span>{card.business_hours}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Minimal Footer */}
        <div className="py-6 text-center">
          <span className="text-[11px] opacity-40 font-medium tracking-wide">Smart Digital Profile</span>
        </div>
      </div>

      {/* Exchange Contact Modal (Only opens when visitor clicks "Exchange") */}
      {showExchange && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-4 z-50">
          <div className="bg-white text-zinc-900 rounded-3xl max-w-sm w-full p-6 relative shadow-2xl">
            <button
              onClick={() => setShowExchange(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-zinc-100 text-zinc-500 hover:text-zinc-900"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-bold text-lg">Share Your Contact</h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Send your number directly to {card.full_name}
            </p>

            {leadSent ? (
              <div className="py-8 text-center text-emerald-600 font-semibold text-sm flex flex-col items-center gap-2">
                <CheckCircle2 className="w-8 h-8" />
                <span>Contact shared with {card.full_name}!</span>
              </div>
            ) : (
              <form onSubmit={handleExchangeSubmit} className="mt-4 space-y-3">
                <input
                  required
                  placeholder="Your Name *"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                />
                <input
                  required
                  placeholder="Phone / WhatsApp Number *"
                  value={leadPhone}
                  onChange={(e) => setLeadPhone(e.target.value)}
                  className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                />
                <input
                  placeholder="Company or Note (Optional)"
                  value={leadMsg}
                  onChange={(e) => setLeadMsg(e.target.value)}
                  className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sendingLead}
                  style={{ backgroundColor: card.theme_color }}
                  className="w-full rounded-xl py-3 text-sm font-semibold text-white shadow-md hover:opacity-95"
                >
                  {sendingLead ? 'Sharing...' : 'Share Contact'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
