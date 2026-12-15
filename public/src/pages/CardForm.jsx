import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'

export default function CardForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    slug: '',
    full_name: '',
    job_title: '',
    company: '',
    phone: '',
    whatsapp: '',
    email: '',
    website: '',
    upi_id: '',
    instagram: '',
    linkedin: '',
    theme_color: '#0f172a',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (id) {
      supabase.from('cards').select('*').eq('id', id).single().then(({ data }) => {
        if (data) setForm(data)
      })
    }
  }, [id])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return navigate('/login')

    const cleanSlug = form.slug.toLowerCase().trim().replace(/[^a-z0-9-]/g, '-')
    const payload = { ...form, slug: cleanSlug, seller_id: user.id }

    const { error: dbError } = id
      ? await supabase.from('cards').update(payload).eq('id', id)
      : await supabase.from('cards').insert([payload])

    setSaving(false)
    if (dbError) setError(dbError.message)
    else navigate('/dashboard')
  }

  const updateField = (key, value) => setForm({ ...form, [key]: value })

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-xl font-bold">{id ? 'Edit Digital Card' : 'Create New Digital Card'}</h1>
          <Link to="/dashboard" className="text-sm text-slate-500 hover:text-slate-900">Cancel</Link>
        </div>

        {error && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>}

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Unique URL Slug *</label>
              <input
                required
                value={form.slug}
                onChange={(e) => updateField('slug', e.target.value)}
                placeholder="rahul-sharma"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Card Theme Color</label>
              <input
                type="color"
                value={form.theme_color}
                onChange={(e) => updateField('theme_color', e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 p-1"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Full Name *</label>
              <input
                required
                value={form.full_name}
                onChange={(e) => updateField('full_name', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Job Title / Role</label>
              <input
                value={form.job_title}
                onChange={(e) => updateField('job_title', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Company / Business Name</label>
              <input
                value={form.company}
                onChange={(e) => updateField('company', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Phone Number</label>
              <input
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="+919876543210"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">WhatsApp Number (with country code)</label>
              <input
                value={form.whatsapp}
                onChange={(e) => updateField('whatsapp', e.target.value)}
                placeholder="919876543210"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Website URL</label>
              <input
                value={form.website}
                onChange={(e) => updateField('website', e.target.value)}
                placeholder="https://example.com"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">UPI ID (Optional)</label>
              <input
                value={form.upi_id}
                onChange={(e) => updateField('upi_id', e.target.value)}
                placeholder="name@upi"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Instagram URL</label>
              <input
                value={form.instagram}
                onChange={(e) => updateField('instagram', e.target.value)}
                placeholder="https://instagram.com/username"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">LinkedIn URL</label>
              <input
                value={form.linkedin}
                onChange={(e) => updateField('linkedin', e.target.value)}
                placeholder="https://linkedin.com/in/username"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            {saving ? 'Saving...' : 'Save Digital Card'}
          </button>
        </form>
      </div>
    </div>
  )
}
