import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams, Link } from 'react-router-dom'
import {
  Upload, Plus, Trash2, Smartphone, Image as ImageIcon,
  Loader2, ArrowUp, ArrowDown, Link2, Sparkles, UserPlus, Share2
} from 'lucide-react'
import { supabase } from '../supabaseClient'
import {
  BG_PATTERNS, THEME_PRESETS, getBackgroundStyle,
  isLightHex, normalizeHex, getContrastText
} from '../utils/bgPatterns'
import BrandLogo, { detectBrandKey } from '../components/BrandLogo'

const ICON_CHOICES = [
  { id: 'auto', label: '✨ Auto-Detect Brand Logo' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'review', label: 'Google Review' },
  { id: 'whatsapp', label: 'WhatsApp Link / Group' },
  { id: 'menu', label: 'Digital Menu' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'twitter', label: 'X / Twitter' },
  { id: 'maps', label: 'Google Maps' },
  { id: 'upi', label: 'UPI / Payment' },
  { id: 'telegram', label: 'Telegram' },
  { id: 'spotify', label: 'Spotify' },
  { id: 'pdf', label: 'Brochure / PDF' },
  { id: 'booking', label: 'Book Appointment' },
  { id: 'shop', label: 'Online Store' },
  { id: 'website', label: 'Website' },
]

const QUICK_PRESETS = [
  { label: 'Instagram', icon: 'instagram', url: 'https://instagram.com/' },
  { label: 'Reviews', icon: 'review', url: 'https://g.page/r/' },
  { label: 'Menu', icon: 'menu', url: 'https://' },
  { label: 'YouTube', icon: 'youtube', url: 'https://youtube.com/@' },
  { label: 'LinkedIn', icon: 'linkedin', url: 'https://linkedin.com/in/' },
  { label: 'Location', icon: 'maps', url: 'https://maps.google.com/?q=' },
  { label: 'UPI Pay', icon: 'upi', url: 'upi://pay?pa=' },
  { label: 'Website', icon: 'website', url: 'https://' },
]

const STARTER_TEMPLATES = {
  cafe: {
    job_title: 'Cafe & Kitchen',
    bg_color: '#0c0a09',
    bg_pattern: 'glow',
    theme_color: '#eab308',
    custom_links: [
      { label: 'Menu', icon: 'menu', url: 'https://', highlight: true },
      { label: 'Reviews', icon: 'review', url: 'https://g.page/r/', highlight: false },
      { label: 'Instagram', icon: 'instagram', url: 'https://instagram.com/', highlight: false },
      { label: 'Location', icon: 'maps', url: 'https://maps.google.com/', highlight: false },
    ],
  },
  clinic: {
    job_title: 'Consultant & Specialist',
    bg_color: '#f4f4f5',
    bg_pattern: 'dots',
    theme_color: '#18181b',
    custom_links: [
      { label: 'Book Visit', icon: 'booking', url: 'https://', highlight: true },
      { label: 'Reviews', icon: 'review', url: 'https://g.page/r/', highlight: false },
      { label: 'Location', icon: 'maps', url: 'https://maps.google.com/', highlight: false },
      { label: 'Website', icon: 'website', url: 'https://', highlight: false },
    ],
  },
  founder: {
    job_title: 'Founder & CEO',
    bg_color: '#09090b',
    bg_pattern: 'dots',
    theme_color: '#3b82f6',
    custom_links: [
      { label: 'LinkedIn', icon: 'linkedin', url: 'https://linkedin.com/in/', highlight: false },
      { label: 'Instagram', icon: 'instagram', url: 'https://instagram.com/', highlight: false },
      { label: 'Website', icon: 'website', url: 'https://', highlight: false },
    ],
  },
}

function compressImage(file, maxWidth = 1200, quality = 0.82) {
  return new Promise((resolve) => {
    if (!file.type.startsWith('image/') || file.type === 'image/gif') {
      return resolve(file)
    }
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      let { width, height } = img
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width)
        width = maxWidth
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, width, height)
      canvas.toBlob(
        (blob) => resolve(blob || file),
        file.type === 'image/png' ? 'image/png' : 'image/jpeg',
        quality
      )
    }
    img.onerror = () => resolve(file)
    img.src = url
  })
}

