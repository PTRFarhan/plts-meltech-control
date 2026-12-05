import React, { useState } from 'react'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth'
import { Sun, Lock, Mail, Settings2, PlayCircle, AlertCircle, CheckCircle2, Sparkles } from 'lucide-react'
import {
  auth,
  googleProvider,
  isFirebaseConfigured,
  getFirebaseConfig,
  saveFirebaseConfigOverride,
  clearFirebaseConfigOverride,
} from '../firebase'

export default function LoginView({ onDemoLogin }) {
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showSetup, setShowSetup] = useState(false)
  const [cfgText, setCfgText] = useState(() => JSON.stringify(getFirebaseConfig(), null, 2))
  const [setupMsg, setSetupMsg] = useState('')

  const configured = isFirebaseConfigured()

  const handleEmailAuth = async (e) => {
    e.preventDefault()
    if (!configured || !auth) {
      setError('Firebase belum dikonfigurasi. Klik "Setup Firebase" di bawah atau gunakan Mode Demo.')
      return
    }
    setError('')
    setLoading(true)
    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, email, password)
      } else {
        await signInWithEmailAndPassword(auth, email, password)
      }
    } catch (err) {
      setError(err.message || 'Gagal autentikasi Firebase')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async () => {
    if (!configured || !auth || !googleProvider) {
      setError('Firebase belum dikonfigurasi. Klik "Setup Firebase" di bawah atau gunakan Mode Demo.')
      return
    }
    setError('')
    setLoading(true)
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (err) {
      setError(err.message || 'Gagal login dengan Google')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveFirebaseCfg = () => {
    try {
      // Mendukung tempel langsung objek JS atau JSON dari Firebase Console
      let cleaned = cfgText.trim()
      if (cleaned.includes('firebaseConfig')) {
        cleaned = cleaned.replace(/^[\s\S]*?=\s*/, '').replace(/;?\s*$/, '')
      }
      // Ubah key tanpa tanda kutip menjadi JSON valid jika user tempel dari Firebase SDK snippet
      cleaned = cleaned.replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":').replace(/'/g, '"')
      const parsed = JSON.parse(cleaned)
      if (!parsed.apiKey || !parsed.databaseURL) {
        setSetupMsg('Error: apiKey dan databaseURL wajib ada.')
        return
      }
      saveFirebaseConfigOverride(parsed)
      setSetupMsg('Tersimpan! Memuat ulang aplikasi...')
      setTimeout(() => window.location.reload(), 600)
    } catch {
      setSetupMsg('Format JSON/Config tidak valid. Pastikan apiKey dan databaseURL benar.')
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 relative overflow-hidden flex items-center justify-center p-4">
      {/* Latar belakang gradien dekoratif */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-7 shadow-2xl">
          {/* Header Logo */}
          <div className="flex items-center gap-3.5 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/25">
              <Sun className="w-7 h-7 text-slate-950" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-white">PLTS MELTECH</h1>
              <p className="text-xs text-slate-400">ITERA HERO • Remote Control &amp; Telemetry</p>
            </div>
          </div>

          {/* Status Koneksi Firebase */}
          <div
            className={`mb-5 px-3.5 py-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
              configured
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {configured ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              <span>{configured ? 'Firebase RTDB & Auth Terhubung' : 'Firebase belum dikonfigurasi'}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowSetup((v) => !v)}
              className="underline font-semibold hover:text-white shrink-0 flex items-center gap-1"
            >
              <Settings2 className="w-3.5 h-3.5" />
              Setup
            </button>
          </div>

          {showSetup && (
            <div className="mb-5 p-4 rounded-2xl bg-slate-950/90 border border-slate-700 space-y-3">
              <div className="text-xs text-slate-300 font-medium">
                Tempel <code className="text-amber-300">firebaseConfig</code> dari Firebase Console (Project Settings):
              </div>
              <textarea
                rows={6}
                value={cfgText}
                onChange={(e) => setCfgText(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 p-2.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-500"
                placeholder='{"apiKey":"...","authDomain":"...","databaseURL":"https://...firebaseio.com","projectId":"..."}'
              />
              {setupMsg && <p className="text-xs text-amber-300">{setupMsg}</p>}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSaveFirebaseCfg}
                  className="flex-1 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition"
                >
                  Simpan &amp; Hubungkan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearFirebaseConfigOverride()
                    window.location.reload()
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition"
                >
                  Reset
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Tombol Login Google */}
          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleLogin}
            className="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-semibold text-sm flex items-center justify-center gap-3 transition shadow-md disabled:opacity-60 cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
              />
            </svg>
            Masuk dengan Google
          </button>

          <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
            <div className="flex-1 h-px bg-slate-800" />
            <span>atau email &amp; password</span>
            <div className="flex-1 h-px bg-slate-800" />
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@plts-meltech.id"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-sm text-white focus:outline-none focus:border-amber-500 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-sm transition shadow-lg shadow-amber-500/20 disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'Memproses...' : isRegister ? 'Daftar Akun Baru' : 'Masuk ke Dashboard'}
            </button>
          </form>

          <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
            <button
              type="button"
              onClick={() => setIsRegister((v) => !v)}
              className="hover:text-amber-400 transition cursor-pointer"
            >
              {isRegister ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar'}
            </button>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800/80">
            <button
              type="button"
              onClick={onDemoLogin}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <PlayCircle className="w-4 h-4 text-emerald-400" />
              Coba Mode Demo (Simulasi Live Sensor)
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
