import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { Upload, Check } from 'lucide-react'
import { supabase } from '../supabaseClient'

const TEMPLATES = [
  { id: 'classic', name: 'Classic Clean', desc: 'Crisp white card with bold brand header' },
  { id: 'dark', name: 'Matte Dark Luxury', desc: 'Sleek dark mode with glowing accent buttons' },
  { id: 'glass', name: 'Modern Gradient', desc: 'Full-bleed gradient backdrop & floating avatar' },
]

export default function CardForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    slug: '',
    template: 'classic',
    theme_color: '#0f172a',
    avatar_url: '',
    banner_url: '',
    full_name: '',
    job_title: '',
    company: '',
    bio: '',
    phone: '',
    whatsapp: '',
    email: '',
    website: '',
    upi_id: '',
    instagram: '',
    linkedin: '',
    address: '',
    maps_url: '',
    custom_cta_label: '',
    custom_cta_url: '',
  })
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (id) {
      supabase.from('cards').select('*').eq('id', id).single().then(({ data }) => {
        if (data) setForm((prev) => ({ ...prev, ...data }))
      })
    }
  }, [id])

  const handleImageUpload = async (e, field) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')

    const fileExt = file.name.split('.').pop()
    const filePath = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`

    const { error: uploadError } = await supabase.storage
      .from('card-assets')
      .upload(filePath, file)

    if (uploadError) {
      setError(`Upload failed: ${uploadError.message}`)
      setUploading(false)
      return
    }

    const { data } = supabase.storage.from('card-assets').getPublicUrl(filePath)
    setForm((prev) => ({ ...prev, [field]: data.publicUrl }))
    setUploading(false)
  }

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
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {id ? 'Customise Client Profile' : 'Create Custom Client Profile'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">Changes update the client’s NFC chip & QR code instantly</p>
          </div>
          <Link to="/dashboard" className="text-sm text-slate-500 hover:text-slate-900">Cancel</Link>
        </div>

        {error && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>}

        <form onSubmit={handleSave} className="space-y-6">
          {/* Template Selector */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">1. Choose Card Style Template</label>
            <div className="grid sm:grid-cols-3 gap-3">
              {TEMPLATES.map((tpl) => (
                <button
                  type="button"
                  key={tpl.id}
                  onClick={() => updateField('template', tpl.id)}
                  className={`p-3.5 rounded-xl border text-left transition ${
                    form.template === tpl.id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <div className="flex justify-between items-center font-semibold text-sm">
                    {tpl.name}
                    {form.template === tpl.id && <Check className="w-4 h-4" />}
                  </div>
                  <p className={`text-xs mt-1 ${form.template === tpl.id ? 'text-slate-300' : 'text-slate-500'}`}>
                    {tpl.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* URL & Brand Color */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Unique URL Slug *</label>
              <input
                required
                value={form.slug}
                onChange={(e) => updateField('slug', e.target.value)}
                placeholder="aman-enterprises"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Brand Accent Color</label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="color"
                  value={form.theme_color}
                  onChange={(e) => updateField('theme_color', e.target.value)}
                  className="h-10 w-16 rounded-lg border border-slate-300 p-1 cursor-pointer"
                />
                <input
                  type="text"
                  value={form.theme_color}
                  onChange={(e) => updateField('theme_color', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>
          </div>

          {/* Photo & Cover Uploads */}
          <div className="grid sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <label className="block text-sm font-medium text-slate-700">Profile Photo / Logo</label>
              <label className="mt-1.5 flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploading...' : form.avatar_url ? 'Change Photo' : 'Upload Photo'}
                <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'avatar_url')} className="hidden" />
              </label>
              {form.avatar_url && (
                <img src={form.avatar_url} alt="Avatar preview" className="mt-2 w-12 h-12 rounded-full object-cover border" />
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Cover Banner Image (Optional)</label>
              <label className="mt-1.5 flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploading...' : form.banner_url ? 'Change Banner' : 'Upload Cover Banner'}
                <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'banner_url')} className="hidden" />
              </label>
              {form.banner_url && (
                <img src={form.banner_url} alt="Banner preview" className="mt-2 h-12 w-full rounded-lg object-cover border" />
              )}
            </div>
          </div>

          {/* Identity & Bio */}
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Full Name *</label>
              <input required value={form.full_name} onChange={(e) => updateField('full_name', e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Designation / Role</label>
              <input value={form.job_title} onChange={(e) => updateField('job_title', e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Company / Brand</label>
              <input value={form.company} onChange={(e) => updateField('company', e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">About / Services Summary</label>
            <textarea
              rows={2}
              value={form.bio}
              onChange={(e) => updateField('bio', e.target.value)}
              placeholder="Short introduction, key services, or tagline..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {/* Contact & Socials */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">Phone Number</label>
              <input value={form.phone} onChange={(e) => updateField('phone', e.target.value)} placeholder="+919876543210" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">WhatsApp (Country code + number)</label>
              <input value={form.whatsapp} onChange={(e) => updateField('whatsapp', e.target.value)} placeholder="919876543210" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Email</label>
              <input type="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Website URL</label>
              <input value={form.website} onChange={(e) => updateField('website', e.target.value)} placeholder="https://..." className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">UPI ID (Instant Pay Button)</label>
              <input value={form.upi_id} onChange={(e) => updateField('upi_id', e.target.value)} placeholder="business@okaxis" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Google Maps Link</label>
              <input value={form.maps_url} onChange={(e) => updateField('maps_url', e.target.value)} placeholder="https://maps.google.com/..." className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Instagram URL</label>
              <input value={form.instagram} onChange={(e) => updateField('instagram', e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">LinkedIn URL</label>
              <input value={form.linkedin} onChange={(e) => updateField('linkedin', e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
          </div>

          {/* Custom Action Button */}
          <div className="grid sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <label className="block text-sm font-medium text-slate-700">Custom Button Label (Optional)</label>
              <input value={form.custom_cta_label} onChange={(e) => updateField('custom_cta_label', e.target.value)} placeholder="e.g., View Brochure / Book Appointment" className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Custom Button Link</label>
              <input value={form.custom_cta_url} onChange={(e) => updateField('custom_cta_url', e.target.value)} placeholder="https://..." className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving || uploading}
            className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {saving ? 'Saving Profile...' : 'Save Customised Client Card'}
          </button>
        </form>
      </div>
    </div>
  )
}
