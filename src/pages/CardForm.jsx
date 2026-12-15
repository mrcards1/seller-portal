import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import {
  Upload, Check, Plus, Trash2, Smartphone, Image as ImageIcon,
  Loader2, ArrowUp, ArrowDown, Link2
} from 'lucide-react'
import { supabase } from '../supabaseClient'

const TEMPLATES = [
  { id: 'classic', name: 'Classic Clean', desc: 'Crisp white card with brand banner' },
  { id: 'dark', name: 'Matte Dark Gold', desc: 'Luxury dark theme with bold contrast' },
  { id: 'glass', name: 'Modern Gradient', desc: 'Vibrant full-card gradient backdrop' },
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
  { label: 'View Our Menu', icon: 'menu', url: 'https://' },
  { label: 'Rate Us on Google ⭐', icon: 'review', url: 'https://g.page/r/' },
  { label: 'Join WhatsApp Community', icon: 'whatsapp', url: 'https://chat.whatsapp.com/' },
  { label: 'Download Catalogue (PDF)', icon: 'pdf', url: 'https://' },
  { label: 'Book an Appointment', icon: 'booking', url: 'https://' },
]

export default function CardForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('basic')
  const [form, setForm] = useState({
    slug: '',
    template: 'classic',
    theme_color: '#0f172a',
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
    business_hours: 'Mon – Sat: 10:00 AM – 7:00 PM',
    custom_links: [],
    services: [],
    gallery: [],
    enable_lead_form: true,
    custom_cta_label: '',
    custom_cta_url: '',
  })
  const [saving, setSaving] = useState(false)
  const [uploadingField, setUploadingField] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (id) {
      supabase.from('cards').select('*').eq('id', id).single().then(({ data }) => {
        if (data) {
          const existingLinks = Array.isArray(data.custom_links) ? [...data.custom_links] : []
          // Migrate old single custom CTA if present and not yet in custom_links
          if (data.custom_cta_label && data.custom_cta_url && existingLinks.length === 0) {
            existingLinks.push({
              label: data.custom_cta_label,
              url: data.custom_cta_url,
              icon: 'link',
              highlight: true,
            })
          }
          setForm((prev) => ({
            ...prev,
            ...data,
            custom_links: existingLinks,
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
      setError(`Image upload error: ${err.message}. Make sure "card-assets" bucket is Public in Supabase.`)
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
      setError(`Gallery upload error: ${err.message}`) } finally { setUploadingField('') e.target.value = '' } }  // Custom Links Helpers const addCustomLink = (preset = null) => { setForm((prev) => ({ ...prev, custom_links: [ ...prev.custom_links, preset ? { label: preset.label, url: preset.url, icon: preset.icon, highlight: false } : { label: '', url: '', icon: 'link', highlight: false }, ], })) }  const updateCustomLink = (idx, key, val) => { const updated = [...form.custom_links] updated[idx] = { ...updated[idx], [key]: val } setForm({ ...form, custom_links: updated }) }  const moveCustomLink = (idx, dir) => { const target = idx + dir if (target < 0 \vert{}\vert{} target >= form.custom_links.length) return const updated = [...form.custom_links] const temp = updated[idx] updated[idx] = updated[target] updated[target] = temp setForm({ ...form, custom_links: updated }) }  const removeCustomLink = (idx) => { setForm({ ...form, custom_links: form.custom_links.filter((_, i) => i !== idx) }) }  // Services Helpers const addService = () => { setForm((prev) => ({ ...prev, services: [...prev.services, { title: '', price: '', desc: '' }], })) }  const updateService = (idx, key, val) => { const updated = [...form.services] updated[idx][key] = val setForm({ ...form, services: updated }) }  const removeService = (idx) => { setForm({ ...form, services: form.services.filter((_, i) => i !== idx) }) }  const handleNameChange = (val) => { if (!id && (!form.slug \vert{}\vert{} form.slug === form.full_name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-'))) { const autoSlug = val.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-\vert{}-$/g, '') setForm({ ...form, full_name: val, slug: autoSlug }) } else { setForm({ ...form, full_name: val }) } }  const normalizeUrl = (raw) => { const trimmed = (raw \vert{}\vert{} '').trim() if (!trimmed) return '' if (/^(https?:\/\/\vert{}mailto:\vert{}tel:\vert{}upi:\/\/\vert{}whatsapp:\/\/)/i.test(trimmed)) return trimmed return `https://${trimmed}`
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
    <div className="min-h-screen bg-slate-100">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between sticky top-0 z-20">
        <div>
          <h1 className="text-lg font-bold text-slate-900">
            {id ? 'Edit Customer Profile' : 'Fast Customer Card Builder'}
          </h1>
          <p className="text-xs text-slate-500">Add unlimited links (Menu, WhatsApp, Reviews, Booking, PDFs) with live preview</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/dashboard" className="px-3.5 py-2 text-sm text-slate-600 hover:text-slate-900">
            Cancel
          </Link>
          <button
            onClick={handleSave}
            disabled={saving || !!uploadingField}
            className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save & Generate QR'}
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-4 sm:p-6 grid lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Editor Form */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
          {error && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>}

          {/* Section Tabs */}
          <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl mb-6 overflow-x-auto">
            {[
              { id: 'basic', label: '1. Brand & Photos' },
              { id: 'links', label: `2. Custom Links (${form.custom_links.length})` },
              { id: 'contact', label: '3. Contact & Socials' },
              { id: 'services', label: '4. Services & Gallery' },
            ].map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  activeTab === t.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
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
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-2">Card Theme</label>
                  <div className="grid sm:grid-cols-3 gap-2.5">
                    {TEMPLATES.map((tpl) => (
                      <button
                        type="button"
                        key={tpl.id}
                        onClick={() => updateField('template', tpl.id)}
                        className={`p-3 rounded-xl border text-left transition ${ form.template === tpl.id ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 hover:border-slate-400' }`} > <div className="flex justify-between items-center font-semibold text-xs"> {tpl.name} {form.template === tpl.id && <Check className="w-3.5 h-3.5" />} </div> <p className={`text-[11px] mt-1 ${form.template === tpl.id ? 'text-slate-300' : 'text-slate-500'}`}>
                          {tpl.desc}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Client Full Name *</label>
                    <input
                      required
                      value={form.full_name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="Rahul Sharma"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Unique URL Slug *</label>
                    <input
                      required
                      value={form.slug}
                      onChange={(e) => updateField('slug', e.target.value)}
                      placeholder="rahul-sharma"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Designation</label>
                    <input value={form.job_title} onChange={(e) => updateField('job_title', e.target.value)} placeholder="Founder / CEO" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Company</label>
                    <input value={form.company} onChange={(e) => updateField('company', e.target.value)} placeholder="Apex Studio" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Brand Color</label>
                    <div className="flex items-center gap-1.5 mt-1">
                      <input type="color" value={form.theme_color} onChange={(e) => updateField('theme_color', e.target.value)} className="h-9 w-12 rounded border border-slate-300 p-0.5 cursor-pointer" />
                      <input value={form.theme_color} onChange={(e) => updateField('theme_color', e.target.value)} className="w-full rounded-lg border border-slate-300 px-2 py-2 text-xs font-mono" />
                    </div>
                  </div>
                </div>

                {/* Image Uploaders */}
                <div className="grid sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  {[
                    { key: 'avatar_url', label: 'Profile Photo' },
                    { key: 'banner_url', label: 'Cover Banner' },
                    { key: 'logo_url', label: 'Company Logo' },
                  ].map((item) => (
                    <div key={item.key} className="bg-white p-3 rounded-lg border border-slate-200 text-center">
                      <p className="text-xs font-semibold text-slate-700 mb-2">{item.label}</p>
                      {form[item.key] ? (
                        <div className="relative group mb-2">
                          <img
                            src={form[item.key]}
                            alt={item.label}
                            className="h-16 w-full object-cover rounded-md border border-slate-200"
                          />
                          <button
                            type="button"
                            onClick={() => updateField(item.key, '')}
                            className="mt-1 text-[11px] text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <div className="h-16 flex items-center justify-center rounded-md bg-slate-50 border border-dashed border-slate-300 mb-2 text-slate-400">
                          <ImageIcon className="w-5 h-5" />
                        </div>
                      )}
                      <label className="inline-flex items-center justify-center gap-1.5 w-full rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 cursor-pointer">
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
                  <label className="block text-sm font-medium text-slate-700">About / Bio</label>
                  <textarea
                    rows={2}
                    value={form.bio}
                    onChange={(e) => updateField('bio', e.target.value)}
                    placeholder="Helping businesses scale with digital solutions..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </>
            )}

            {/* NEW TAB: Unlimited Custom Links (Menu, WhatsApp, Any Link) */}
            {activeTab === 'links' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">Custom Action Buttons & Links</h2>
                    <p className="text-xs text-slate-500">Add a restaurant menu, WhatsApp group, Google review, PDF, or any link</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addCustomLink()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <Plus className="w-4 h-4" /> Add Custom Link
                  </button>
                </div>

                {/* One-Click Quick Presets */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <p className="text-[11px] font-semibold uppercase text-slate-500 mb-2">Quick Add Templates:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PRESETS.map((preset, i) => (
                      <button
                        type="button"
                        key={i}
                        onClick={() => addCustomLink(preset)}
                        className="text-xs bg-white border border-slate-200 hover:border-slate-400 px-2.5 py-1 rounded-full text-slate-700 font-medium transition"
                      >
                        + {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {form.custom_links.length === 0 ? (
                  <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                    <Link2 className="w-6 h-6 text-slate-400 mx-auto mb-1.5" />
                    <p className="text-sm font-medium text-slate-600">No custom links added yet</p>
                    <p className="text-xs text-slate-400 mt-0.5">Click "+ Add Custom Link" or pick a quick preset above</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {form.custom_links.map((item, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-500">Button #{idx + 1}</span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveCustomLink(idx, -1)}
                              disabled={idx === 0}
                              className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30"
                              title="Move Up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveCustomLink(idx, 1)}
                              disabled={idx === form.custom_links.length - 1}
                              className="p-1 text-slate-500 hover:text-slate-900 disabled:opacity-30"
                              title="Move Down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeCustomLink(idx)}
                              className="p-1 text-red-500 hover:bg-red-50 rounded"
                              title="Remove"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600">Button Title *</label>
                            <input
                              required
                              value={item.label}
                              onChange={(e) => updateCustomLink(idx, 'label', e.target.value)}
                              placeholder="e.g., View Digital Menu"
                              className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600">Button Icon</label>
                            <select
                              value={item.icon || 'link'}
                              onChange={(e) => updateCustomLink(idx, 'icon', e.target.value)}
                              className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                            >
                              {LINK_ICONS.map((ic) => (
                                <option key={ic.id} value={ic.id}>{ic.label}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-slate-600">Destination URL (Any Link) *</label>
                          <input
                            required
                            value={item.url}
                            onChange={(e) => updateCustomLink(idx, 'url', e.target.value)}
                            placeholder="https://wa.me/91... or https://yourmenu.com"
                            className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-mono"
                          />
                        </div>

                        <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-0.5">
                          <input
                            type="checkbox"
                            checked={!!item.highlight}
                            onChange={(e) => updateCustomLink(idx, 'highlight', e.target.checked)}
                            className="rounded accent-slate-900"
                          />
                          Highlight this button in Brand Color (stands out at the top)
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'contact' && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Phone Number</label>
                    <input value={form.phone} onChange={(e) => updateField('phone', e.target.value)} placeholder="+919876543210" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">WhatsApp (91 + 10 digits)</label>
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
                    <input value={form.upi_id} onChange={(e) => updateField('upi_id', e.target.value)} placeholder="merchant@okicici" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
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
                  <div>
                    <label className="block text-sm font-medium text-slate-700">YouTube URL</label>
                    <input value={form.youtube} onChange={(e) => updateField('youtube', e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Facebook URL</label>
                    <input value={form.facebook} onChange={(e) => updateField('facebook', e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Office / Shop Address</label>
                    <input value={form.address} onChange={(e) => updateField('address', e.target.value)} placeholder="Model Town, Jalandhar" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Business Hours</label>
                    <input value={form.business_hours} onChange={(e) => updateField('business_hours', e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'services' && (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-semibold text-slate-800">Products / Services Showcase</label>
                    <button type="button" onClick={addService} className="inline-flex items-center gap-1 text-xs bg-slate-900 text-white px-3 py-1.5 rounded-lg">
                      <Plus className="w-3.5 h-3.5" /> Add Item
                    </button>
                  </div>
                  {form.services.length === 0 && (
                    <p className="text-xs text-slate-400 bg-slate-50 p-4 rounded-xl border border-dashed">
                      No services added yet. Click "+ Add Item" to showcase client offerings with pricing.
                    </p>
                  )}
                  <div className="space-y-3">
                    {form.services.map((srv, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                        <div className="flex gap-2">
                          <input
                            placeholder="Service / Product Name"
                            value={srv.title}
                            onChange={(e) => updateService(idx, 'title', e.target.value)}
                            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                          />
                          <input
                            placeholder="Price (e.g. ₹999)"
                            value={srv.price}
                            onChange={(e) => updateService(idx, 'price', e.target.value)}
                            className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                          />
                          <button type="button" onClick={() => removeService(idx)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <input
                          placeholder="Short description..."
                          value={srv.desc}
                          onChange={(e) => updateService(idx, 'desc', e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-semibold text-slate-800">Portfolio / Photo Gallery</label>
                    <label className="inline-flex items-center gap-1.5 text-xs bg-slate-900 text-white px-3 py-1.5 rounded-lg cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingField === 'gallery' ? 'Uploading...' : 'Upload Photos'}
                      <input type="file" multiple accept="image/*" onChange={handleGalleryUpload} className="hidden" />
                    </label>
                  </div>
                  {form.gallery.length > 0 && (
                    <div className="grid grid-cols-3 gap-2">
                      {form.gallery.map((imgUrl, idx) => (
                        <div key={idx} className="relative group">
                          <img src={imgUrl} alt="" className="h-20 w-full object-cover rounded-lg border" />
                          <button
                            type="button"
                            onClick={() => updateField('gallery', form.gallery.filter((_, i) => i !== idx))}
                            className="absolute top-1 right-1 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">Enable Visitor Enquiry Form</p>
                    <p className="text-xs text-slate-500">Lets visitors leave their name & phone number directly on the card</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.enable_lead_form}
                    onChange={(e) => updateField('enable_lead_form', e.target.checked)}
                    className="h-5 w-5 rounded accent-slate-900"
                  />
                </label>
              </div>
            )}
          </form>
        </div>

        {/* RIGHT COLUMN: Live Mobile Card Preview */}
        <div className="lg:col-span-5 sticky top-20">
          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 mb-2">
            <Smartphone className="w-3.5 h-3.5" /> Live Mobile Preview
          </div>
          <div className="mx-auto w-[320px] rounded-[2.2rem] border-[8px] border-slate-900 bg-white shadow-2xl overflow-hidden">
            <div className={`max-h-[600px] overflow-y-auto ${form.template === 'dark' ? 'bg-zinc-900 text-white' : 'bg-white text-slate-900'}`}> <div style={{ backgroundColor: form.theme_color }} className="h-28 relative overflow-hidden"> {form.banner_url && ( <img src={form.banner_url} alt="Cover" className="w-full h-full object-cover" /> )} {form.logo_url && ( <img src={form.logo_url} alt="Logo" className="absolute top-2.5 left-2.5 h-8 w-auto max-w-[90px] object-contain bg-white/90 rounded-md px-1.5 py-0.5 shadow" /> )} </div>  <div className="px-4 pb-5 text-center -mt-10 relative z-10"> {form.avatar_url ? ( <img src={form.avatar_url} alt="Avatar" className="w-20 h-20 mx-auto rounded-full object-cover border-4 border-white shadow bg-white" /> ) : ( <div style={{ backgroundColor: form.theme_color }} className="w-20 h-20 mx-auto rounded-full border-4 border-white shadow flex items-center justify-center text-2xl font-bold text-white"> {(form.full_name \vert{}\vert{} 'A').charAt(0)} </div> )} <h3 className="mt-2 font-bold text-base">{form.full_name \vert{}\vert{} 'Client Name'}</h3> <p className="text-xs opacity-75">{form.job_title \vert{}\vert{} 'Designation'} {form.company ? `• ${form.company}` : ''}</p>
                {form.bio && <p className="text-[11px] opacity-70 mt-2 line-clamp-2">{form.bio}</p>}

                <div style={{ backgroundColor: form.theme_color }} className="mt-3 py-2 rounded-lg text-white text-xs font-semibold">
                  Save Contact
                </div>

                {/* Live Preview of Custom Action Links */}
                {form.custom_links.length > 0 && (
                  <div className="mt-3 space-y-1.5 text-left">
                    {form.custom_links.map((lk, i) => (
                      <div
                        key={i}
                        style={lk.highlight ? { backgroundColor: form.theme_color, color: '#fff' } : {}}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold flex justify-between items-center ${
                          lk.highlight ? '' : form.template === 'dark' ? 'bg-zinc-800 text-white' : 'bg-slate-100 text-slate-800'
                        }`}
                      >
                        <span className="truncate">{lk.label || 'Custom Link'}</span>
                        <span className="text-[10px] opacity-75">↗</span>
                      </div>
                    ))}
                  </div>
                )}

                {form.services.length > 0 && (
                  <div className="mt-4 text-left space-y-1.5">
                    <p className="text-[10px] uppercase font-bold opacity-60">Services ({form.services.length})</p>
                    {form.services.slice(0, 2).map((s, i) => (
                      <div key={i} className={`p-2 rounded-lg text-xs flex justify-between ${form.template === 'dark' ? 'bg-
