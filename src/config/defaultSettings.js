/**
 * defaultSettings.js
 * 100% selaras dengan config/user_settings.py di proyek plts_hmi (Raspberry Pi).
 */

export const HARI_LABEL = ['SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB', 'MIN']

export const DEFAULT_SETTINGS = {
  versi: 1,
  jadwal: {
    jam_mulai: '07:00',
    jam_selesai: '17:00',
    mode_dalam_jadwal: 'PLTS', // "PLTS" atau "PLN"
  },
  mode_plts: {
    soc_mulai: 70.0,
    soc_berhenti: 65.0,
  },
  mode_pln: {
    pakai_baterai: true,
    soc_mulai: 35.0,
    soc_berhenti: 30.0,
    mati_lampu_auto_plts: true,
    mati_lampu_soc_mulai: 35.0,
    mati_lampu_soc_berhenti: 30.0,
  },
  kipas: {
    enabled: true,
    jam_mulai: '08:00',
    jam_selesai: '17:00',
  },
  reboot: {
    enabled: true,
    jam: '18:30',
    hari: [0, 1, 2, 3, 4, 5, 6],
  },
  hmi: {
    buka_ulang_enabled: true,
    buka_ulang_detik: 10,
    buka_saat_boot: true,
  },
  pengaman: {
    siklus_konfirmasi: 3,
    jeda_minimal_pindah_detik: 5,
    proteksi_plts_hilang: true,
  },
}

export const DEFAULT_CONTROL = {
  mode_kontrol: 'AUTO', // "AUTO" | "MANUAL_PLTS" | "MANUAL_PLN"
  kipas_manual: 'AUTO', // "AUTO" | "ON" | "OFF"
  request_reboot: false,
}

/**
 * Daftar seluruh sensor yang tersedia untuk grafik & ekspor CSV selektif.
 */
export const SENSOR_DEFINITIONS = [
  // Panel Surya (PZEM-017)
  { key: 'pv_tegangan', group: 'Panel Surya (PZEM-017)', label: 'Tegangan PV', unit: 'V', color: '#f59e0b' },
  { key: 'pv_arus', group: 'Panel Surya (PZEM-017)', label: 'Arus PV', unit: 'A', color: '#fbbf24' },
  { key: 'pv_daya', group: 'Panel Surya (PZEM-017)', label: 'Daya PV', unit: 'W', color: '#f97316' },

  // Baterai (BMS Daly 100A)
  { key: 'baterai_tegangan', group: 'Baterai (BMS Daly)', label: 'Tegangan Baterai', unit: 'V', color: '#10b981' },
  { key: 'baterai_arus', group: 'Baterai (BMS Daly)', label: 'Arus Baterai', unit: 'A', color: '#34d399' },
  { key: 'baterai_kapasitas_ah', group: 'Baterai (BMS Daly)', label: 'Kapasitas Baterai', unit: 'Ah', color: '#06b6d4' },
  { key: 'baterai_soc', group: 'Baterai (BMS Daly)', label: 'SOC Baterai', unit: '%', color: '#22c55e' },

  // Sensor Jalur PLTS (DDSU666 PLTS)
  { key: 'plts_tegangan', group: 'Jalur PLTS (DDSU666)', label: 'Tegangan PLTS', unit: 'V', color: '#3b82f6' },
  { key: 'plts_arus', group: 'Jalur PLTS (DDSU666)', label: 'Arus PLTS', unit: 'A', color: '#60a5fa' },
  { key: 'plts_daya', group: 'Jalur PLTS (DDSU666)', label: 'Daya PLTS', unit: 'W', color: '#2563eb' },

  // Sensor Jalur PLN (DDSU666 PLN)
  { key: 'pln_tegangan', group: 'Jalur PLN (DDSU666)', label: 'Tegangan PLN', unit: 'V', color: '#a855f7' },
  { key: 'pln_arus', group: 'Jalur PLN (DDSU666)', label: 'Arus PLN', unit: 'A', color: '#c084fc' },
  { key: 'pln_daya', group: 'Jalur PLN (DDSU666)', label: 'Daya PLN', unit: 'W', color: '#9333ea' },

  // Output AC & Status
  { key: 'output_tegangan', group: 'Output AC & Status', label: 'Tegangan Output AC', unit: 'V', color: '#0ea5e9' },
  { key: 'output_arus', group: 'Output AC & Status', label: 'Arus Output AC', unit: 'A', color: '#38bdf8' },
  { key: 'output_daya', group: 'Output AC & Status', label: 'Daya Output AC', unit: 'W', color: '#0284c7' },
  { key: 'mode_sumber', group: 'Output AC & Status', label: 'Sumber Aktif (PLTS/PLN)', unit: '', color: '#94a3b8', isText: true },
  { key: 'load_status', group: 'Output AC & Status', label: 'Status Beban', unit: '', color: '#94a3b8', isText: true },
  { key: 'system_status', group: 'Output AC & Status', label: 'Status Sistem', unit: '', color: '#94a3b8', isText: true },
]

