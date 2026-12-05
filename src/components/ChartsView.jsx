import React, { useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { BarChart3, Clock } from 'lucide-react'
import { SENSOR_DEFINITIONS } from '../config/defaultSettings'

const PRESETS = [
  { id: 'daya', label: 'Daya (W)', keys: ['pv_daya', 'plts_daya', 'pln_daya', 'output_daya'] },
  { id: 'tegangan', label: 'Tegangan (V)', keys: ['pv_tegangan', 'baterai_tegangan', 'plts_tegangan', 'pln_tegangan'] },
  { id: 'arus', label: 'Arus (A)', keys: ['pv_arus', 'baterai_arus', 'plts_arus', 'pln_arus'] },
  { id: 'baterai', label: 'SOC Baterai (%)', keys: ['baterai_soc', 'baterai_kapasitas_ah'] },
]

const TIMEFRAMES = [
  { id: '15m', label: '15 Menit', ms: 15 * 60_000 },
  { id: '1h', label: '1 Jam', ms: 60 * 60_000 },
  { id: '6h', label: '6 Jam', ms: 6 * 60 * 60_000 },
  { id: '24h', label: '24 Jam', ms: 24 * 60 * 60_000 },
  { id: 'all', label: 'Semua', ms: Infinity },
]

export default function ChartsView({ history }) {
  const [selectedPreset, setSelectedPreset] = useState('daya')
  const [activeKeys, setActiveKeys] = useState(PRESETS[0].keys)
  const [timeframe, setTimeframe] = useState('all')

  const numericSensors = useMemo(() => SENSOR_DEFINITIONS.filter((s) => !s.isText), [])

  const filteredData = useMemo(() => {
    const tf = TIMEFRAMES.find((t) => t.id === timeframe)
    const cutoff = tf && tf.ms !== Infinity ? Date.now() - tf.ms : 0
    return history
      .filter((row) => row.timestamp >= cutoff)
      .map((row) => ({
        ...row,
        timeLabel: new Date(row.timestamp).toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      }))
  }, [history, timeframe])

  const toggleKey = (key) => {
    setSelectedPreset('custom')
    setActiveKeys((prev) =>
      prev.includes(key) ? (prev.length > 1 ? prev.filter((k) => k !== key) : prev) : [...prev, key]
    )
  }

  const applyPreset = (preset) => {
    setSelectedPreset(preset.id)
    setActiveKeys(preset.keys)
  }

  const stats = useMemo(() => {
    return activeKeys.map((key) => {
      const def = numericSensors.find((s) => s.key === key)
      const vals = filteredData.map((r) => Number(r[key] ?? 0))
      const min = vals.length ? Math.min(...vals) : 0
      const max = vals.length ? Math.max(...vals) : 0
      const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0
      return { def, min, max, avg }
    })
  }, [activeKeys, filteredData, numericSensors])

  return (
    <div className="space-y-5">
      {/* Kontrol Grafik */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-white">Grafik Telemetri Sensor</h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Clock className="w-4 h-4 text-slate-400 mr-1" />
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf.id}
                type="button"
                onClick={() => setTimeframe(tf.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  timeframe === tf.id
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>
        </div>

        {/* Preset Grup */}
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                selectedPreset === p.id
                  ? 'bg-sky-500/20 border-sky-500 text-sky-300'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Toggle Sensor Individual */}
        <div className="flex flex-wrap gap-2 pt-1">
          {numericSensors.map((s) => {
            const active = activeKeys.includes(s.key)
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => toggleKey(s.key)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium border flex items-center gap-1.5 transition cursor-pointer ${
                  active
                    ? 'bg-slate-800 border-slate-600 text-white'
                    : 'bg-slate-950/50 border-slate-800/80 text-slate-500 hover:text-slate-300'
                }`}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                {s.label} ({s.unit})
              </button>
            )
          })}
        </div>
      </div>

      {/* Area Chart */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5">
        {filteredData.length === 0 ? (
          <div className="h-80 flex items-center justify-center text-sm text-slate-400">
            Belum ada data riwayat pada rentang waktu ini.
          </div>
        ) : (
          <div className="h-80 sm:h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={filteredData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  {activeKeys.map((key) => {
                    const def = numericSensors.find((s) => s.key === key)
                    const color = def?.color || '#38bdf8'
                    return (
                      <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={color} stopOpacity={0.35} />
                        <stop offset="95%" stopColor={color} stopOpacity={0.0} />
                      </linearGradient>
                    )
                  })}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="timeLabel" stroke="#64748b" tick={{ fontSize: 11 }} minTickGap={25} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                {activeKeys.map((key) => {
                  const def = numericSensors.find((s) => s.key === key)
                  return (
                    <Area
                      key={key}
                      type="monotone"
                      dataKey={key}
                      name={`${def?.label || key} (${def?.unit || ''})`}
                      stroke={def?.color || '#38bdf8'}
                      strokeWidth={2}
                      fillOpacity={1}
                      fill={`url(#grad-${key})`}
                      isAnimationActive={false}
                    />
                  )
                })}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Ringkasan Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map(({ def, min, max, avg }) => (
          <div key={def?.key} className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 mb-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: def?.color }} />
              {def?.label} ({def?.unit})
            </div>
            <div className="grid grid-cols-3 gap-2 text-center font-mono-num">
              <div className="bg-slate-950/60 rounded-lg p-2">
                <div className="text-[10px] text-slate-500">MIN</div>
                <div className="text-xs font-bold text-slate-200">{min.toFixed(1)}</div>
              </div>
              <div className="bg-slate-950/60 rounded-lg p-2">
                <div className="text-[10px] text-slate-500">AVG</div>
                <div className="text-xs font-bold text-amber-400">{avg.toFixed(1)}</div>
              </div>
              <div className="bg-slate-950/60 rounded-lg p-2">
                <div className="text-[10px] text-slate-500">MAX</div>
                <div className="text-xs font-bold text-emerald-400">{max.toFixed(1)}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
