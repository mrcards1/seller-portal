import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Phone, Mail, Globe, MessageCircle, UserPlus, Instagram, Linkedin, IndianRupee } from 'lucide-react'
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
        else setCard(data)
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

  if (notFound) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Digital card not found.</div>
  }
  if (!card) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading card...</div>
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden">
        <div style={{ backgroundColor: card.theme_color }} className="p-8 text-white text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-white/20 flex items-center justify-center text-3xl font-bold">
            {card.full_name.charAt(0)}
          </div>
          <h1 className="mt-4 text-2xl font-bold">{card.full_name}</h1>
          {card.job_title && <p className="text-sm opacity-90 mt-1">{card.job_title}</p>}
          {card.company && <p className="text-xs opacity-75 mt-0.5">{card.company}</p>}

          <button
            onClick={downloadVCard}
            className="mt-5 inline-flex items-center gap-2 bg-white text-slate-900 px-5 py-2.5 rounded-full text-sm font-semibold shadow hover:bg-slate-100"
          >
            <UserPlus className="w-4 h-4" /> Save Contact
          </button>
        </div>

        <div className="p-6 space-y-3">
          {card.phone && (
            <a href={`tel:${card.phone}`} className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100">
              <Phone className="w-5 h-5 text-slate-700" />
              <span className="text-sm font-medium">{card.phone}</span>
            </a>
          )}
          {card.whatsapp && (
            <a href={`https://wa.me/${card.whatsapp}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3.5 rounded-xl bg-green-50 text-green-800 hover:bg-green-100">
              <MessageCircle className="w-5 h-5" />
              <span className="text-sm font-medium">Chat on WhatsApp</span>
            </a>
          )}
          {card.email && (
            <a href={`mailto:${card.email}`} className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100">
              <Mail className="w-5 h-5 text-slate-700" />
              <span className="text-sm font-medium">{card.email}</span>
            </a>
          )}
          {card.website && (
            <a href={card.website} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100">
              <Globe className="w-5 h-5 text-slate-700" />
              <span className="text-sm font-medium">Visit Website</span>
            </a>
          )}
          {card.upi_id && (
            <a href={`upi://pay?pa=${card.upi_id}&pn=${encodeURIComponent(card.full_name)}`} className="flex items-center gap-3 p-3.5 rounded-xl bg-blue-50 text-blue-800 hover:bg-blue-100">
              <IndianRupee className="w-5 h-5" />
              <span className="text-sm font-medium">Pay via UPI ({card.upi_id})</span>
            </a>
          )}
          <div className="flex justify-center gap-4 pt-3">
            {card.instagram && (
              <a href={card.instagram} target="_blank" rel="noreferrer" className="p-3 rounded-full bg-slate-100 hover:bg-slate-200">
                <Instagram className="w-5 h-5" />
              </a>
            )}
            {card.linkedin && (
              <a href={card.linkedin} target="_blank" rel="noreferrer" className="p-3 rounded-full bg-slate-100 hover:bg-slate-200">
                <Linkedin className="w-5 h-5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
