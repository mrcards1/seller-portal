import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Wifi, QrCode, ShieldCheck, ArrowRight } from 'lucide-react'
import { supabase } from '../supabaseClient'

export default function AuthPage() {
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [businessName, setBusinessName] = useState('Mrcards')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error: authError } = isRegister
      ? await supabase.auth.signUp({
          email,
          password,
          options: { data: { business_name: businessName || 'Mrcards' } },
        })
      : await supabase.auth.signInWithPassword({ email, password })

    setLoading(false)
    if (authError) setError(authError.message)
    else navigate('/dashboard')
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-zinc-950 text-white">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black border-r border-zinc-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white text-zinc-950 flex items-center justify-center font-black text-xl tracking-tighter">
            M
          </div>
          <div>
            <span className="font-bold text-xl tracking-tight block leading-none">Mrcards</span>
            <span className="text-[11px] text-zinc-400">Seller Studio</span>
          </div>
        </div>

        <div className="max-w-md space-y-6">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-white/10 text-zinc-200">
            Smart NFC & Dynamic QR Platform
          </span>
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Launch customer digital profiles in seconds.
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Create ultra-fast tap-to-connect profiles, generate print-ready dynamic QR codes, and update client links live without reprinting cards.
          </p>

          <div className="space-y-3 pt-2 text-sm text-zinc-300">
            <div className="flex items-center gap-3">
              <Wifi className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Instant NTAG NFC link provisioning</span>
            </div>
            <div className="flex items-center gap-3">
              <QrCode className="w-4 h-4 text-blue-400 shrink-0" />
              <span>1000×1000 px print-ready dynamic QR codes</span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Official brand logos, custom themes & 1-tap vCard</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-zinc-500">© {new Date().getFullYear()} Mrcards. All rights reserved.</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12 bg-white text-zinc-900">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="w-9 h-9 rounded-xl bg-zinc-950 text-white flex items-center justify-center font-black text-lg">M</div>
            <span className="font-bold text-lg tracking-tight">Mrcards</span>
          </div>

          <h2 className="text-2xl font-bold tracking-tight">
            {isRegister ? 'Create Mrcards Account' : 'Sign in to Mrcards'}
          </h2>
          <p className="text-sm text-zinc-500 mt-1">
            {isRegister ? 'Set up your workspace to manage client cards' : 'Manage your digital cards & dynamic QR codes'}
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isRegister && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600">Workspace Name</label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@mrcards.in"
                className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 py-3 text-sm font-semibold text-white hover:bg-zinc-800 transition disabled:opacity-50"
            >
              {loading ? 'Signing in...' : isRegister ? 'Create Account' : 'Open Seller Studio'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-zinc-100 text-center">
            <button
              onClick={() => { setIsRegister(!isRegister); setError('') }}
              className="text-xs font-semibold text-zinc-600 hover:text-zinc-950"
            >
              {isRegister ? 'Already have an account? Sign in' : 'Need a partner account? Register'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
