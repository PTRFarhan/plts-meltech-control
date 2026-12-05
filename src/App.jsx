import React, { useEffect, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import {
  Sun,
  LayoutDashboard,
  BarChart3,
  FileSpreadsheet,
  Sliders,
  LogOut,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { auth, isFirebaseConfigured } from './firebase'
import { DEFAULT_CONTROL, DEFAULT_SETTINGS } from './config/defaultSettings'
import {
  generateDemoHistory,
  saveSettingsToFirebase,
  subscribeControl,
  subscribeEvents,
  subscribeHistory,
  subscribeLiveTelemetry,
  subscribeSettings,
  updateControlInFirebase,
} from './services/pltsService'
import LoginView from './components/LoginView'
import DashboardView from './components/DashboardView'
import ChartsView from './components/ChartsView'
import HistoryCsvView from './components/HistoryCsvView'
import SettingsView from './components/SettingsView'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'charts', label: 'Grafik', icon: BarChart3 },
  { id: 'history', label: 'Riwayat & CSV', icon: FileSpreadsheet },
  { id: 'settings', label: 'Pengaturan', icon: Sliders },
]

export default function App() {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured())
  const [isDemo, setIsDemo] = useState(false)
  const [activeTab, setActiveTab] = useState('dashboard')

  const [live, setLive] = useState(null)
  const [history, setHistory] = useState([])
  const [events, setEvents] = useState([])
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [control, setControl] = useState(DEFAULT_CONTROL)

  // Pantau status login Firebase
  useEffect(() => {
    if (!auth) {
      setAuthReady(true)
      return
    }
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setAuthReady(true)
      if (u) setIsDemo(false)
    })
    return () => unsub()
  }, [])

  // Subscribe data real dari Firebase RTDB
  useEffect(() => {
    if (!user || isDemo) return
    const u1 = subscribeLiveTelemetry(setLive)
    const u2 = subscribeHistory(500, setHistory)
    const u3 = subscribeEvents(100, setEvents)
    const u4 = subscribeSettings(setSettings)
    const u5 = subscribeControl(setControl)
    return () => {
      u1()
      u2()
      u3()
      u4()
      u5()
    }
  }, [user, isDemo])

  // Simulasi live untuk Mode Demo
  useEffect(() => {
    if (!isDemo) return
    const initial = generateDemoHistory(60)
    setHistory(initial)
    setLive(initial[initial.length - 1])
    setEvents([
      {
        id: 'ev-1',
        timestamp: Date.now() - 120_000,
        type: 'MODE_SWITCH',
        message: 'Sistem berpindah otomatis ke PLTS (SOC >= 70%)',
      },
      {
        id: 'ev-2',
        timestamp: Date.now() - 300_000,
        type: 'SETTINGS_UPDATED',
        message: 'Pengaturan jadwal PLTS diperbarui (Mode Demo)',
      },
    ])

    const timer = setInterval(() => {
      const next = generateDemoHistory(1)[0]
      next.timestamp = Date.now()
      next.id = `demo-${next.timestamp}`
      setLive(next)
      setHistory((prev) => [...prev.slice(-199), next])
    }, 3000)

    return () => clearInterval(timer)
  }, [isDemo])

  const handleSaveSettings = async (newSettings) => {
    if (isDemo) {
      setSettings(newSettings)
      setEvents((prev) => [
        {
          id: `ev-${Date.now()}`,
          timestamp: Date.now(),
          type: 'SETTINGS_UPDATED',
          message: 'Pengaturan disimpan (Mode Demo)',
        },
        ...prev,
      ])
      return
    }
    await saveSettingsToFirebase(newSettings, user?.email || 'user')
  }

  const handleUpdateControl = async (newControl) => {
    if (isDemo) {
      setControl(newControl)
      setEvents((prev) => [
        {
          id: `ev-${Date.now()}`,
          timestamp: Date.now(),
          type: 'CONTROL_CHANGED',
          message: `Mode kontrol diubah ke ${newControl.mode_kontrol} (Mode Demo)`,
        },
        ...prev,
      ])
      return
    }
    await updateControlInFirebase(newControl, user?.email || 'user')
  }

  const handleLogout = async () => {
    if (isDemo) {
      setIsDemo(false)
      return
    }
    if (auth) await signOut(auth)
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-sm">
        Memuat PLTS MELTECH...
      </div>
    )
  }

  if (!user && !isDemo) {
    return <LoginView onDemoLogin={() => setIsDemo(true)} />
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20 md:pb-6">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-slate-950/85 backdrop-blur-xl border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-md shadow-amber-500/20">
              <Sun className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight text-white">PLTS MELTECH</div>
              <div className="text-[11px] text-slate-400 hidden sm:block">ITERA HERO • Smart Hybrid Control</div>
            </div>
          </div>

          {/* Nav Desktop */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-900/80 border border-slate-800 p-1 rounded-xl">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
                    active ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              )
            })}
          </nav>

          {/* Status & User */}
          <div className="flex items-center gap-3">
            <div
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                isDemo
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                  : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              }`}
            >
              {isDemo ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
              {isDemo ? 'Mode Demo' : 'Firebase Live'}
            </div>

            <div className="text-right hidden sm:block">
              <div className="text-xs font-semibold text-slate-200 max-w-[150px] truncate">
                {isDemo ? 'Demo Operator' : user?.displayName || user?.email}
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Keluar"
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-rose-400 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'dashboard' && (
          <DashboardView
            live={live}
            control={control}
            onUpdateControl={handleUpdateControl}
            isDemo={isDemo}
          />
        )}
        {activeTab === 'charts' && <ChartsView history={history} />}
        {activeTab === 'history' && <HistoryCsvView history={history} events={events} />}
        {activeTab === 'settings' && (
          <SettingsView settings={settings} onSaveSettings={handleSaveSettings} />
        )}
      </main>

      {/* Bottom Nav Mobile */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-slate-950/95 backdrop-blur-xl border-t border-slate-800 grid grid-cols-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`py-2.5 flex flex-col items-center gap-1 text-[11px] font-medium cursor-pointer ${
                active ? 'text-amber-400' : 'text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </button>
          )
        })}
      </nav>
    </div>
  )
}
