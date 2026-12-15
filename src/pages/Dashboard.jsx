import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { QRCodeCanvas } from 'qrcode.react'
import {
  Plus, ExternalLink, Download, Edit, Trash2, LogOut,
  Eye, Copy, Check, QrCode, Search, X, Files, Zap
} from 'lucide-react'
import { supabase } from '../supabaseClient'

const CACHE_KEY = 'mrcards_dashboard_cards_v1'

export default function Dashboard() {
  const [cards, setCards] = useState(() => {
    try {
      const cached = localStorage.getItem(CACHE_KEY)
      return cached ? JSON.parse(cached) : []
    } catch {
      return []
    }
  })
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(cards.length === 0)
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

    const list = data || []
    setCards(list)
    setLoading(false)
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(list))
    } catch {}
  }

  const downloadQR = (slug) => {
    const canvas = document.getElementById('modal-hd-qr')
    if (!canvas) return
    const link = document.createElement('a')
    link.href = canvas.toDataURL('image/png')
    link.download = `mrcards-${slug}-qr.png`
    link.click()
  }

  const copyLink = (id, url) => {
    navigator.clipboard.writeText(url)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 1800)
  }

  const duplicateCard = async (card) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { id, created_at, views_count, ...rest } = card
    const newSlug = `${card.slug}-${Math.floor(100 + Math.random() * 900)}`
    const { data, error } = await supabase
      .from('cards')
      .insert([{ ...rest, slug: newSlug, full_name: `${card.full_name} (Copy)`, seller_id: user.id }])
      .select()
      .single()

    if (!error && data) {
      const updated = [data, ...cards]
      setCards(updated)
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(updated)) } catch {}
    }
  }

  const deleteCard = async (id, slug) => {
    if (!confirm('Delete this Mrcards profile permanently?')) return
    const updated = cards.filter((c) => c.id !== id)
    setCards(updated)
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(updated))
      localStorage.removeItem(`mrcards_profile_${slug}`)
    } catch {}
    await supabase.from('cards').delete().eq('id', id)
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
      <header className="bg-zinc-950 text-white px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white text-zinc-950 flex items-center justify-center font-black text-lg">M</div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold leading-none">Mrcards</h1>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-zinc-300">
                Seller Studio
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">Instant digital profiles & dynamic QR codes</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/create"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-zinc-950 hover:bg-zinc-200 transition shadow-sm"
          >
            <Plus className="w-4 h-4" /> New Customer Card
          </Link>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 px-3 py-2.5 text-xs text-zinc-400 hover:text-white hover:border-zinc-700"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-5 sm:p-6">
        {/* Fast Quick-Start Templates Bar */}
        <div className="mb-5 bg-white p-3.5 rounded-2xl border border-zinc-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-700">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>Quick Launch:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: '🍽️ Restaurant / Cafe', preset: 'cafe' },
              { label: '🩺 Doctor / Clinic', preset: 'clinic' },
              { label: '💼 Founder / Business', preset: 'founder' },
              { label: '✨ Blank Card', preset: '' },
            ].map((item) => (
              <Link
                key={item.label}
                to={item.preset ? `/create?preset=${item.preset}` : '/create'}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-950 hover:text-white text-zinc-800 transition"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Metrics + Search */}
        <div className="mb-6 grid sm:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-zinc-200">
            <p className="text-[11px] text-zinc-500 uppercase font-bold">Total Profiles</p>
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
          <div className="grid md:grid-cols-2 gap-4">
            {[1, 2].map((n) => (
              <div key={n} className="h-32 bg-white rounded-2xl border border-zinc-200 animate-pulse" />
            ))}
          </div>
        ) : filteredCards.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-zinc-300">
            <p className="text-zinc-700 font-semibold text-sm">No Mrcards profiles found</p>
            <Link to="/create" className="mt-2 inline-block text-xs font-bold text-zinc-950 underline">
              + Create your first customer card
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredCards.map((card) => {
              const liveUrl = `${window.location.origin}/c/${card.slug}`
              return (
                <div key={card.id} className="bg-white rounded-2xl border border-zinc-200 p-5 flex items-center justify-between gap-4 hover:shadow-sm transition">
                  <div className="flex items-start gap-3.5 min-w-0 w-full">
                    {card.avatar_url ? (
                      <img src={card.avatar_url} alt={card.full_name} className="w-12 h-12 rounded-full object-cover border shrink-0" />
                    ) : (
                      <div style={{ backgroundColor: card.theme_color || '#18181b' }} className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold shrink-0">
                        {(card.full_name || 'M').charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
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
                        <button onClick={() => copyLink(card.id, liveUrl)} className="text-zinc-400 hover:text-zinc-900" title="Copy NFC Link">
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
                          title="Duplicate Card"
                        >
                          <Files className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteCard(card.id, card.slug)}
                          className="inline-flex items-center gap-1 text-xs bg-red-50 text-red-600 hover:bg-red-100 px-2.5 py-1.5 rounded-lg ml-auto"
                          title="Delete Card"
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
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Mrcards Dynamic QR</span>
            <h3 className="font-bold text-lg text-zinc-950 mt-0.5">{qrModalCard.full_name}</h3>
            <p className="text-xs text-zinc-500">Updates automatically when profile is edited</p>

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
                onClick={() => setQrColor(qrModalCard.theme_color || '#3b82f6')}
                className={`px-3 py-1 rounded-full text-xs font-medium border ${qrColor === (qrModalCard.theme_color || '#3b82f6') ? 'border-zinc-950 bg-zinc-950 text-white' : 'border-zinc-300'}`}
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
