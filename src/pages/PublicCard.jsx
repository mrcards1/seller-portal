import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  Phone, Mail, Globe, MessageCircle, UserPlus,
  Instagram, Linkedin, IndianRupee, MapPin, ExternalLink, Share2
} from 'lucide-react'
import { supabase } from '../supabaseClient'

export default function PublicCard() {
  const { slug } = useParams()
  const [card, setCard] = useState(null)
  const [notFound, setNotFound] = useState(false)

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
      alert('Card link copied!')
    }
  }

  if (notFound) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Digital card not found.</div>
  }
  if (!card) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading profile...</div>
  }

  const isDark = card.template === 'dark'
  const isGlass = card.template === 'glass'

  return (
    <div
      style={isGlass ? { background: `linear-gradient(135deg, ${card.theme_color}, #0f172a)` } : {}}
      className={`min-h-screen flex items-center justify-center p-4 ${
        isDark ? 'bg-zinc-950' : isGlass ? '' : 'bg-slate-100'
      }`}
    >
      <div
        className={`w-full max-w-md rounded-3xl shadow-2xl overflow-hidden ${
          isDark ? 'bg-zinc-900 text-white border border-zinc-800' : 'bg-white text-slate-900'
        }`}
      >
        {/* Cover Banner or Solid Header */}
        <div
          style={{
            backgroundColor: card.theme_color,
            backgroundImage: card.banner_url ? `url(${card.banner_url})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
          className="h-36 relative"
        >
          <button
            onClick={shareCard}
            className="absolute top-3 right-3 p-2 rounded-full bg-black/40 text-white hover:bg-black/60 backdrop-blur-sm"
            aria-label="Share card"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>

        {/* Avatar & Identity */}
        <div className="px-6 pb-6 text-center -mt-12 relative">
          {card.avatar_url ? (
            <img
              src={card.avatar_url}
              alt={card.full_name}
              className="w-24 h-24 mx-auto rounded-full object-cover border-4 border-white shadow-md bg-white"
            />
          ) : (
            <div
              style={{ backgroundColor: card.theme_color }}
              className="w-24 h-24 mx-auto rounded-full border-4 border-white shadow-md flex items-center justify-center text-3xl font-bold text-white"
            >
              {card.full_name.charAt(0)}
            </div>
          )}

          <h1 className="mt-3 text-2xl font-bold">{card.full_name}</h1>
          {card.job_title && (
            <p className={`text-sm font-medium mt-0.5 ${isDark ? 'text-zinc-300' : 'text-slate-600'}`}>
              {card.job_title}
            </p>
          )}
          {card.company && (
            <p className={`text-xs mt-0.5 ${isDark ? 'text-zinc-400' : 'text-slate-400'}`}>
              {card.company}
            </p>
          )}
          {card.bio && (
            <p className={`mt-3 text-xs leading-relaxed ${isDark ? 'text-zinc-300' : 'text-slate-600'}`}>
              {card.bio}
            </p>
          )}

          {/* Primary Save Contact CTA */}
          <button
            onClick={downloadVCard}
            style={{ backgroundColor: card.theme_color }}
            className="mt-5 w-full inline-flex items-center justify-center gap-2 text-white px-5 py-3 rounded-xl text-sm font-semibold shadow-lg hover:opacity-95 transition"
          >
            <UserPlus className="w-4 h-4" /> Save Contact to Phone
          </button>
        </div>

        {/* Action Links */}
        <div className="px-6 pb-8 space-y-2.5">
          {card.custom_cta_label && card.custom_cta_url && (
            <a
              href={card.custom_cta_url}
              target="_blank"
              rel="noreferrer"
              className={`flex items-center justify-between p-3.5 rounded-xl font-semibold text-sm border ${
                isDark ? 'bg-zinc-800/80 border-zinc-700 text-white' : 'bg-slate-900 text-white border-slate-900'
              }`}
            >
              <span>{card.custom_cta_label}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          )}

          {card.whatsapp && (
            <a
              href={`https://wa.me/${card.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 p-3.5 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-medium text-sm hover:opacity-90"
            >
              <MessageCircle className="w-5 h-5 shrink-0" />
              <span>Chat on WhatsApp</span>
            </a>
          )}

          {card.phone && (
            <a
              href={`tel:${card.phone}`}
              className={`flex items-center gap-3 p-3.5 rounded-xl text-sm font-medium ${
                isDark ? 'bg-zinc-800 hover:bg-zinc-750' : 'bg-slate-50 hover:bg-slate-100'
              }`}
            >
              <Phone className="w-5 h-5 shrink-0" />
              <span>{card.phone}</span>
            </a>
          )}

          {card.email && (
            <a
              href={`mailto:${card.email}`}
              className={`flex items-center gap-3 p-3.5 rounded-xl text-sm font-medium ${
                isDark ? 'bg-zinc-800 hover:bg-zinc-750' : 'bg-slate-50 hover:bg-slate-100'
              }`}
            >
              <Mail className="w-5 h-5 shrink-0" />
              <span>{card.email}</span>
            </a>
          )}

          {card.website && (
            <a
              href={card.website}
              target="_blank"
              rel="noreferrer"
              className={`flex items-center gap-3 p-3.5 rounded-xl text-sm font-medium ${
                isDark ? 'bg-zinc-800 hover:bg-zinc-750' : 'bg-slate-50 hover:bg-slate-100'
              }`}
            >
              <Globe className="w-5 h-5 shrink-0" />
              <span>Visit Website</span>
            </a>
          )}

          {card.maps_url && (
            <a
              href={card.maps_url}
              target="_blank"
              rel="noreferrer"
              className={`flex items-center gap-3 p-3.5 rounded-xl text-sm font-medium ${
                isDark ? 'bg-zinc-800 hover:bg-zinc-750' : 'bg-slate-50 hover:bg-slate-100'
              }`}
            >
              <MapPin className="w-5 h-5 shrink-0" />
              <span>Open Location on Google Maps</span>
            </a>
          )}

          {card.upi_id && (
            <a
              href={`upi://pay?pa=${card.upi_id}&pn=${encodeURIComponent(card.full_name)}`}
              className="flex items-center gap-3 p-3.5 rounded-xl bg-blue-500/15 text-blue-600 font-medium text-sm hover:opacity-90"
            >
              <IndianRupee className="w-5 h-5 shrink-0" />
              <span>Pay via UPI ({card.upi_id})</span>
            </a>
          )}

          {(card.instagram || card.linkedin) && (
            <div className="flex justify-center gap-4 pt-3">
              {card.instagram && (
                <a
                  href={card.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className={`p-3 rounded-full ${isDark ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-slate-100 hover:bg-slate-200'}`}
                >
                  <Instagram className="w-5 h-5" />
                </a>
              )}
              {card.linkedin && (
                <a
                  href={card.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className={`p-3 rounded-full ${isDark ? 'bg-zinc-800 hover:bg-zinc-700' : 'bg-slate-100 hover:bg-slate-200'}`}
                >
                  <Linkedin className="w-5 h-5" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