export default function CardForm() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('basic')
  const [form, setForm] = useState({
    slug: '',
    theme_color: '#3b82f6',
    bg_color: '#09090b',
    bg_pattern: 'dots',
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
    address: '',
    business_hours: '',
    custom_links: [],
    services: [],
    gallery: [],
  })
  const [saving, setSaving] = useState(false)
  const [uploadingField, setUploadingField] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (id) {
      supabase.from('cards').select('*').eq('id', id).single().then(({ data }) => {
        if (data) {
          let links = Array.isArray(data.custom_links) ? [...data.custom_links] : []
          if (links.length === 0) {
            const legacyMap = [
              { val: data.instagram, label: 'Instagram', icon: 'instagram' },
              { val: data.linkedin, label: 'LinkedIn', icon: 'linkedin' },
              { val: data.youtube, label: 'YouTube', icon: 'youtube' },
              { val: data.facebook, label: 'Facebook', icon: 'facebook' },
              { val: data.website, label: 'Website', icon: 'website' },
              { val: data.maps_url, label: 'Location', icon: 'maps' },
            ]
            legacyMap.forEach((m) => {
              if (m.val) links.push({ label: m.label, url: m.val, icon: m.icon, highlight: false })
            })
          }

          setForm((prev) => ({
            ...prev,
            ...data,
            theme_color: normalizeHex(data.theme_color, '#3b82f6'),
            bg_color: normalizeHex(data.bg_color, '#09090b'),
            bg_pattern: data.bg_pattern || 'dots',
            custom_links: links,
            services: Array.isArray(data.services) ? data.services : [],
            gallery: Array.isArray(data.gallery) ? data.gallery : [],
          }))
        }
      })
    } else {
      const presetKey = searchParams.get('preset')
      if (presetKey && STARTER_TEMPLATES[presetKey]) {
        setForm((prev) => ({ ...prev, ...STARTER_TEMPLATES[presetKey] }))
      }
    }
  }, [id, searchParams])

  const applyThemePreset = (preset) => {
    setForm((prev) => ({
      ...prev,
      bg_color: preset.bg_color,
      bg_pattern: preset.bg_pattern,
      theme_color: preset.theme_color,
    }))
  }

  const uploadFileToSupabase = async (file, maxWidth = 1200) => {
    const compressed = await compressImage(file, maxWidth, 0.82)
    const cleanExt = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')
    const filePath = `cards/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${cleanExt}`

    const { error: uploadError } = await supabase.storage
      .from('card-assets')
      .upload(filePath, compressed, { cacheControl: '31536000', upsert: true })

    if (uploadError) throw uploadError

    const { data } = supabase.storage.from('card-assets').getPublicUrl(filePath)
    return data.publicUrl
  }

  const handleImageUpload = async (e, field) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingField(field)
    setError('')

    try {
      const maxW = field === 'avatar_url' ? 600 : 1200
      const publicUrl = await uploadFileToSupabase(file, maxW)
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
        const url = await uploadFileToSupabase(file, 1000)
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
          : { label: '', url: '', icon: 'auto', highlight: false },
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
      .map((item) => ({
        ...item,
        icon: detectBrandKey(item.icon, item.label, item.url),
        url: normalizeUrl(item.url),
      }))

    const payload = {
      ...form,
      slug: cleanSlug,
      bg_color: normalizeHex(form.bg_color, '#09090b'),
      theme_color: normalizeHex(form.theme_color, '#3b82f6'),
      custom_links: cleanedLinks,
      enable_lead_form: false,
      seller_id: user.id,
    }

    const { error: dbError } = id
      ? await supabase.from('cards').update(payload).eq('id', id)
      : await supabase.from('cards').insert([payload])

    setSaving(false)
    if (dbError) setError(dbError.message)
    else {
      try {
        localStorage.removeItem(`mrcards_profile_${cleanSlug}`)
        localStorage.removeItem('mrcards_dashboard_cards_v1')
      } catch {}
      navigate('/dashboard')
    }
  }

  const updateField = (key, value) => setForm({ ...form, [key]: value })

  const safeBg = normalizeHex(form.bg_color, '#09090b')
  const safeAccent = normalizeHex(form.theme_color, '#3b82f6')
  const previewLight = isLightHex(safeBg)
  const previewText = getContrastText(safeAccent)
  const previewBgStyle = getBackgroundStyle(safeBg, form.bg_pattern, safeAccent)

  const previewIcons = [
    form.phone && { label: 'Call', brandKey: 'phone' },
    form.whatsapp && { label: 'WhatsApp', brandKey: 'whatsapp' },
    form.email && { label: 'Email', brandKey: 'email' },
    ...form.custom_links.map((lk) => ({
      label: lk.label || 'Link',
      brandKey: detectBrandKey(lk.icon, lk.label, lk.url),
      highlight: !!lk.highlight,
    })),
  ].filter(Boolean)

  return (
    <div className="min-h-screen bg-zinc-100">
      <header className="bg-zinc-950 text-white px-6 py-3.5 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white text-zinc-950 flex items-center justify-center font-black">M</div>
          <div>
            <h1 className="text-base font-bold leading-none">
              {id ? 'Edit Mrcards Profile' : 'New Mrcards Profile'}
            </h1>
            <p className="text-[11px] text-zinc-400 mt-1">Real brand logos, designer themes & instant QR</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/dashboard" className="px-3.5 py-2 text-xs font-medium text-zinc-300 hover:text-white">
            Cancel
          </Link>
          <button
            onClick={handleSave}
            disabled={saving || !!uploadingField}
            className="rounded-xl bg-white px-5 py-2 text-xs font-bold text-zinc-950 hover:bg-zinc-200 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save & Publish'}
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-4 sm:p-6 grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-zinc-200 p-5 sm:p-6 shadow-sm">
          {error && <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-600 text-sm">{error}</div>}

          <div className="flex gap-1.5 bg-zinc-100 p-1 rounded-xl mb-6 overflow-x-auto">
            {[
              { id: 'basic', label: '1. Identity & Photos' },
              { id: 'links', label: `2. Brand Logos (${form.custom_links.length})` },
              { id: 'theme', label: '3. Design & Theme' },
              { id: 'extras', label: '4. Offerings & Gallery' },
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

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700">Designation</label>
                    <input value={form.job_title} onChange={(e) => updateField('job_title', e.target.value)} placeholder="Founder / Director" className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700">Brand / Company</label>
                    <input value={form.company} onChange={(e) => updateField('company', e.target.value)} placeholder="Apex Studio" className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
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

                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">Phone (Call + vCard)</label>
                    <input value={form.phone} onChange={(e) => updateField('phone', e.target.value)} placeholder="+919876543210" className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">WhatsApp (91 + 10 digits)</label>
                    <input value={form.whatsapp} onChange={(e) => updateField('whatsapp', e.target.value)} placeholder="919876543210" className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700">Email (Mail + vCard)</label>
                    <input type="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} placeholder="name@brand.com" className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                  </div>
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

            {/* TAB 2: Official Brand Logos & Custom Links */}
            {activeTab === 'links' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-zinc-900">App & Social Brand Logos</h2>
                    <p className="text-xs text-zinc-500">Official brand logos appear automatically based on the name or URL</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addCustomLink()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
                  >
                    <Plus className="w-4 h-4" /> Add Logo Link
                  </button>
                </div>

                <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-200">
                  <p className="text-[11px] font-semibold uppercase text-zinc-500 mb-2">One-Tap Add:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PRESETS.map((preset, i) => (
                      <button
                        type="button"
                        key={i}
                        onClick={() => addCustomLink(preset)}
                        className="inline-flex items-center gap-1.5 text-xs bg-white border border-zinc-200 hover:border-zinc-400 px-2.5 py-1.5 rounded-full text-zinc-800 font-medium"
                      >
                        <BrandLogo brandKey={preset.icon} size={15} />
                        <span>{preset.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {form.custom_links.length === 0 ? (
                  <div className="text-center py-10 bg-zinc-50 rounded-xl border border-dashed border-zinc-300">
                    <Link2 className="w-6 h-6 text-zinc-400 mx-auto mb-1.5" />
                    <p className="text-sm font-medium text-zinc-600">No brand logos added yet</p>
                    <p className="text-xs text-zinc-400 mt-0.5">Tap any quick button above or click "+ Add Logo Link"</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {form.custom_links.map((item, idx) => {
                      const detectedKey = detectBrandKey(item.icon, item.label, item.url)
                      return (
                        <div key={idx} className="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="w-7 h-7 rounded-lg bg-white border border-zinc-200 flex items-center justify-center">
                                <BrandLogo brandKey={detectedKey} size={18} />
                              </span>
                              <span className="text-xs font-bold text-zinc-700">Logo #{idx + 1}</span>
                            </div>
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
                              placeholder="Label (e.g., Instagram, Reviews, Menu)"
                              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm"
                            />
                            <select
                              value={item.icon || 'auto'}
                              onChange={(e) => updateCustomLink(idx, 'icon', e.target.value)}
                              className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-sm"
                            >
                              {ICON_CHOICES.map((ic) => (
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
                            Highlight tile in Brand Accent Color
                          </label>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: Design & Themes */}
            {activeTab === 'theme' && (
              <div className="space-y-6">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold uppercase text-zinc-500 mb-2.5">
                    <Sparkles className="w-3.5 h-3.5" /> Curated Designer Themes
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    {THEME_PRESETS.map((preset) => {
                      const active =
                        safeBg === preset.bg_color &&
                        safeAccent === preset.theme_color &&
                        form.bg_pattern === preset.bg_pattern
                      return (
                        <button
                          type="button"
                          key={preset.id}
                          onClick={() => applyThemePreset(preset)}
                          className={`p-2 rounded-xl border text-center transition ${
                            active ? 'border-zinc-950 ring-2 ring-zinc-950/20' : 'border-zinc-200 hover:border-zinc-400'
                          }`}
                        >
                          <div
                            style={getBackgroundStyle(preset.bg_color, preset.bg_pattern, preset.theme_color)}
                            className="h-12 rounded-lg mb-1.5 flex items-center justify-center border border-black/10"
                          >
                            <span
                              style={{ backgroundColor: preset.theme_color }}
                              className="w-4 h-4 rounded-full border border-white shadow"
                            />
                          </div>
                          <p className="text-[11px] font-semibold text-zinc-900 truncate">{preset.name}</p>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-zinc-100">
                  <div>
                    <label className="block text-xs font-bold uppercase text-zinc-500 mb-2">
                      Profile Background Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={safeBg}
                        onChange={(e) => updateField('bg_color', e.target.value)}
                        className="h-10 w-14 rounded-lg border border-zinc-300 p-0.5 cursor-pointer"
                      />
                      <input
                        value={form.bg_color}
                        onChange={(e) => updateField('bg_color', e.target.value)}
                        className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-zinc-500 mb-2">
                      Accent & Save Button Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={safeAccent}
                        onChange={(e) => updateField('theme_color', e.target.value)}
                        className="h-10 w-14 rounded-lg border border-zinc-300 p-0.5 cursor-pointer"
                      />
                      <input
                        value={form.theme_color}
                        onChange={(e) => updateField('theme_color', e.target.value)}
                        className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-zinc-500 mb-2">
                    Profile Pattern
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {BG_PATTERNS.map((pat) => (
                      <button
                        type="button"
                        key={pat.id}
                        onClick={() => updateField('bg_pattern', pat.id)}
                        className={`p-2.5 rounded-xl border text-left transition flex items-center gap-2 ${
                          form.bg_pattern === pat.id
                            ? 'border-zinc-950 bg-zinc-950 text-white'
                            : 'border-zinc-200 hover:border-zinc-400'
                        }`}
                      >
                        <div
                          style={getBackgroundStyle(safeBg, pat.id, safeAccent)}
                          className="w-6 h-6 rounded-md border border-white/20 shrink-0"
                        />
                        <span className="text-[11px] font-semibold truncate">{pat.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: Offerings & Gallery */}
            {activeTab === 'extras' && (
              <div className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700">Address (Optional)</label>
                    <input value={form.address} onChange={(e) => updateField('address', e.target.value)} placeholder="Model Town, Jalandhar" className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700">Timings (Optional)</label>
                    <input value={form.business_hours} onChange={(e) => updateField('business_hours', e.target.value)} placeholder="Mon–Sat: 10 AM – 7 PM" className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm" />
                  </div>
                </div>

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
              </div>
            )}
          </form>
        </div>

        {/* Live Full-Screen Profile Preview with Real Brand Logos */}
        <div className="lg:col-span-5 sticky top-20">
          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-zinc-500 mb-2">
            <Smartphone className="w-3.5 h-3.5" /> Live Mrcards Profile Preview
          </div>
          <div className="mx-auto w-[320px] rounded-[2.4rem] border-[8px] border-zinc-950 bg-black shadow-2xl overflow-hidden">
            <div
              style={previewBgStyle}
              className={`h-[580px] flex flex-col justify-between overflow-y-auto ${
                previewLight ? 'text-zinc-900' : 'text-white'
              }`}
            >
              <div>
                <div style={{ backgroundColor: safeAccent }} className="h-28 relative overflow-hidden">
                  {form.banner_url && <img src={form.banner_url} alt="Cover" className="w-full h-full object-cover" />}
                  {form.logo_url && <img src={form.logo_url} alt="Logo" className="absolute top-2.5 left-2.5 h-7 w-auto object-contain bg-white/95 rounded-lg px-2 py-0.5 shadow" />}
                </div>

                <div className="px-4 text-center -mt-10 relative z-10">
                  {form.avatar_url ? (
                    <img
                      src={form.avatar_url}
                      alt="Avatar"
                      style={{ borderColor: safeBg }}
                      className="w-20 h-20 mx-auto rounded-full object-cover border-4 shadow bg-zinc-900"
                    />
                  ) : (
                    <div
                      style={{ backgroundColor: safeAccent, color: previewText, borderColor: safeBg }}
                      className="w-20 h-20 mx-auto rounded-full border-4 shadow flex items-center justify-center text-2xl font-bold"
                    >
                      {(form.full_name || 'M').charAt(0)}
                    </div>
                  )}
                  <h3 className="mt-2 font-bold text-base">{form.full_name || 'Client Name'}</h3>
                  <p className="text-xs opacity-75">{form.job_title || 'Designation'} {form.company ? `• ${form.company}` : ''}</p>
                  {form.bio && <p className="text-[11px] opacity-65 mt-1.5 line-clamp-2">{form.bio}</p>}
                </div>

                {/* Live Real Brand Logos Grid */}
                <div className="px-4 mt-4 grid grid-cols-4 gap-2">
                  {(previewIcons.length > 0
                    ? previewIcons
                    : [
                        { label: 'Call', brandKey: 'phone' },
                        { label: 'WhatsApp', brandKey: 'whatsapp' },
                        { label: 'Instagram', brandKey: 'instagram' },
                        { label: 'Reviews', brandKey: 'review' },
                      ]
                  )
                    .slice(0, 8)
                    .map((lk, i) => (
                      <div key={i} className="flex flex-col items-center">
                        <div
                          style={lk.highlight ? { backgroundColor: safeAccent } : {}}
                          className={`w-11 h-11 rounded-xl border flex items-center justify-center ${
                            lk.highlight
                              ? 'border-transparent'
                              : previewLight
                              ? 'bg-white/90 border-black/10'
                              : 'bg-white/10 border-white/10'
                          }`}
                        >
                          <BrandLogo
                            brandKey={lk.brandKey}
                            size={22}
                            monochromeColor={lk.highlight ? previewText : null}
                          />
                        </div>
                        <span className="text-[9px] mt-1 truncate w-full text-center opacity-80">{lk.label}</span>
                      </div>
                    ))}
                </div>
              </div>

              <div
                className={`px-4 py-2.5 border-t flex items-center justify-between ${
                  previewLight ? 'bg-white/80 border-black/10' : 'bg-black/60 border-white/10'
                }`}
              >
                <div className="p-2 rounded-xl border border-current/15">
                  <Share2 className="w-3.5 h-3.5" />
                </div>
                <div
                  style={{ backgroundColor: safeAccent, color: previewText }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Save Contact
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
