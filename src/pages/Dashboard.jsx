import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { QRCodeCanvas } from 'qrcode.react'
import {
  Plus, ExternalLink, Download, Edit, Trash2, LogOut,
  Eye, Copy, Check, QrCode, Search, MessageSquare, X
} from 'lucide-react'
import { supabase } from '../supabaseClient'

export default function Dashboard() {
  const [cards, setCards] = useState([])
  const [enquiries, setEnquiries] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [copiedId, setCopiedId] = useState(null)
  const [qrModalCard, setQrModalCard] = useState(null)
  const [qrColor, setQrColor] = useState('#000000')
  const [showLeads, setShowLeads] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return navigate('/login')

    const [{ data: cardsData }, { data: leadsData }] = await Promise.all([
      supabase.from('cards').select('*').order('created_at', { ascending: false }),
      supabase.from('enquiries').select('*, cards(full_name, slug)').order('created_at', { ascending: false }),
    ])

    setCards(cardsData || [])
    setEnquiries(leadsData || [])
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

  const deleteCard = async (id) => {
    if (!confirm('Delete this client card permanently?')) return
    await supabase.from('cards').delete().eq('id', id)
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
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Seller Portal</h1>
          <p className="text-xs text-slate-500">Create digital profiles & instant dynamic QR codes</p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowLeads(!showLeads)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <MessageSquare className="w-4 h-4" />
            Enquiries ({enquiries.length})
          </button>
          <Link
            to="/create"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="w-4 h-4" /> New Customer Card
          </Link>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        {/* Metrics + Search */}
        <div className="mb-6 grid sm:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <p className="text-xs text-slate-500 uppercase font-semibold">Total Client Cards</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{cards.length}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <p className="text-xs text-slate-500 uppercase font-semibold">Total Profile Scans / Taps</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{totalViews}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search client or slug..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-slate-400"
              />
            </div>
          </div>
        </div>

        {/* Enquiries Drawer */}
        {showLeads && (
          <div className="mb-6 bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-bold text-slate-900">Captured Visitor Enquiries</h2>
              <button onClick={() => setShowLeads(false)} className="text-xs text-slate-500 hover:text-slate-900">Close</button>
            </div>
            {enquiries.length === 0 ? (
              <p className="text-sm text-slate-500">No visitor enquiries submitted yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {enquiries.map((lead) => (
                  <div key={lead.id} className="py-3 flex flex-wrap justify-between gap-2 text-sm">
                    <div>
                      <span className="font-semibold text-slate-900">{lead.visitor_name}</span> •{' '}
                      <a href={`tel:${lead.visitor_phone}`} className="text-blue-600 font-medium">{lead.visitor_phone}</a>
                      {lead.message && <p className="text-xs text-slate-500 mt-0.5">{lead.message}</p>}
                    </div>
                    <span className="text-xs bg-slate-100 px-2.5 py-1 rounded-full self-center">
                      Card: {lead.cards?.full_name}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Cards Grid */}
        {loading ? (
          <p className="text-slate-500">Loading profiles...</p>
        ) : filteredCards.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-dashed border-slate-300">
            <p className="text-slate-600 font-medium">No customer profiles found</p>
            <Link to="/create" className="mt-3 inline-block text-sm font-semibold text-blue-600 hover:underline">
              + Create a customer card in 1 minute
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredCards.map((card) => {
              const liveUrl = `${window.location.origin}/c/${card.slug}`
              return (
                <div key={card.id} className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between gap-4 hover:shadow-sm transition">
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
                        <h2 className="font-bold text-slate-900 truncate">{card.full_name}</h2>
                        <span className="inline-flex items-center gap-1 text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full shrink-0">
                          <Eye className="w-3 h-3" /> {card.views_count || 0}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate">
                        {card.job_title} {card.company ? `• ${card.company}` : ''}
                      </p>

                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className="text-xs font-mono text-blue-600 truncate">/c/{card.slug}</span>
                        <button onClick={() => copyLink(card.id, liveUrl)} className="text-slate-400 hover:text-slate-700" title="Copy full URL">
                          {copiedId === card.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5 mt-3">
                        <button
                          onClick={() => { setQrModalCard(card); setQrColor('#000000') }}
                          className="inline-flex items-center gap-1 text-xs bg-slate-900 text-white px-2.5 py-1.5 rounded-md font-medium hover:bg-slate-800"
                        >
                          <QrCode className="w-3.5 h-3.5" /> Get QR
                        </button>
                        <a
                          href={`/c/${card.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-md font-medium"
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> View
                        </a>
                        <Link
                          to={`/edit/${card.id}`}
                          className="inline-flex items-center gap-1 text-xs bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-md font-medium"
                        >
                          <Edit className="w-3.5 h-3.5" /> Edit
                        </Link>
                        <button
                          onClick={() => deleteCard(card.id)}
                          className="inline-flex items-center gap-1 text-xs bg-red-50 text-red-600 hover:bg-red-100 px-2 py-1.5 rounded-md"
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

      {/* Instant QR Generator Modal */}
      {qrModalCard && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center relative shadow-2xl">
            <button onClick={() => setQrModalCard(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-lg text-slate-900">{qrModalCard.full_name}</h3>
            <p className="text-xs text-slate-500 mt-0.5">Dynamic QR Code • Always updates live</p>

            <div className="my-5 p-4 bg-white border border-slate-200 rounded-2xl inline-block shadow-xs">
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
                className={`px-3 py-1 rounded-full text-xs font-medium border ${qrColor === '#000000' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300'}`}
              >
                Classic Black
              </button>
              <button
                onClick={() => setQrColor(qrModalCard.theme_color)}
                className={`px-3 py-1 rounded-full text-xs font-medium border ${qrColor === qrModalCard.theme_color ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300'}`}
              >
                Brand Color
              </button>
            </div>

            <button
              onClick={() => downloadQR(qrModalCard.slug)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <Download className="w-4 h-4" /> Download Print-Ready PNG
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
