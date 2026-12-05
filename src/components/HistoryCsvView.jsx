import React, { useMemo, useState } from 'react'
import { Download, CheckSquare, Square, History, FileSpreadsheet, Filter } from 'lucide-react'
import { SENSOR_DEFINITIONS } from '../config/defaultSettings'

export default function HistoryCsvView({ history, events }) {
  const [subTab, setSubTab] = useState('telemetry') // 'telemetry' | 'events'
  const [selectedSensors, setSelectedSensors] = useState(() =>
    SENSOR_DEFINITIONS.slice(0, 13).map((s) => s.key)
  )
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const groupedSensors = useMemo(() => {
    const groups = {}
    SENSOR_DEFINITIONS.forEach((s) => {
      if (!groups[s.group]) groups[s.group] = []
      groups[s.group].push(s)
    })
    return groups
  }, [])

  const filteredHistory = useMemo(() => {
    const fromMs = dateFrom ? new Date(dateFrom).getTime() : 0
    const toMs = dateTo ? new Date(dateTo).getTime() + 86_399_999 : Infinity
    return [...history]
      .filter((r) => r.timestamp >= fromMs && r.timestamp <= toMs)
      .sort((a, b) => b.timestamp - a.timestamp)
  }, [history, dateFrom, dateTo])

  const toggleSensor = (key) => {
    setSelectedSensors((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    )
  }

  const selectPreset = (keys) => setSelectedSensors(keys)

  const handleDownloadCsv = () => {
    if (selectedSensors.length === 0) {
      alert('Pilih minimal 1 sensor untuk diunduh!')
      return
    }
    if (filteredHistory.length === 0) {
      alert('Tidak ada data riwayat pada rentang yang dipilih.')
      return
    }

    const activeDefs = SENSOR_DEFINITIONS.filter((s) => selectedSensors.includes(s.key))
    const headers = ['Waktu', ...activeDefs.map((s) => (s.unit ? `${s.label} (${s.unit})` : s.label))]

    const escapeCsv = (v) => {
      const str = String(v ?? '')
      return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
    }

    const lines = [headers.map(escapeCsv).join(',')]
    filteredHistory.forEach((row) => {
      const waktu = new Date(row.timestamp).toLocaleString('id-ID', { hour12: false })
      const cols = [waktu, ...activeDefs.map((s) => row[s.key] ?? '')]
      lines.push(cols.map(escapeCsv).join(','))
    })

    // BOM UTF-8 agar Microsoft Excel langsung membaca kolom & karakter dengan rapi
    const csvContent = '\uFEFF' + lines.join('\r\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')
    link.href = url
    link.setAttribute('download', `plts-meltech-riwayat-${stamp}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5">
      {/* Switch Tab Riwayat */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 bg-slate-900/70 border border-slate-800 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setSubTab('telemetry')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
              subTab === 'telemetry' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            Riwayat Sensor &amp; Download CSV
          </button>
          <button
            type="button"
            onClick={() => setSubTab('events')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition cursor-pointer ${
              subTab === 'events' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            <History className="w-4 h-4" />
            Log Aktivitas &amp; Pengaturan ({events.length})
          </button>
        </div>
      </div>

      {subTab === 'telemetry' ? (
        <>
          {/* Panel Pemilih Sensor CSV */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Filter className="w-4 h-4 text-amber-400" />
                  Pilih Sensor untuk Tabel &amp; Ekspor CSV
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Centang parameter sensor yang ingin diunduh. Terpilih:{' '}
                  <strong className="text-amber-400">{selectedSensors.length}</strong> sensor,{' '}
                  <strong className="text-emerald-400">{filteredHistory.length}</strong> baris data.
                </p>
              </div>

              <button
                type="button"
                onClick={handleDownloadCsv}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download CSV ({selectedSensors.length} Sensor)
              </button>
            </div>

            {/* Preset Cepat & Filter Tanggal */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => selectPreset(SENSOR_DEFINITIONS.map((s) => s.key))}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
                >
                  Pilih Semua
                </button>
                <button
                  type="button"
                  onClick={() => selectPreset([])}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 cursor-pointer"
                >
                  Kosongkan
                </button>
                <button
                  type="button"
                  onClick={() => selectPreset(['pv_tegangan', 'pv_arus', 'pv_daya'])}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-xs text-amber-300 cursor-pointer"
                >
                  Hanya PV
                </button>
                <button
                  type="button"
                  onClick={() => selectPreset(['baterai_tegangan', 'baterai_arus', 'baterai_kapasitas_ah', 'baterai_soc'])}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-xs text-emerald-300 cursor-pointer"
                >
                  Hanya Baterai
                </button>
                <button
                  type="button"
                  onClick={() =>
                    selectPreset([
                      'plts_tegangan',
                      'plts_arus',
                      'plts_daya',
                      'pln_tegangan',
                      'pln_arus',
                      'pln_daya',
                      'mode_sumber',
                    ])
                  }
                  className="px-2.5 py-1 rounded-lg bg-blue-500/15 hover:bg-blue-500/25 text-xs text-blue-300 cursor-pointer"
                >
                  AC PLTS &amp; PLN
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-400">Tanggal:</span>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-slate-200"
                />
                <span className="text-slate-500">s/d</span>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-slate-200"
                />
              </div>
            </div>

            {/* Checkbox per Grup Sensor */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 pt-2">
              {Object.entries(groupedSensors).map(([groupName, items]) => (
                <div key={groupName} className="bg-slate-950/60 border border-slate-800 rounded-xl p-3 space-y-2">
                  <div className="text-xs font-bold text-slate-300 border-b border-slate-800 pb-1.5">
                    {groupName}
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {items.map((item) => {
                      const checked = selectedSensors.includes(item.key)
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => toggleSensor(item.key)}
                          className="flex items-center gap-2 text-left text-xs py-1 px-1.5 rounded-lg hover:bg-slate-800/70 transition cursor-pointer"
                        >
                          {checked ? (
                            <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-600 shrink-0" />
                          )}
                          <span className={checked ? 'text-slate-100 font-medium' : 'text-slate-400'}>
                            {item.label} {item.unit ? `(${item.unit})` : ''}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tabel Pratinjau Riwayat */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto max-h-[440px]">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-slate-950/90 sticky top-0 z-10 border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4 font-semibold text-slate-300 whitespace-nowrap">Waktu</th>
                    {SENSOR_DEFINITIONS.filter((s) => selectedSensors.includes(s.key)).map((s) => (
                      <th key={s.key} className="py-3 px-3 font-semibold text-slate-300 whitespace-nowrap">
                        {s.label} {s.unit ? `(${s.unit})` : ''}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 font-mono-num">
                  {filteredHistory.slice(0, 100).map((row) => (
                    <tr key={row.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-2.5 px-4 text-slate-400 whitespace-nowrap">
                        {new Date(row.timestamp).toLocaleString('id-ID', { hour12: false })}
                      </td>
                      {SENSOR_DEFINITIONS.filter((s) => selectedSensors.includes(s.key)).map((s) => (
                        <td key={s.key} className="py-2.5 px-3 text-slate-200 whitespace-nowrap">
                          {typeof row[s.key] === 'number' ? row[s.key].toFixed(2) : row[s.key]}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {filteredHistory.length === 0 && (
                    <tr>
                      <td colSpan={selectedSensors.length + 1} className="py-8 text-center text-slate-500">
                        Belum ada data riwayat.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {filteredHistory.length > 100 && (
              <div className="px-4 py-2.5 bg-slate-950/60 border-t border-slate-800 text-[11px] text-slate-400">
                Menampilkan 100 baris terbaru di tabel. Klik <strong>Download CSV</strong> untuk mengunduh seluruh{' '}
                {filteredHistory.length} baris.
              </div>
            )}
          </div>
        </>
      ) : (
        /* Log Event */
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-3">
          <h2 className="text-base font-bold text-white">Log Aktivitas &amp; Perubahan Pengaturan</h2>
          {events.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">Belum ada log aktivitas tercatat.</p>
          ) : (
            <div className="space-y-2">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 text-[10px] font-bold mr-2">
                      {ev.type || 'EVENT'}
                    </span>
                    <span className="text-xs text-slate-200">{ev.message}</span>
                  </div>
                  <span className="text-[11px] font-mono-num text-slate-500">
                    {ev.timestamp ? new Date(ev.timestamp).toLocaleString('id-ID') : '-'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
