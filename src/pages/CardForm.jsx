import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import {
  Upload, Check, Plus, Trash2, Smartphone, Image as ImageIcon,
  Loader2, ArrowUp, ArrowDown, Link2
} from 'lucide-react'
import { supabase } from '../supabaseClient'

const TEMPLATES = [
  { id: 'classic', name: 'Classic White', desc: 'Clean daylight profile' },
  { id: 'dark', name: 'Matte Black', desc: 'Sleek dark luxury look' },
  { id: 'glass', name: 'Brand Gradient', desc: 'Full-screen color glow' },
]

const LINK_ICONS = [
  { id: 'link', label: '🌐 Website / Any Link' },
  { id: 'menu', label: '🍽️ Menu / Catalogue' },
  { id: 'whatsapp', label: '💬 WhatsApp / Chat' },
  { id: 'review', label: '⭐ Google Review' },
  { id: 'booking', label: '📅 Book Appointment' },
  { id: 'pdf', label: '📄 Brochure / PDF' },
  { id: 'video', label: '▶️ Video / Reel' },
  { id: 'shop', label: '🛍️ Order / Store' },
  { id: 'location', label: '📍 Location / Map' },
]

const QUICK_PRESETS = [
  { label: 'View Digital Menu', icon: 'menu', url: 'https://' },
  { label: 'Rate Us on Google ⭐', icon: 'review', url: 'https://g.page/r/' },
  { label: 'Join WhatsApp Group', icon: 'whatsapp', url: 'https://chat.whatsapp.com/' },
  { label: 'Download Brochure (PDF)', icon: 'pdf', url: 'https://' },
  { label: 'Book Appointment', icon: 'booking', url: 'https://' },
]

