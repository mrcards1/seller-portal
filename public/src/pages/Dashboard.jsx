import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { QRCodeCanvas } from 'qrcode.react'
import { Plus, ExternalLink, Download, Edit, Trash2, LogOut } from 'lucide-react'
import { supabase } from '../supabaseClient'

export default function Dashboard() {
  const [cards, setCards] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    checkUserAndLoadCards()
  }, [])

  const checkUserAndLoadCards = async () => {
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
    const canvas = document.getElementById(`qr-${slug}`)
    const url = canvas.toDataURL('image/png')
    const link = document.createElement('a')
    link.href = url
    link.download = `${slug}-dynamic-qr.png`
    link.click()
  }

  const deleteCard = async (id) => {
    if (!confirm('Delete this card?')) return
    await supabase.from('cards').delete().eq('id', id)
    setCards(cards.filter((c) => c.id !== id))
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Seller Dashboard</h1>
        <div className="flex items-center gap-3">
          <Link
            to="/create"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            <Plus className="w-4 h-4" /> Create Card
          </Link>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        <div className="mb-6 bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center">
          <div>
            <p className="text-sm text-slate-500">Total Active NFC / QR Cards</p>
            <p className="text-2xl font-bold text-slate-900">{cards.length}</p>
          </div>
          <p className="text-xs text-slate-400">
            Program NFC chips with the card URL below. Editing a card updates the chip & QR automatically.
          </p>
        </div>

        {loading ? (
          <p className="text-slate-500">Loading cards...</p>
        ) : cards.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-dashed border-slate-300">
            <p className="text-slate-600 font-medium">No digital cards created yet</p>
            <Link to="/create" className="mt-3 inline-block text-sm text-blue-600 hover:underline">
              + Create your first client card
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {cards.map((card) => {
              const liveUrl = `${window.location.origin}/c/${card.slug}`
              return (
                <div key={card.id} className="bg-white rounded-xl border border-slate-200 p-5 flex gap-4 justify-between">
                  <div className="space-y-1">
                    <h2 className="font-bold text-lg text-slate-900">{card.full_name}</h2>
                    <p className="text-sm text-slate-500">{card.job_title} {card.company ? `• ${card.company}` : ''}</p>
                    <p className="text-xs font-mono text-blue-600 break-all pt-1">{liveUrl}</p>

                    <div className="flex flex-wrap gap-2 pt-3">
                      <a
                        href={`/c/${card.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-md font-medium"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Open Card
                      </a>
                      <Link
                        to={`/edit/${card.id}`}
                        className="inline-flex items-center gap-1 text-xs bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-md font-medium"
                      >
                        <Edit className="w-3.5 h-3.5" /> Edit
                      </Link>
                      <button
                        onClick={() => deleteCard(card.id)}
                        className="inline-flex items-center gap-1 text-xs bg-red-50 text-red-600 hover:bg-red-100 px-2.5 py-1.5 rounded-md font-medium"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-between shrink-0">
                    <div className="p-2 border border-slate-200 rounded-lg bg-white">
                      <QRCodeCanvas id={`qr-${card.slug}`} value={liveUrl} size={96} level="H" />
                    </div>
                    <button
                      onClick={() => downloadQR(card.slug)}
                      className="mt-2 inline-flex items-center gap-1 text-xs text-slate-700 hover:text-slate-900 font-medium"
                    >
                      <Download className="w-3.5 h-3.5" /> PNG QR
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
