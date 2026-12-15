import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { QRCodeCanvas } from 'qrcode.react'
import {
  Plus, ExternalLink, Download, Edit, Trash2, LogOut,
  Eye, Copy, Check, QrCode, Search, X, Files
} from 'lucide-react'
import { supabase } from '../supabaseClient'

export default function Dashboard() {
  const [cards, setCards] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [copiedId, setCopiedId] = useState(null)
  const [qrModalCard, setQrModalCard] = useState(null)
  const [qrColor, setQrColor] = useState('#000000')
  const navigate = useNavigate()

  useEffect(() => {
    loadCards()
  }, [])

  const loadCards = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return navigate('/login')

    const { data } = await supabase
      .from('cards')
      .select('*')
      .order('created_at', { ascending: false })

    setCards(data || [])
    setLoading(false)
  }

  const downloadQR = (slug) => {
    const canvas = document.getElementById('modal-hd-qr')
    if (!canvas) return
    const link = document.createElement('a')
    link.href = canvas.toDataURL('image/png')
    link.download = `${slug}-dynamic-qr.png`
    link.click()
  }

  const copyLink = (id, url) => {
    navigator.clipboard.writeText(url)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const duplicateCard = async (card) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { id, created_at, views_count, ...rest } = card
    const newSlug = `${card.slug}-copy-${Math.floor(100 + Math.random() * 900)}`
    const { data, error } = await supabase
      .from('cards')
      .insert([{ ...rest, slug: newSlug, full_name: `${card.full_name} (Copy)`, seller_id: user.id }])
      .select()
      .single()

    if (!error && data) {
      setCards([data, ...cards])
    }
  }

  const deleteCard = async (id, slug) => {
    if (!confirm('Delete this card permanently?')) return
    await supabase.from('cards').delete().eq('id', id)
    try {
      localStorage.removeItem(`vcard_cache_${slug}`)
    } catch {}
    setCards(cards.filter((c) => c.id !== id))
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const filteredCards = cards.filter((c) =>
    `${c.full_name} ${c.company || ''} ${c.slug}`.toLowerCase().includes(search.toLowerCase())
  )
  const totalViews = cards.reduce((sum, c) => sum + (c.views_count || 0), 0)

  return (
    <div className="min-h-screen bg-zinc-100">
      <header className="bg-zinc-950 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white text-zinc-950 flex items-center justify-center font-black">V</div>
          <div>
            <h1 className="text-base font-bold leading-none">Seller Studio</h1>
            <p className="text-[11px] text-zinc-400 mt-1">Manage digital cards & dynamic QR codes</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/create"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-zinc-200 transition"
          >
            <Plus className="w-4 h-4" /> Create Card
          </Link>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 px-3 py-2 text-xs text-zinc-400 hover:text-white hover:border-zinc-700"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        <div className="mb-6 grid sm:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-zinc-200">
            <p className="text-[11px] text-zinc-500 uppercase font-bold">Active Cards</p>
            <p className="text-2xl font-bold text-zinc-950 mt-1">{cards.length}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-zinc-200">
            <p className="text-[11px] text-zinc-500 uppercase font-bold">Total NFC / QR Taps</p>
            <p className="text-2xl font-bold text-zinc-950 mt-1">{totalViews}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-zinc-200 flex items-center">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search client or slug..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-zinc-200 focus:outline-none focus:border-zinc-400"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <p className="text-zinc-500 text-sm">Loading cards...</p>
        ) : filteredCards.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-zinc-300">
            <p className="text-zinc-700 font-semibold text-sm">No customer cards created yet</p>
            <Link to="/create" className="mt-2 inline-block text-xs font-bold text-zinc-950 underline">
              + Create your first card
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredCards.map((card) => {
              const liveUrl = `${window.location.origin}/c/${card.slug}`
              return (
                <div key={card.id} className="bg-white rounded-2xl border border-zinc-200 p-5 flex items-center justify-between gap-4 hover:shadow-sm transition">
                  <div className="flex items-start gap-3.5 min-w-0">
                    {card.avatar_url ? (
                      <img src={card.avatar_url} alt={card.full_name} className="w-12 h-12 rounded-full object-cover border shrink-0" />
                    ) : (
                      <div style={{ backgroundColor: card.theme_color }} className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold shrink-0">
                        {card.full_name.charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h2 className="font-bold text-zinc-950 truncate">{card.full_name}</h2>
                        <span className="inline-flex items-center gap-1 text-[11px] bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-full shrink-0">
                          <Eye className="w-3 h-3" /> {card.views_count || 0}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500 truncate">
                        {card.job_title} {card.company ? `• ${card.company}` : ''}
                      </p>

                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className="text-xs font-mono text-zinc-600 truncate">/c/{card.slug}</span>
                        <button onClick={() => copyLink(card.id, liveUrl)} className="text-zinc-400 hover:text-zinc-900" title="Copy NFC URL">
                          {copiedId === card.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5 mt-3">
                        <button
                          onClick={() => { setQrModalCard(card); setQrColor('#000000') }}
                          className="inline-flex items-center gap-1 text-xs bg-zinc-950 text-white px-3 py-1.5 rounded-lg font-medium hover:bg-zinc-800"
                        >
                          <QrCode className="w-3.5 h-3.5" /> QR Code
                        </button>
                        <a
                          href={`/c/${card.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs bg-zinc-100 hover:bg-zinc-200 px-2.5 py-1.5 rounded-lg font-medium"
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> Open
                        </a>
                        <Link
                          to={`/edit/${card.id}`}
                          className="inline-flex items-center gap-1 text-xs bg-zinc-100 hover:bg-zinc-200 px-2.5 py-1.5 rounded-lg font-medium"
                        >
                          <Edit className="w-3.5 h-3.5" /> Edit
                        </Link>
                        <button
                          onClick={() => duplicateCard(card)}
                          className="inline-flex items-center gap-1 text-xs bg-zinc-100 hover:bg-zinc-200 px-2.5 py-1.5 rounded-lg font-medium"
                          title="Clone card for team member"
                        >
                          <Files className="w-3.5 h-3.5" /> Clone
                        </button>
                        <button
                          onClick={() => deleteCard(card.id, card.slug)}
                          className="inline-flex items-center gap-1 text-xs bg-red-50 text-red-600 hover:bg-red-100 px-2.5 py-1.5 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>

      {qrModalCard && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center relative shadow-2xl">
            <button onClick={() => setQrModalCard(null)} className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-900">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-lg text-zinc-950">{qrModalCard.full_name}</h3>
            <p className="text-xs text-zinc-500 mt-0.5">Dynamic QR Code • Updates live</p>

            <div className="my-5 p-4 bg-white border border-zinc-200 rounded-2xl inline-block">
              <QRCodeCanvas
                id="modal-hd-qr"
                value={`${window.location.origin}/c/${qrModalCard.slug}`}
                size={240}
                fgColor={qrColor}
                bgColor="#ffffff"
                level="H"
                marginSize={3}
              />
            </div>

            <div className="flex justify-center gap-2 mb-4">
              <button
                onClick={() => setQrColor('#000000')}
                className={`px-3 py-1 rounded-full text-xs font-medium border ${qrColor === '#000000' ? 'border-zinc-950 bg-zinc-950 text-white' : 'border-zinc-300'}`}
              >
                Classic Black
              </button>
              <button
                onClick={() => setQrColor(qrModalCard.theme_color)}
                className={`px-3 py-1 rounded-full text-xs font-medium border ${qrColor === qrModalCard.theme_color ? 'border-zinc-950 bg-zinc-950 text-white' : 'border-zinc-300'}`}
              >
                Accent Color
              </button>
            </div>

            <button
              onClick={() => downloadQR(qrModalCard.slug)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 py-3 text-sm font-semibold text-white hover:bg-zinc-800"
            >
              <Download className="w-4 h-4" /> Download Print-Ready PNG
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