export default function CardForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('basic')
  const [form, setForm] = useState({
    slug: '',
    template: 'dark',
    theme_color: '#18181b',
    avatar_url: '',
    banner_url: '',
    logo_url: '',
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
    youtube: '',
    facebook: '',
    address: '',
    maps_url: '',
    business_hours: '',
    custom_links: [],
    services: [],
    gallery: [],
    enable_lead_form: false,
  })
  const [saving, setSaving] = useState(false)
  const [uploadingField, setUploadingField] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (id) {
      supabase.from('cards').select('*').eq('id', id).single().then(({ data }) => {
        if (data) {
          setForm((prev) => ({
            ...prev,
            ...data,
            custom_links: Array.isArray(data.custom_links) ? data.custom_links : [],
            services: Array.isArray(data.services) ? data.services : [],
            gallery: Array.isArray(data.gallery) ? data.gallery : [],
          }))
        }
      })
    }
  }, [id])

  const uploadFileToSupabase = async (file) => {
    const cleanExt = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '')
    const filePath = `cards/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${cleanExt}`

    const { error: uploadError } = await supabase.storage
      .from('card-assets')
      .upload(filePath, file, { cacheControl: '3600', upsert: true })

    if (uploadError) throw uploadError

    const { data } = supabase.storage.from('card-assets').getPublicUrl(filePath)
    return `${data.publicUrl}?t=${Date.now()}`
  }

  const handleImageUpload = async (e, field) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingField(field)
    setError('')

    try {
      const publicUrl = await uploadFileToSupabase(file)
      setForm((prev) => ({ ...prev, [field]: publicUrl }))
    } catch (err) {
      setError(`Image upload error: ${err.message}`)
    } finally {
      setUploadingField('')
      e.target.value = ''
    }
  }

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    setUploadingField('gallery')
    setError('')

    try {
      const uploadedUrls = []
      for (const file of files.slice(0, 6)) {
        const url = await uploadFileToSupabase(file)
        uploadedUrls.push(url)
      }
      setForm((prev) => ({ ...prev, gallery: [...prev.gallery, ...uploadedUrls] }))
    } catch (err) {
      setError(`Gallery upload error: ${err.message}`)
    } finally {
      setUploadingField('')
      e.target.value = ''
    }
  }

  const addCustomLink = (preset = null) => {
    setForm((prev) => ({
      ...prev,
      custom_links: [
        ...prev.custom_links,
        preset
          ? { label: preset.label, url: preset.url, icon: preset.icon, highlight: false }
          : { label: '', url: '', icon: 'link', highlight: false },
      ],
    }))
  }

  const updateCustomLink = (idx, key, val) => {
    const updated = [...form.custom_links]
    updated[idx] = { ...updated[idx], [key]: val }
    setForm({ ...form, custom_links: updated })
  }

  const moveCustomLink = (idx, dir) => {
    const target = idx + dir
    if (target < 0 || target >= form.custom_links.length) return
    const updated = [...form.custom_links]
    const temp = updated[idx]
    updated[idx] = updated[target]
    updated[target] = temp
    setForm({ ...form, custom_links: updated })
  }

  const removeCustomLink = (idx) => {
    setForm({ ...form, custom_links: form.custom_links.filter((_, i) => i !== idx) })
  }

  const addService = () => {
    setForm((prev) => ({
      ...prev,
      services: [...prev.services, { title: '', price: '', desc: '' }],
    }))
  }

  const updateService = (idx, key, val) => {
    const updated = [...form.services]
    updated[idx][key] = val
    setForm({ ...form, services: updated })
  }

  const removeService = (idx) => {
    setForm({ ...form, services: form.services.filter((_, i) => i !== idx) })
  }

  const handleNameChange = (val) => {
    if (!id && (!form.slug || form.slug === form.full_name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-'))) {
      const autoSlug = val.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      setForm({ ...form, full_name: val, slug: autoSlug })
    } else {
      setForm({ ...form, full_name: val })
    }
  }

  const normalizeUrl = (raw) => {
    const trimmed = (raw || '').trim()
    if (!trimmed) return ''
    if (/^(https?:\/\/|mailto:|tel:|upi:\/\/|whatsapp:\/\/)/i.test(trimmed)) return trimmed
    return `https://${trimmed}`
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return navigate('/login')

    const cleanSlug = form.slug.toLowerCase().trim().replace(/[^a-z0-9-]/g, '-').replace(/^-|-$/g, '')
    if (!cleanSlug) {
      setError('Please enter a valid URL slug.')
      setSaving(false)
      return
    }

    const cleanedLinks = form.custom_links
      .filter((item) => item.label.trim() && item.url.trim())
      .map((item) => ({ ...item, url: normalizeUrl(item.url) }))

    const payload = {
      ...form,
      slug: cleanSlug,
      custom_links: cleanedLinks,
      seller_id: user.id,
    }

    const { error: dbError } = id
      ? await supabase.from('cards').update(payload).eq('id', id)
      : await supabase.from('cards').insert([payload])

    setSaving(false)
    if (dbError) setError(dbError.message)
    else navigate('/dashboard')
  }

  const updateField = (key, value) => setForm({ ...form, [key]: value })

  return (
    <div className="min-h-screen bg-zinc-100">
      <header className="bg-white border-b border-zinc-200 px-6 py-3.5 flex items-center justify-between sticky top-0 z-20">
        <div>
          <h1 className="text-lg font-bold text-zinc-900">
            {id ? 'Edit Digital Card' : 'New Digital Card'}
          </h1>
          <p className="text-xs text-zinc-500">Clean vKardz-style profile with instant dynamic QR</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/dashboard" className="px-3.5 py-2 text-sm text-zinc-600 hover:text-zinc-900">
            Cancel
          </Link>
          <button
            onClick={handleSave}
            disabled={saving || !!uploadingField}
            className="rounded-xl bg-zinc-950 px-5 py-2 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save & Get QR'}
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-4 sm:p-6 grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-zinc-200 p-5 sm:p-6 shadow-sm">
          {error && <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-600 text-sm">{error}</div>}

          <div className="flex gap-1.5 bg-zinc-100 p-1 rounded-xl mb-6 overflow-x-auto">
            {[
              { id: 'basic', label: '1. Profile & Photos' },
              { id: 'links', label: `2. Custom Links (${form.custom_links.length})` },
              { id: 'contact', label: '3. Socials & Contact' },
              { id: 'services', label: '4. Extras' },
            ].map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  activeTab === t.id ? 'bg-white text-zinc-950 shadow-xs' : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            {activeTab === 'basic' && (
              <>
                <div>
                  <label className="block text-xs font-semibold uppercase text-zinc-500 mb-2">Card Appearance</label>
                  <div className="grid sm:grid-cols-3 gap-2.5">
                    {TEMPLATES.map((tpl) => (
                      <button
                        type="button"
                        key={tpl.id}
                        onClick={() => updateField('template', tpl.id)}
                        className={`p-3 rounded-xl border text-left transition ${
                          form.template === tpl.id
                            ? 'border-zinc-950 bg-zinc-950 text-white'
                            : 'border-zinc-200 hover:border-zinc-400'
                        }`}
                      >
                        <div className="flex justify-between items-center font-semibold text-xs">
                          {tpl.name}
                          {form.template === tpl.id && <Check className="w-3.5 h-3.5" />}
                        </div>
                        <p className={`text-[11px] mt-1 ${form.template === tpl.id ? 'text-zinc-300' : 'text-zinc-500'}`}>
                          {tpl.desc}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700">Client Name *</label>
                    <input
                      required
                      value={form.full_name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="Rahul Sharma"
                      className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700">URL Slug *</label>
                    <input
                      required
                      value={form.slug}
                      onChange={(e) => updateField('slug', e.target.value)}
                      placeholder="rahul-sharma"
                      className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm font-mono"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700">Designation</label>
                    <input value={form.job_title} onChange={(e) => updateField('job_title', e.target.value)} placeholder="Founder" className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700">Brand / Company</label>
                    <input value={form.company} onChange={(e) => updateField('company', e.target.value)} placeholder="Apex Studio" className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700">Accent Color</label>
                    <div className="flex items-center gap-1.5 mt-1">
                      <input type="color" value={form.theme_color} onChange={(e) => updateField('theme_color', e.target.value)} className="h-9 w-12 rounded border border-zinc-300 p-0.5 cursor-pointer" />
                      <input value={form.theme_color} onChange={(e) => updateField('theme_color', e.target.value)} className="w-full rounded-xl border border-zinc-300 px-2 py-2 text-xs font-mono" />
                    </div>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3 bg-zinc-50 p-4 rounded-xl border border-zinc-200">
                  {[
                    { key: 'avatar_url', label: 'Profile Photo' },
                    { key: 'banner_url', label: 'Cover Banner' },
                    { key: 'logo_url', label: 'Brand Logo' },
                  ].map((item) => (
                    <div key={item.key} className="bg-white p-3 rounded-xl border border-zinc-200 text-center">
                      <p className="text-xs font-semibold text-zinc-700 mb-2">{item.label}</p>
                      {form[item.key] ? (
                        <div className="mb-2">
                          <img src={form[item.key]} alt={item.label} className="h-16 w-full object-cover rounded-lg border border-zinc-200" />
                          <button type="button" onClick={() => updateField(item.key, '')} className="mt-1 text-[11px] text-red-600 hover:underline">
                            Remove
                          </button>
                        </div>
                      ) : (
                        <div className="h-16 flex items-center justify-center rounded-lg bg-zinc-50 border border-dashed border-zinc-300 mb-2 text-zinc-400">
                          <ImageIcon className="w-5 h-5" />
                        </div>
                      )}
                      <label className="inline-flex items-center justify-center gap-1.5 w-full rounded-lg bg-zinc-950 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer">
                        {uploadingField === item.key ? (
                          <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading...</>
                        ) : (
                          <><Upload className="w-3.5 h-3.5" /> {form[item.key] ? 'Replace' : 'Upload'}</>
                        )}
                        <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, item.key)} className="hidden" />
                      </label>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-700">Short Tagline / Bio</label>
                  <textarea
                    rows={2}
                    value={form.bio}
                    onChange={(e) => updateField('bio', e.target.value)}
                    placeholder="Optional 1-line bio..."
                    className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                  />
                </div>
              </>
            )}

            {activeTab === 'links' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-zinc-900">Custom Action Links</h2>
                    <p className="text-xs text-zinc-500">Add Menu, WhatsApp link, Google Review, PDF, Booking, or any URL</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addCustomLink()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
                  >
                    <Plus className="w-4 h-4" /> Add Link
                  </button>
                </div>

                <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-200">
                  <p className="text-[11px] font-semibold uppercase text-zinc-500 mb-2">Quick Add:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PRESETS.map((preset, i) => (
                      <button
                        type="button"
                        key={i}
                        onClick={() => addCustomLink(preset)}
                        className="text-xs bg-white border border-zinc-200 hover:border-zinc-400 px-2.5 py-1 rounded-full text-zinc-700 font-medium"
                      >
                        + {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {form.custom_links.length === 0 ? (
                  <div className="text-center py-10 bg-zinc-50 rounded-xl border border-dashed border-zinc-300">
                    <Link2 className="w-6 h-6 text-zinc-400 mx-auto mb-1.5" />
                    <p className="text-sm font-medium text-zinc-600">No custom links added yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {form.custom_links.map((item, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-zinc-500">Link #{idx + 1}</span>
                          <div className="flex items-center gap-1">
                            <button type="button" onClick={() => moveCustomLink(idx, -1)} disabled={idx === 0} className="p-1 text-zinc-500 disabled:opacity-30"><ArrowUp className="w-3.5 h-3.5" /></button>
                            <button type="button" onClick={() => moveCustomLink(idx, 1)} disabled={idx === form.custom_links.length - 1} className="p-1 text-zinc-500 disabled:opacity-30"><ArrowDown className="w-3.5 h-3.5" /></button>
                            <button type="button" onClick={() => removeCustomLink(idx)} className="p-1 text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-2.5">
                          <input
                            required
                            value={item.label}
                            onChange={(e) => updateCustomLink(idx, 'label', e.target.value)}
                            placeholder="Button Label (e.g., View Menu)"
                            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm"
                          />
                          <select
                            value={item.icon || 'link'}
                            onChange={(e) => updateCustomLink(idx, 'icon', e.target.value)}
                            className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-sm"
                          >
                            {LINK_ICONS.map((ic) => (
                              <option key={ic.id} value={ic.id}>{ic.label}</option>
                            ))}
                          </select>
                        </div>
                        <input
                          required
                          value={item.url}
                          onChange={(e) => updateCustomLink(idx, 'url', e.target.value)}
                          placeholder="https://..."
                          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-mono"
                        />
                        <label className="inline-flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={!!item.highlight}
                            onChange={(e) => updateCustomLink(idx, 'highlight', e.target.checked)}
                            className="rounded accent-zinc-950"
                          />
                          Highlight button in Accent Color
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'contact' && (
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700">Phone Number</label>
                  <input value={form.phone} onChange={(e) => updateField('phone', e.target.value)} placeholder="+919876543210" className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700">WhatsApp (91 + 10 digits)</label>
                  <input value={form.whatsapp} onChange={(e) => updateField('whatsapp', e.target.value)} placeholder="919876543210" className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700">Email</label>
                  <input type="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700">Website</label>
                  <input value={form.website} onChange={(e) => updateField('website', e.target.value)} placeholder="https://..." className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700">Instagram URL</label>
                  <input value={form.instagram} onChange={(e) => updateField('instagram', e.target.value)} className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700">LinkedIn URL</label>
                  <input value={form.linkedin} onChange={(e) => updateField('linkedin', e.target.value)} className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700">YouTube URL</label>
                  <input value={form.youtube} onChange={(e) => updateField('youtube', e.target.value)} className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700">Facebook URL</label>
                  <input value={form.facebook} onChange={(e) => updateField('facebook', e.target.value)} className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700">UPI ID</label>
                  <input value={form.upi_id} onChange={(e) => updateField('upi_id', e.target.value)} placeholder="merchant@okicici" className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700">Google Maps URL</label>
                  <input value={form.maps_url} onChange={(e) => updateField('maps_url', e.target.value)} placeholder="https://maps.google.com/..." className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700">Address (Optional)</label>
                  <input value={form.address} onChange={(e) => updateField('address', e.target.value)} className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700">Timings (Optional)</label>
                  <input value={form.business_hours} onChange={(e) => updateField('business_hours', e.target.value)} placeholder="Mon–Sat: 10 AM – 7 PM" className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                </div>
              </div>
            )}

            {activeTab === 'services' && (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-semibold text-zinc-800">Featured Offerings / Price List</label>
                    <button type="button" onClick={addService} className="inline-flex items-center gap-1 text-xs bg-zinc-950 text-white px-3 py-1.5 rounded-lg">
                      <Plus className="w-3.5 h-3.5" /> Add Item
                    </button>
                  </div>
                  <div className="space-y-3">
                    {form.services.map((srv, idx) => (
                      <div key={idx} className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 space-y-2">
                        <div className="flex gap-2">
                          <input placeholder="Item Name" value={srv.title} onChange={(e) => updateService(idx, 'title', e.target.value)} className="flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm" />
                          <input placeholder="₹999" value={srv.price} onChange={(e) => updateService(idx, 'price', e.target.value)} className="w-24 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm" />
                          <button type="button" onClick={() => removeService(idx)} className="p-2 text-red-500"><Trash2 className="w-4 h-4" /></button>
                        </div>
                        <input placeholder="Short description..." value={srv.desc} onChange={(e) => updateService(idx, 'desc', e.target.value)} className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs" />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-semibold text-zinc-800">Photo Gallery</label>
                    <label className="inline-flex items-center gap-1.5 text-xs bg-zinc-950 text-white px-3 py-1.5 rounded-lg cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingField === 'gallery' ? 'Uploading...' : 'Upload Photos'}
                      <input type="file" multiple accept="image/*" onChange={handleGalleryUpload} className="hidden" />
                    </label>
                  </div>
                  {form.gallery.length > 0 && (
                    <div className="grid grid-cols-3 gap-2">
                      {form.gallery.map((imgUrl, idx) => (
                        <div key={idx} className="relative">
                          <img src={imgUrl} alt="" className="h-20 w-full object-cover rounded-lg border" />
                          <button type="button" onClick={() => updateField('gallery', form.gallery.filter((_, i) => i !== idx))} className="absolute top-1 right-1 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded">✕</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <label className="flex items-center justify-between p-4 bg-zinc-50 rounded-xl border border-zinc-200 cursor-pointer">
                  <div>
                    <p className="text-sm font-semibold text-zinc-800">Show "Exchange Contact" Button</p>
                    <p className="text-xs text-zinc-500">Adds a popup button next to Save Contact (off by default for