/**
 * Validasi pengaturan (porting dari validasi() di user_settings.py)
 */
export function validateSettings(cfg) {
  const errors = []
  const isValidTime = (s) => /^\d{2}:\d{2}$/.test(String(s || ''))

  const j = cfg.jadwal
  if (!isValidTime(j.jam_mulai) || !isValidTime(j.jam_selesai)) {
    errors.push('Jadwal sumber: format jam harus HH:MM.')
  } else if (j.jam_mulai === j.jam_selesai) {
    errors.push('Jadwal sumber: jam mulai dan jam selesai tidak boleh sama.')
  }

  const p = cfg.mode_plts
  if (Number(p.soc_mulai) <= Number(p.soc_berhenti)) {
    errors.push('Mode PLTS: SOC mulai harus lebih besar dari SOC berhenti.')
  }

  const n = cfg.mode_pln
  if (n.pakai_baterai && Number(n.soc_mulai) <= Number(n.soc_berhenti)) {
    errors.push('Mode PLN (pakai baterai): SOC mulai harus lebih besar dari SOC berhenti.')
  }

  const paksa = Number(n.mati_lampu_soc_mulai) === 0 && Number(n.mati_lampu_soc_berhenti) === 0
  if (n.mati_lampu_auto_plts && !paksa && Number(n.mati_lampu_soc_mulai) <= Number(n.mati_lampu_soc_berhenti)) {
    errors.push('Mati lampu: SOC mulai harus lebih besar dari SOC berhenti (atau isi 0% dan 0% untuk paksa PLTS).')
  }

  const k = cfg.kipas
  if (!isValidTime(k.jam_mulai) || !isValidTime(k.jam_selesai)) {
    errors.push('Kipas: format jam harus HH:MM.')
  } else if (k.enabled && k.jam_mulai === k.jam_selesai) {
    errors.push('Kipas: jam mulai dan jam selesai tidak boleh sama.')
  }

  const r = cfg.reboot
  if (!isValidTime(r.jam)) {
    errors.push('Reboot otomatis: format jam harus HH:MM.')
  }
  if (r.enabled && (!r.hari || r.hari.length === 0)) {
    errors.push('Reboot otomatis: pilih minimal satu hari.')
  }

  const det = Number(cfg.hmi.buka_ulang_detik)
  if (Number.isNaN(det) || det < 3 || det > 600) {
    errors.push('Buka ulang HMI: detik harus antara 3 sampai 600.')
  }

  const sik = Number(cfg.pengaman.siklus_konfirmasi)
  if (Number.isNaN(sik) || sik < 1 || sik > 30) {
    errors.push('Pengaman: siklus konfirmasi harus antara 1 sampai 30 detik.')
  }

  const jeda = Number(cfg.pengaman.jeda_minimal_pindah_detik)
  if (Number.isNaN(jeda) || jeda < 0 || jeda > 600) {
    errors.push('Pengaman: jeda minimal pindah harus antara 0 sampai 600 detik.')
  }

  return errors
}
