import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  Phone, Mail, Globe, MessageCircle, UserPlus, Instagram, Linkedin,
  Youtube, Facebook, IndianRupee, MapPin, ExternalLink, Share2, Clock,
  Send, CheckCircle2, Utensils, Star, Calendar, FileText, PlayCircle, ShoppingBag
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

  const handleEnquirySubmit = async (e) => {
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
  }

  const shareCard = () => {
    if (navigator.share) {
      navigator.share({ title: card.full_name, url: window.location.href })
    } else {
      navigator.clipboard.writeText(window.location.href)
      alert('Profile link copied to clipboard!')
    }
  }

  if (notFound) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Digital profile not found.</div>
  }
  if (!card) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading profile...</div>
  }

  const isDark = card.template === 'dark'
  const isGlass = card.template === 'glass'
  const customLinks = Array.isArray(card.custom_links) ? card.custom_links : []
  const services = Array.isArray(card.services) ? card.services : []
  const gallery = Array.isArray(card.gallery) ? card.gallery : []

  return (
    <div
      style={isGlass ? { background: `linear-gradient(135deg, ${card.theme_color}, #090d16)` } : {}}
      className={`min-h-screen flex items-center justify-center p-0 sm:p-4 ${
        isDark ? 'bg-zinc-950' : isGlass ? '' : 'bg-slate-100'
      }`}
    >
      <div
        className={`w-full max-w-md sm:rounded-3xl shadow-2xl overflow-hidden ${
          isDark ? 'bg-zinc-900 text-white border border-zinc-800' : 'bg-white text-slate-900'
        }`}
      >
        {/* Cover Banner + Logo + Share */}
        <div style={{ backgroundColor: card.theme_color }} className="h-44 relative overflow-hidden">
          {card.banner_url && !bannerFailed && (
            <img
              src={card.banner_url}
              alt="Cover banner"
              onError={() => setBannerFailed(true)}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />

          {card.logo_url && !logoFailed && (
            <img
              src={card.logo_url}
              alt="Brand logo"
              onError={() => setLogoFailed(true)}
              className="absolute top-3.5 left-3.5 h-10 w-auto max-w-[130px] object-contain bg-white/95 rounded-lg px-2 py-1 shadow-md"
            />
          )}

          <button
            onClick={shareCard}
            className="absolute top-3.5 right-3.5 p-2.5 rounded-full bg-black/45 text-white hover:bg-black/70 backdrop-blur-sm"
            aria-label="Share profile"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Photo & Identity */}
        <div className="px-6 pb-6 text-center -mt-14 relative z-10">
          {card.avatar_url && !avatarFailed ? (
            <img
              src={card.avatar_url}
              alt={card.full_name}
              onError={() => setAvatarFailed(true)}
              className="w-28 h-28 mx-auto rounded-full object-cover border-4 border-white shadow-lg bg-white"
            />
          ) : (
            <div
              style={{ backgroundColor: card.theme_color }}
              className="w-28 h-28 mx-auto rounded-full border-4 border-white shadow-lg flex items-center justify-center text-4xl font-bold text-white"
            >
              {card.full_name.charAt(0)}
            </div>
          )}

          <h1 className="mt-3 text-2xl font-bold tracking-tight">{card.full_name}</h1>
          {card.job_title && (
            <p className={`text-sm font-medium mt-0.5 ${isDark ? 'text-zinc-300' : 'text-slate-600'}`}>
              {card.job_title}
            </p>
          )}
          {card.company && (
            <p className={`text-xs font-semibold uppercase tracking-wider mt-1 ${isDark ? 'text-zinc-400' : 'text-slate-400'}`}>
              {card.company}
            </p>
          )}
          {card.bio && (
            <p className={`mt-3 text-sm leading-relaxed ${isDark ? 'text-zinc-300' : 'text-slate-600'}`}>
              {card.bio}
            </p>
          )}

          {/* Save Contact + Quick WhatsApp */}
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button
              onClick={downloadVCard}
              style={{ backgroundColor: card.theme_color }}
              className="inline-flex items-center justify-center gap-2 text-white px-4 py-3 rounded-xl text-sm font-semibold shadow-md hover:opacity-95 transition"
            >
              <UserPlus className="w-4 h-4" /> Save Contact
            </button>
            {card.whatsapp ? (
              <a
                href={`https://wa.me/${card.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-emerald-600 text-white px-4 py-3 rounded-xl text-sm font-semibold shadow-md hover:bg-emerald-700 transition"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
            ) : card.phone ? (
              <a
                href={`tel:${card.phone}`}
                className="inline-flex items-center justify-center gap-2 bg-slate-800 text-white px-4 py-3 rounded-xl text-sm font-semibold shadow-md"
              >
                <Phone className="w-4 h-4" /> Call Now
              </a>
            ) : null}
          </div>
        </div>

        {/* Custom Action Links (Menu, WhatsApp, Reviews, Booking, Any URL) */}
        <div className="px-6 pb-8 space-y-2.5">
          {customLinks.map((item, idx) => {
            const IconComp = ICON_MAP[item.icon] || Globe
            return (
              <a
                key={idx}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                style={item.highlight ? { backgroundColor: card.theme_color } : {}}
                className={`flex items-center justify-between p-3.5 rounded-xl font-semibold text-sm transition ${
                  item.highlight
                    ? 'text-white shadow-md hover:opacity-95'
                    : isDark
                    ? 'bg-zinc-800 hover:bg-zinc-750 text-white border border-zinc-700'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-900 border border-slate-200/80'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <IconComp className="w-5 h-5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </div>
                <ExternalLink className="w-4 h-4 shrink-0 opacity-70" />
              </a>
            )
          })}

          {card.phone && (
            <a href={`tel:${card.phone}`} className={`flex items-center gap-3 p-3.5 rounded-xl text-sm font-medium ${isDark ? 'bg-zinc-800' : 'bg-slate-50 hover:bg-slate-100'}`}>
              <Phone className="w-5 h-5 shrink-0 opacity-75" />
              <span>{card.phone}</span>
            </a>
          )}

          {card.email && (
            <a href={`mailto:${card.email}`} className={`flex items-center gap-3 p-3.5 rounded-xl text-sm font-medium ${isDark ? 'bg-zinc-800' : 'bg-slate-50 hover:bg-slate-100'}`}>
              <Mail className="w-5 h-5 shrink-0 opacity-75" />
              <span className="truncate">{card.email}</span>
            </a>
          )}

          {card.website && (
            <a href={card.website} target="_blank" rel="noreferrer" className={`flex items-center gap-3 p-3.5 rounded-xl text-sm font-medium ${isDark ? 'bg-zinc-800' : 'bg-slate-50 hover:bg-slate-100'}`}>
              <Globe className="w-5 h-5 shrink-0 opacity-75" />
              <span className="truncate">{card.website.replace(/^https?:\/\//, '')}</span>
            </a>
          )}

          {(card.address || card.maps_url) && (
            <a
              href={card.maps_url || `https://maps.google.com/?q=${encodeURIComponent(card.address)}`}
              target="_blank"
              rel="noreferrer"
              className={`flex items-center gap-3 p-3.5 rounded-xl text-sm font-medium ${isDark ? 'bg-zinc-800' : 'bg-slate-50 hover:bg-slate-100'}`}
            >
              <MapPin className="w-5 h-5 shrink-0 opacity-75" />
              <span>{card.address || 'View Location on Google Maps'}</span>
            </a>
          )}

          {card.business_hours && (
            <div className={`flex items-center gap-3 p-3.5 rounded-xl text-xs font-medium ${isDark ? 'bg-zinc-800/60 text-zinc-300' : 'bg-slate-50 text-slate-600'}`}>
              <Clock className="w-4 h-4 shrink-0 opacity-75" />
              <span>{card.business_hours}</span>
            </div>
          )}

          {card.upi_id && (
            <a
              href={`upi://pay?pa=${card.upi_id}&pn=${encodeURIComponent(card.full_name)}`}
              className="flex items-center gap-3 p-3.5 rounded-xl bg-blue-500/15 text-blue-600 font-semibold text-sm"
            >
              <IndianRupee className="w-5 h-5 shrink-0" />
              <span>Pay via UPI ({card.upi_id})</span>
            </a>
          )}

          {/* Products & Services Section */}
          {services.length > 0 && (
            <div className="pt-4">
              <h2 className="text-xs font-bold uppercase tracking-wider opacity-60 mb-2.5">Products & Services</h2>
              <div className="space-y-2.5">
                {services.map((srv, idx) => (
                  <div key={idx} className={`p-3.5 rounded-xl border ${isDark ? 'bg-zinc-800/80 border-zinc-700' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-semibold text-sm">{srv.title}</h3>
                      {srv.price && (
                        <span style={{ backgroundColor: card.theme_color }} className="text-white text-xs font-bold px-2.5 py-0.5 rounded-full shrink-0">
                          {srv.price}
                        </span>
                      )}
                    </div>
                    {srv.desc && <p className="text-xs opacity-75 mt-1">{srv.desc}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Photo Gallery */}
          {gallery.length > 0 && (
            <div className="pt-4">
              <h2 className="text-xs font-bold uppercase tracking-wider opacity-60 mb-2.5">Gallery</h2>
              <div className="grid grid-cols-2 gap-2">
                {gallery.map((img, i) => (
                  <img key={i} src={img} alt="Gallery" className="h-32 w-full object-cover rounded-xl border border-slate-200/20" />
                ))}
              </div>
            </div>
          )}

          {/* Social Icons Row */}
          {(card.instagram || card.linkedin || card.youtube || card.facebook) && (
            <div className="flex justify-center gap-3 pt-4">
              {card.instagram && (
                <a href={card.instagram} target="_blank" rel="noreferrer" className={`p-3 rounded-full ${isDark ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-slate-100 hover:bg-slate-200'}`}>
                  <Instagram className="w-5 h-5" />
                </a>
              )}
              {card.linkedin && (
                <a href={card.linkedin} target="_blank" rel="noreferrer" className={`p-3 rounded-full ${isDark ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-slate-100 hover:bg-slate-200'}`}>
                  <Linkedin className="w-5 h-5" />
                </a>
              )}
              {card.youtube && (
                <a href={card.youtube} target="_blank" rel="noreferrer" className={`p-3 rounded-full ${isDark ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-slate-100 hover:bg-slate-200'}`}>
                  <Youtube className="w-5 h-5" />
                </a>
              )}
              {card.facebook && (
                <a href={card.facebook} target="_blank" rel="noreferrer" className={`p-3 rounded-full ${isDark ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-slate-100 hover:bg-slate-200'}`}>
                  <Facebook className="w-5 h-5" />
                </a>
              )}
            </div>
          )}

          {/* Visitor Enquiry Form */}
          {card.enable_lead_form && (
            <div className={`mt-6 p-4 rounded-2xl border ${isDark ? 'bg-zinc-800/60 border-zinc-700' : 'bg-slate-50 border-slate-200'}`}>
              <h2 className="text-sm font-bold mb-1">Connect / Send Enquiry</h2>
              <p className="text-xs opacity-70 mb-3">Share your details and {card.full_name} will reach out.</p>
              {leadSent ? (
                <div className="flex items-center gap-2 text-emerald-500 text-sm font-medium py-2">
                  <CheckCircle2 className="w-5 h-5" /> Enquiry sent!
                </div>
              ) : (
                <form onSubmit={handleEnquirySubmit} className="space-y-2.5">
                  <input
                    required
                    placeholder="Your Name"
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    className={`w-full rounded-lg border px-3 py-2 text-xs ${isDark ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-300'}`}
                  />
                  <input
                    required
                    placeholder="Your Phone / WhatsApp"
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    className={`w-full rounded-lg border px-3 py-2 text-xs ${isDark ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-300'}`}
                  />
                  <textarea
                    rows={2}
                    placeholder="Message (Optional)"
                    value={leadMsg}
                    onChange={(e) => setLeadMsg(e.target.value)}
                    className={`w-full rounded-lg border px-3 py-2 text-xs ${isDark ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-300'}`}
                  />
                  <button
                    type="submit"
                    disabled={sendingLead}
                    style={{ backgroundColor: card.theme_color }}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-semibold text-white"
                  >
                    <Send className="w-3.5 h-3.5" /> {sendingLead ? 'Sending...' : 'Send Details'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
