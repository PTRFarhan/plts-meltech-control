import { ref, onValue, set, push, query, limitToLast, serverTimestamp } from 'firebase/database'
import { db } from '../firebase'
import { DEFAULT_SETTINGS, DEFAULT_CONTROL } from '../config/defaultSettings'

/**
 * Mengubah format data Firebase /plts/live menjadi format datar yang seragam
 * untuk Dashboard, Grafik, dan Ekspor CSV.
 */
export function normalizeTelemetryRow(raw, id = null) {
  if (!raw) return null
  const panel = raw.panel || {}
  const baterai = raw.baterai || {}
  const outputAc = raw.output_ac || {}
  const plts = raw.sensor_plts || {}
  const pln = raw.sensor_pln || {}

  return {
    id: id || String(raw.timestamp || Date.now()),
    timestamp: raw.timestamp || Date.now(),
    pv_tegangan: Number(panel.tegangan ?? raw.pv_tegangan ?? 0),
    pv_arus: Number(panel.arus ?? raw.pv_arus ?? 0),
    pv_daya: Number(panel.daya ?? raw.pv_daya ?? 0),

    baterai_tegangan: Number(baterai.tegangan ?? raw.baterai_tegangan ?? 0),
    baterai_arus: Number(baterai.arus ?? raw.baterai_arus ?? 0),
    baterai_kapasitas_ah: Number(baterai.kapasitas_ah ?? raw.baterai_kapasitas_ah ?? 0),
    baterai_soc: Number(baterai.soc_percent ?? raw.baterai_soc ?? 0),
    is_charging: Boolean(baterai.is_charging ?? Number(baterai.arus ?? 0) > 0),

    plts_tegangan: Number(plts.tegangan ?? raw.plts_tegangan ?? 0),
    plts_arus: Number(plts.arus ?? raw.plts_arus ?? 0),
    plts_daya: Number(plts.daya ?? raw.plts_daya ?? 0),

    pln_tegangan: Number(pln.tegangan ?? raw.pln_tegangan ?? 0),
    pln_arus: Number(pln.arus ?? raw.pln_arus ?? 0),
    pln_daya: Number(pln.daya ?? raw.pln_daya ?? 0),

    output_tegangan: Number(outputAc.tegangan ?? raw.output_tegangan ?? 0),
    output_arus: Number(outputAc.arus ?? raw.output_arus ?? 0),
    output_daya: Number(outputAc.daya ?? raw.output_daya ?? 0),
    mode_sumber: outputAc.mode || raw.mode_sumber || 'PLTS',
    load_status: raw.load_status || 'NORMAL',
    system_status: raw.system_status || 'OPERATIONAL',
    kipas_aktif: Boolean(raw.kipas_aktif ?? false),
  }
}

export function subscribeLiveTelemetry(callback) {
  if (!db) return () => {}
  const liveRef = ref(db, 'plts/live')
  return onValue(liveRef, (snap) => {
    const val = snap.val()
    if (val) callback(normalizeTelemetryRow(val))
  })
}

export function subscribeHistory(limitCount = 500, callback) {
  if (!db) return () => {}
  const histQuery = query(ref(db, 'plts/history'), limitToLast(limitCount))
  return onValue(histQuery, (snap) => {
    const val = snap.val()
    if (!val) {
      callback([])
      return
    }
    const rows = Object.entries(val)
      .map(([key, item]) => normalizeTelemetryRow(item, key))
      .filter(Boolean)
      .sort((a, b) => a.timestamp - b.timestamp)
    callback(rows)
  })
}

export function subscribeEvents(limitCount = 100, callback) {
  if (!db) return () => {}
  const evQuery = query(ref(db, 'plts/events'), limitToLast(limitCount))
  return onValue(evQuery, (snap) => {
    const val = snap.val()
    if (!val) {
      callback([])
      return
    }
    const rows = Object.entries(val)
      .map(([id, item]) => ({ id, ...item }))
      .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
    callback(rows)
  })
}

export function subscribeSettings(callback) {
  if (!db) return () => {}
  const setRef = ref(db, 'plts/settings')
  return onValue(setRef, (snap) => {
    const val = snap.val()
    if (val) {
      callback({
        ...DEFAULT_SETTINGS,
        ...val,
        jadwal: { ...DEFAULT_SETTINGS.jadwal, ...(val.jadwal || {}) },
        mode_plts: { ...DEFAULT_SETTINGS.mode_plts, ...(val.mode_plts || {}) },
        mode_pln: { ...DEFAULT_SETTINGS.mode_pln, ...(val.mode_pln || {}) },
        kipas: { ...DEFAULT_SETTINGS.kipas, ...(val.kipas || {}) },
        reboot: { ...DEFAULT_SETTINGS.reboot, ...(val.reboot || {}) },
        hmi: { ...DEFAULT_SETTINGS.hmi, ...(val.hmi || {}) },
        pengaman: { ...DEFAULT_SETTINGS.pengaman, ...(val.pengaman || {}) },
      })
    } else {
      callback(DEFAULT_SETTINGS)
    }
  })
}

