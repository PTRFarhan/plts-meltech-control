import React, { useEffect, useState } from 'react'
import {
  CalendarClock,
  Sun,
  PlugZap,
  Fan,
  RotateCcw,
  Monitor,
  ShieldAlert,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'
import { DEFAULT_SETTINGS, HARI_LABEL, validateSettings } from '../config/defaultSettings'

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-2.5 cursor-pointer"
    >
      <div
        className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
          checked ? 'bg-emerald-500' : 'bg-slate-700'
        }`}
      >
        <div
          className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </div>
      {label && <span className="text-xs font-medium text-slate-200">{label}</span>}
    </button>
  )
}

function SectionCard({ icon: Icon, title, subtitle, colorClass, children }) {
  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-4">
      <div className="flex items-start gap-3 border-b border-slate-800/80 pb-3">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${colorClass}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white">{title}</h3>
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  )
}

export default function SettingsView({ settings, onSaveSettings }) {
  const [draft, setDraft] = useState(settings)
  const [saving, setSaving] = useState(false)
  const [statusMsg, setStatusMsg] = useState(null)

  useEffect(() => {
    setDraft(settings)
  }, [settings])

  const updateSection = (section, field, value) => {
    setDraft((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }))
  }

  const toggleDay = (dayIdx) => {
    const current = draft.reboot.hari || []
    const next = current.includes(dayIdx)
      ? current.filter((d) => d !== dayIdx)
      : [...current, dayIdx].sort((a, b) => a - b)
    updateSection('reboot', 'hari', next)
  }

  const errors = validateSettings(draft)

  const handleSave = async () => {
    if (errors.length > 0) {
      setStatusMsg({ type: 'error', text: errors[0] })
      return
    }
    setSaving(true)
    setStatusMsg(null)
    try {
      await onSaveSettings(draft)
      setStatusMsg({ type: 'ok', text: 'Pengaturan berhasil disimpan ke Firebase & siap disinkronkan ke Raspberry Pi!' })
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Gagal menyimpan pengaturan' })
    } finally {
      setSaving(false)
    }
  }

  const handleResetDefault = () => {
    if (window.confirm('Kembalikan semua pengaturan ke nilai default pabrik (user_settings.py)?')) {
      setDraft(JSON.parse(JSON.stringify(DEFAULT_SETTINGS)))
      setStatusMsg({ type: 'ok', text: 'Nilai default dimuat. Klik Simpan Perubahan untuk menerapkan.' })
    }
  }

  return (
    <div className="space-y-5">
      {/* Header Aksi */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white">Pengaturan Operasional PLTS</h2>
          <p className="text-xs text-slate-400">
            Mewakili seluruh parameter <code className="text-amber-300">config/pengaturan_user.json</code> pada HMI Raspberry Pi.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleResetDefault}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reset Default
          </button>
          <button
            type="button"
            disabled={saving || errors.length > 0}
            onClick={handleSave}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20 disabled:opacity-50 transition cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </div>

      {/* Pesan Validasi / Status */}
      {errors.length > 0 && (
        <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs space-y-1">
          <div className="font-bold flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4" /> Periksa kembali input berikut:
          </div>
          <ul className="list-disc list-inside space-y-0.5">
            {errors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      {statusMsg && (
        <div
          className={`p-3.5 rounded-2xl border text-xs flex items-center gap-2 ${
            statusMsg.type === 'ok'
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
          }`}
        >
          {statusMsg.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 1. Jadwal Sumber */}
        <SectionCard
          icon={CalendarClock}
          title="Jadwal Sumber (PLTS / PLN)"
          subtitle="Di dalam rentang jam akan memakai mode pilihan; di luar rentang memakai kebalikannya."
          colorClass="bg-amber-500/15 text-amber-400"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Jam Mulai</label>
              <input
                type="time"
                value={draft.jadwal.jam_mulai}
                onChange={(e) => updateSection('jadwal', 'jam_mulai', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Jam Selesai</label>
              <input
                type="time"
                value={draft.jadwal.jam_selesai}
                onChange={(e) => updateSection('jadwal', 'jam_selesai', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono-num"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Mode Dalam Jadwal</label>
            <div className="grid grid-cols-2 gap-2">
              {['PLTS', 'PLN'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => updateSection('jadwal', 'mode_dalam_jadwal', m)}
                  className={`py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    draft.jadwal.mode_dalam_jadwal === m
                      ? 'bg-amber-500 text-slate-950 border-transparent'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </SectionCard>

        {/* 2. Mode PLTS */}
        <SectionCard
          icon={Sun}
          title="Syarat Baterai Mode PLTS"
          subtitle="Histeresis SOC untuk mencegah switching bolak-balik (jeglek)."
          colorClass="bg-emerald-500/15 text-emerald-400"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">SOC Mulai PLTS (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                step={1}
                value={draft.mode_plts.soc_mulai}
                onChange={(e) => updateSection('mode_plts', 'soc_mulai', Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">SOC Berhenti / Pindah PLN (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                step={1}
                value={draft.mode_plts.soc_berhenti}
                onChange={(e) => updateSection('mode_plts', 'soc_berhenti', Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono-num"
              />
            </div>
          </div>
        </SectionCard>

        {/* 3. Mode PLN & Mati Lampu */}
        <SectionCard
          icon={PlugZap}
          title="Mode PLN &amp; Backup Mati Lampu"
          subtitle="Penggunaan baterai di luar jam jadwal serta respon otomatis saat PLN padam."
          colorClass="bg-purple-500/15 text-purple-400"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300">Tetap pakai PLTS di luar jadwal jika baterai cukup</span>
              <Toggle
                checked={draft.mode_pln.pakai_baterai}
                onChange={(v) => updateSection('mode_pln', 'pakai_baterai', v)}
              />
            </div>
            {draft.mode_pln.pakai_baterai && (
              <div className="grid grid-cols-2 gap-3 pl-2 border-l-2 border-purple-500/40">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">SOC Mulai (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={draft.mode_pln.soc_mulai}
                    onChange={(e) => updateSection('mode_pln', 'soc_mulai', Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">SOC Berhenti (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={draft.mode_pln.soc_berhenti}
                    onChange={(e) => updateSection('mode_pln', 'soc_berhenti', Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono-num"
                  />
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
              <span className="text-xs text-slate-300">Auto pindah PLTS saat PLN padam (Mati Lampu)</span>
              <Toggle
                checked={draft.mode_pln.mati_lampu_auto_plts}
                onChange={(v) => updateSection('mode_pln', 'mati_lampu_auto_plts', v)}
              />
            </div>
            {draft.mode_pln.mati_lampu_auto_plts && (
              <div className="grid grid-cols-2 gap-3 pl-2 border-l-2 border-amber-500/40">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">SOC Mulai Mati Lampu (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={draft.mode_pln.mati_lampu_soc_mulai}
                    onChange={(e) => updateSection('mode_pln', 'mati_lampu_soc_mulai', Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">SOC Berhenti Mati Lampu (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={draft.mode_pln.mati_lampu_soc_berhenti}
                    onChange={(e) => updateSection('mode_pln', 'mati_lampu_soc_berhenti', Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono-num"
                  />
                </div>
              </div>
            )}
          </div>
        </SectionCard>

        {/* 4. Kipas Pendingin */}
        <SectionCard
          icon={Fan}
          title="Jadwal Kipas Pendingin (GPIO 26)"
          subtitle="SSR kipas panel menyala otomatis pada rentang jam berikut."
          colorClass="bg-sky-500/15 text-sky-400"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-300">Aktifkan Jadwal Kipas Otomatis</span>
            <Toggle checked={draft.kipas.enabled} onChange={(v) => updateSection('kipas', 'enabled', v)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Jam Mulai</label>
              <input
                type="time"
                disabled={!draft.kipas.enabled}
                value={draft.kipas.jam_mulai}
                onChange={(e) => updateSection('kipas', 'jam_mulai', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono-num disabled:opacity-40"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Jam Selesai</label>
              <input
                type="time"
                disabled={!draft.kipas.enabled}
                value={draft.kipas.jam_selesai}
                onChange={(e) => updateSection('kipas', 'jam_selesai', e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono-num disabled:opacity-40"
              />
            </div>
          </div>
        </SectionCard>

        {/* 5. Reboot Otomatis */}
        <SectionCard
          icon={RotateCcw}
          title="Reboot Otomatis Raspberry Pi"
          subtitle="Dijalankan oleh hmi_supervisor.py sesuai jadwal hari & jam."
          colorClass="bg-rose-500/15 text-rose-400"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-300">Aktifkan Reboot Terjadwal</span>
            <Toggle checked={draft.reboot.enabled} onChange={(v) => updateSection('reboot', 'enabled', v)} />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Jam Reboot</label>
            <input
              type="time"
              disabled={!draft.reboot.enabled}
              value={draft.reboot.jam}
              onChange={(e) => updateSection('reboot', 'jam', e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono-num disabled:opacity-40"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Hari Aktif</label>
            <div className="grid grid-cols-7 gap-1.5">
              {HARI_LABEL.map((lbl, idx) => {
                const active = (draft.reboot.hari || []).includes(idx)
                return (
                  <button
                    key={lbl}
                    type="button"
                    disabled={!draft.reboot.enabled}
                    onClick={() => toggleDay(idx)}
                    className={`py-2 rounded-xl text-[11px] font-bold transition cursor-pointer disabled:opacity-40 ${
                      active ? 'bg-rose-500 text-white' : 'bg-slate-950 border border-slate-800 text-slate-400'
                    }`}
                  >
                    {lbl}
                  </button>
                )
              })}
            </div>
          </div>
        </SectionCard>

        {/* 6. Pengaman Switching & HMI */}
        <SectionCard
          icon={ShieldAlert}
          title="Pengaman Switching &amp; Aplikasi HMI"
          subtitle="Anti-kedip saat perpindahan sumber dan perilaku supervisor HMI."
          colorClass="bg-indigo-500/15 text-indigo-400"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Siklus Konfirmasi (detik)</label>
              <input
                type="number"
                min={1}
                max={30}
                value={draft.pengaman.siklus_konfirmasi}
                onChange={(e) => updateSection('pengaman', 'siklus_konfirmasi', Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Jeda Minimal Pindah (detik)</label>
              <input
                type="number"
                min={0}
                max={600}
                value={draft.pengaman.jeda_minimal_pindah_detik}
                onChange={(e) => updateSection('pengaman', 'jeda_minimal_pindah_detik', Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono-num"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-slate-300">Proteksi PLTS hilang (lepas ke PLN otomatis)</span>
            <Toggle
              checked={draft.pengaman.proteksi_plts_hilang}
              onChange={(v) => updateSection('pengaman', 'proteksi_plts_hilang', v)}
            />
          </div>

          <div className="pt-2 border-t border-slate-800/80 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300 flex items-center gap-1.5">
                <Monitor className="w-3.5 h-3.5 text-slate-400" /> Buka HMI otomatis saat boot Pi
              </span>
              <Toggle
                checked={draft.hmi.buka_saat_boot}
                onChange={(v) => updateSection('hmi', 'buka_saat_boot', v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300">Buka ulang HMI jika tertutup</span>
              <Toggle
                checked={draft.hmi.buka_ulang_enabled}
                onChange={(v) => updateSection('hmi', 'buka_ulang_enabled', v)}
              />
            </div>
            {draft.hmi.buka_ulang_enabled && (
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Jeda buka ulang (detik)</label>
                <input
                  type="number"
                  min={3}
                  max={600}
                  value={draft.hmi.buka_ulang_detik}
                  onChange={(e) => updateSection('hmi', 'buka_ulang_detik', Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono-num"
                />
              </div>
            )}
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
