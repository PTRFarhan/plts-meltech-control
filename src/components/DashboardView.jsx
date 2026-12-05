import React from 'react'
import {
  Sun,
  BatteryCharging,
  Battery,
  Zap,
  PlugZap,
  Fan,
  ShieldCheck,
  AlertTriangle,
  Activity,
  Power,
  RotateCcw,
  ArrowRight,
} from 'lucide-react'

function MetricRow({ label, value, unit, highlight = false }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-slate-800/60 last:border-b-0">
      <span className="text-xs text-slate-400">{label}</span>
      <span className={`font-mono-num text-sm font-bold ${highlight ? 'text-amber-400' : 'text-slate-100'}`}>
        {value} <span className="text-xs font-normal text-slate-400">{unit}</span>
      </span>
    </div>
  )
}

export default function DashboardView({ live, control, onUpdateControl, isDemo }) {
  const data = live || {
    pv_tegangan: 0,
    pv_arus: 0,
    pv_daya: 0,
    baterai_tegangan: 0,
    baterai_arus: 0,
    baterai_kapasitas_ah: 0,
    baterai_soc: 0,
    is_charging: false,
    plts_tegangan: 0,
    plts_arus: 0,
    plts_daya: 0,
    pln_tegangan: 0,
    pln_arus: 0,
    pln_daya: 0,
    output_tegangan: 0,
    output_arus: 0,
    output_daya: 0,
    mode_sumber: 'PLTS',
    load_status: 'NORMAL',
    system_status: 'OPERATIONAL',
    kipas_aktif: false,
    timestamp: Date.now(),
  }

  const isPlts = data.mode_sumber === 'PLTS'
  const soc = Math.max(0, Math.min(100, Number(data.baterai_soc || 0)))
  const socColor =
    soc <= 15 ? 'text-rose-400 bg-rose-500' : soc <= 30 ? 'text-amber-400 bg-amber-500' : 'text-emerald-400 bg-emerald-500'

  const sysBadge =
    data.system_status === 'ERROR'
      ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
      : data.system_status === 'WARNING'
      ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
      : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'

  return (
    <div className="space-y-6">
      {/* Status Banner Utama */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-slate-900/70 border border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${
                isPlts
                  ? 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/20'
                  : 'bg-gradient-to-br from-purple-500 to-indigo-600 shadow-purple-500/20'
              }`}
            >
              {isPlts ? <Sun className="w-7 h-7 text-white" /> : <PlugZap className="w-7 h-7 text-white" />}
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Sumber Output Aktif</div>
              <div className="flex items-center gap-2.5 mt-0.5">
                <span className="text-2xl font-extrabold text-white">{data.mode_sumber}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${sysBadge}`}>
                  {data.system_status}
                </span>
                {isDemo && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    DEMO LIVE
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div>
              <div className="text-xs text-slate-400">Daya Beban Output</div>
              <div className="font-mono-num text-2xl font-extrabold text-sky-400">
                {data.output_daya.toFixed(1)} <span className="text-xs font-normal text-slate-400">W</span>
              </div>
              <div className="text-[11px] text-slate-400">
                {data.output_tegangan.toFixed(1)} V • {data.output_arus.toFixed(2)} A ({data.load_status})
              </div>
            </div>
            <div className="hidden sm:block h-10 w-px bg-slate-800" />
            <div className="hidden sm:flex flex-col items-end">
              <div className="flex items-center gap-1.5 text-xs text-slate-300">
                <Fan className={`w-4 h-4 ${data.kipas_aktif ? 'text-sky-400 animate-spin' : 'text-slate-500'}`} />
                Kipas: <strong className={data.kipas_aktif ? 'text-sky-400' : 'text-slate-400'}>{data.kipas_aktif ? 'ON' : 'OFF'}</strong>
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Update: {new Date(data.timestamp).toLocaleTimeString('id-ID')}
              </div>
            </div>
          </div>
        </div>

        {/* Kontrol Cepat SSR & Mode */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Power className="w-3.5 h-3.5 text-amber-400" /> Kontrol Mode SSR
            </span>
            <span className="text-[11px] font-mono-num text-slate-400">{control.mode_kontrol}</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'AUTO', label: 'AUTO', activeClass: 'bg-emerald-500 text-slate-950 font-bold' },
              { id: 'MANUAL_PLTS', label: 'PLTS', activeClass: 'bg-amber-500 text-slate-950 font-bold' },
              { id: 'MANUAL_PLN', label: 'PLN', activeClass: 'bg-purple-500 text-white font-bold' },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => onUpdateControl({ ...control, mode_kontrol: btn.id })}
                className={`py-2 rounded-xl text-xs transition cursor-pointer border ${
                  control.mode_kontrol === btn.id
                    ? `${btn.activeClass} border-transparent shadow-md`
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-slate-400">Kipas:</span>
              {['AUTO', 'ON', 'OFF'].map((kMode) => (
                <button
                  key={kMode}
                  type="button"
                  onClick={() => onUpdateControl({ ...control, kipas_manual: kMode })}
                  className={`px-2 py-1 rounded-lg text-[11px] transition cursor-pointer ${
                    control.kipas_manual === kMode
                      ? 'bg-sky-500 text-slate-950 font-bold'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {kMode}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Kirim perintah reboot ke Raspberry Pi?')) {
                  onUpdateControl({ ...control, request_reboot: true })
                }
              }}
              className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-[11px] font-semibold flex items-center gap-1 transition cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reboot Pi
            </button>
          </div>
        </div>
      </div>

      {/* Diagram Aliran Energi Sederhana */}
      <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 items-center text-center">
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
            <div className="text-[11px] text-amber-300 font-semibold">PANEL SURYA (PV)</div>
            <div className="font-mono-num text-lg font-bold text-white mt-0.5">{data.pv_daya.toFixed(1)} W</div>
            <div className="text-[11px] text-slate-400">{data.pv_tegangan.toFixed(1)} V</div>
          </div>

          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <div className="text-[11px] text-emerald-300 font-semibold">BATERAI LIFEPO4</div>
            <div className="font-mono-num text-lg font-bold text-white mt-0.5">{soc.toFixed(1)} %</div>
            <div className="text-[11px] text-slate-400">
              {data.is_charging ? 'Charging' : 'Discharging'} ({data.baterai_arus.toFixed(2)} A)
            </div>
          </div>

          <div className={`p-3 rounded-xl border ${isPlts ? 'bg-blue-500/15 border-blue-500/40' : 'bg-slate-950/60 border-slate-800 opacity-60'}`}>
            <div className="text-[11px] text-blue-300 font-semibold">INVERTER PLTS</div>
            <div className="font-mono-num text-lg font-bold text-white mt-0.5">{data.plts_daya.toFixed(1)} W</div>
            <div className="text-[11px] text-slate-400">{data.plts_tegangan.toFixed(1)} V</div>
          </div>

          <div className={`p-3 rounded-xl border ${!isPlts ? 'bg-purple-500/15 border-purple-500/40' : 'bg-slate-950/60 border-slate-800 opacity-60'}`}>
            <div className="text-[11px] text-purple-300 font-semibold">GRID PLN</div>
            <div className="font-mono-num text-lg font-bold text-white mt-0.5">{data.pln_daya.toFixed(1)} W</div>
            <div className="text-[11px] text-slate-400">{data.pln_tegangan.toFixed(1)} V</div>
          </div>
        </div>
      </div>

      {/* 4 Kartu Detail Sensor */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Panel Surya */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center">
                <Sun className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Panel Surya</h3>
                <p className="text-[11px] text-slate-400">PZEM-017 DC (Addr 3)</p>
              </div>
            </div>
            <Activity className="w-4 h-4 text-amber-400" />
          </div>
          <MetricRow label="Tegangan PV" value={data.pv_tegangan.toFixed(2)} unit="V" />
          <MetricRow label="Arus PV" value={data.pv_arus.toFixed(2)} unit="A" />
          <MetricRow label="Daya PV" value={data.pv_daya.toFixed(1)} unit="W" highlight />
        </div>

        {/* Baterai */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                {data.is_charging ? <BatteryCharging className="w-5 h-5" /> : <Battery className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Baterai BMS</h3>
                <p className="text-[11px] text-slate-400">Daly 100A LiFePO4</p>
              </div>
            </div>
            <span className={`font-mono-num text-sm font-extrabold ${socColor.split(' ')[0]}`}>
              {soc.toFixed(1)}%
            </span>
          </div>
          {/* SOC Bar */}
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden mb-3">
            <div
              className={`h-full rounded-full transition-all duration-500 ${socColor.split(' ')[1]}`}
              style={{ width: `${soc}%` }}
            />
          </div>
          <MetricRow label="Tegangan" value={data.baterai_tegangan.toFixed(2)} unit="V" />
          <MetricRow label="Arus" value={data.baterai_arus.toFixed(2)} unit="A" />
          <MetricRow label="Kapasitas" value={data.baterai_kapasitas_ah.toFixed(1)} unit="Ah" />
        </div>

        {/* Jalur PLTS */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Jalur PLTS</h3>
                <p className="text-[11px] text-slate-400">DDSU666 PLTS (Addr 2)</p>
              </div>
            </div>
            {isPlts && <ShieldCheck className="w-4 h-4 text-emerald-400" />}
          </div>
          <MetricRow label="Tegangan PLTS" value={data.plts_tegangan.toFixed(1)} unit="V" />
          <MetricRow label="Arus PLTS" value={data.plts_arus.toFixed(2)} unit="A" />
          <MetricRow label="Daya PLTS" value={data.plts_daya.toFixed(1)} unit="W" highlight={isPlts} />
        </div>

        {/* Jalur PLN */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center">
                <PlugZap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Jalur PLN</h3>
                <p className="text-[11px] text-slate-400">DDSU666 PLN (Addr 1)</p>
              </div>
            </div>
            {data.pln_tegangan < 100 && <AlertTriangle className="w-4 h-4 text-rose-400" />}
          </div>
          <MetricRow label="Tegangan PLN" value={data.pln_tegangan.toFixed(1)} unit="V" />
          <MetricRow label="Arus PLN" value={data.pln_arus.toFixed(2)} unit="A" />
          <MetricRow label="Daya PLN" value={data.pln_daya.toFixed(1)} unit="W" highlight={!isPlts} />
        </div>
      </div>
    </div>
  )
}