export async function saveSettingsToFirebase(settings, userEmail = 'unknown') {
  if (!db) throw new Error('Firebase belum terhubung')
  await set(ref(db, 'plts/settings'), {
    ...settings,
    updated_at: Date.now(),
    updated_by: userEmail,
  })
  await push(ref(db, 'plts/events'), {
    timestamp: Date.now(),
    server_ts: serverTimestamp(),
    type: 'SETTINGS_UPDATED',
    actor: userEmail,
    message: `Pengaturan PLTS diperbarui oleh ${userEmail}`,
  })
}

export function subscribeControl(callback) {
  if (!db) return () => {}
  const ctrlRef = ref(db, 'plts/control')
  return onValue(ctrlRef, (snap) => {
    callback({ ...DEFAULT_CONTROL, ...(snap.val() || {}) })
  })
}

export async function updateControlInFirebase(partialControl, userEmail = 'unknown') {
  if (!db) throw new Error('Firebase belum terhubung')
  const ctrlRef = ref(db, 'plts/control')
  await set(ctrlRef, {
    ...partialControl,
    updated_at: Date.now(),
    updated_by: userEmail,
  })
  await push(ref(db, 'plts/events'), {
    timestamp: Date.now(),
    type: 'CONTROL_CHANGED',
    actor: userEmail,
    message: `Kontrol remote diubah (${partialControl.mode_kontrol || 'UPDATE'}) oleh ${userEmail}`,
  })
}

/**
 * Generator data simulasi realistis untuk Mode Demo (saat Firebase belum disetup).
 */
export function generateDemoHistory(count = 60) {
  const now = Date.now()
  const rows = []
  for (let i = count - 1; i >= 0; i--) {
    const ts = now - i * 60_000
    const d = new Date(ts)
    const hour = d.getHours() + d.getMinutes() / 60
    const sunFactor = Math.max(0, Math.sin(((hour - 6) / 12) * Math.PI))
    const pvV = sunFactor > 0.05 ? Number((52 + sunFactor * 18 + (Math.random() - 0.5) * 1.5).toFixed(2)) : 0
    const pvI = sunFactor > 0.05 ? Number((sunFactor * 14.5 + (Math.random() - 0.5) * 0.8).toFixed(2)) : 0
    const pvW = Number((pvV * pvI).toFixed(1))

    const soc = Number(Math.min(98, Math.max(28, 55 + sunFactor * 35 - (i % 7) * 0.4)).toFixed(1))
    const mode = soc >= 65 ? 'PLTS' : 'PLN'
    const loadW = Number((380 + Math.sin(i / 4) * 140 + Math.random() * 60).toFixed(1))
    const vAc = Number((221 + (Math.random() - 0.5) * 3).toFixed(1))
    const iAc = Number((loadW / vAc).toFixed(2))

    const batV = Number((25.2 + (soc / 100) * 2.4).toFixed(2))
    const batI = Number(((pvW - (mode === 'PLTS' ? loadW : 0)) / batV).toFixed(2))

    rows.push({
      id: `demo-${i}`,
      timestamp: ts,
      pv_tegangan: pvV,
      pv_arus: pvI,
      pv_daya: pvW,
      baterai_tegangan: batV,
      baterai_arus: batI,
      baterai_kapasitas_ah: Number((soc).toFixed(1)),
      baterai_soc: soc,
      is_charging: batI > 0,
      plts_tegangan: mode === 'PLTS' ? vAc : 220.4,
      plts_arus: mode === 'PLTS' ? iAc : 0,
      plts_daya: mode === 'PLTS' ? loadW : 0,
      pln_tegangan: 222.5,
      pln_arus: mode === 'PLN' ? iAc : 0,
      pln_daya: mode === 'PLN' ? loadW : 0,
      output_tegangan: vAc,
      output_arus: iAc,
      output_daya: loadW,
      mode_sumber: mode,
      load_status: loadW > 1500 ? 'TINGGI' : 'NORMAL',
      system_status: soc <= 15 ? 'ERROR' : soc <= 30 ? 'WARNING' : 'OPERATIONAL',
      kipas_aktif: hour >= 8 && hour < 17,
    })
  }
  return rows
}
