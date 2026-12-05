import { initializeApp, getApps } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getDatabase } from 'firebase/database'

const LOCAL_STORAGE_KEY = 'plts_meltech_firebase_cfg'

/**
 * Konfigurasi Firebase default (bisa diisi via .env, GitHub Secrets,
 * atau langsung ditempel di menu Setup Firebase pada aplikasi).
 */
export function getFirebaseConfig() {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (parsed?.apiKey && parsed?.databaseURL) return parsed
    }
  } catch {
    // abaikan error localStorage
  }

  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
    databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
  }
}

export function saveFirebaseConfigOverride(cfg) {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cfg))
}

export function clearFirebaseConfigOverride() {
  localStorage.removeItem(LOCAL_STORAGE_KEY)
}

export function isFirebaseConfigured() {
  const cfg = getFirebaseConfig()
  return Boolean(cfg.apiKey && cfg.databaseURL && cfg.projectId)
}

let app = null
let auth = null
let db = null
let googleProvider = null

export function initFirebase() {
  if (!isFirebaseConfigured()) {
    return { app: null, auth: null, db: null, googleProvider: null }
  }
  const cfg = getFirebaseConfig()
  app = getApps().length ? getApps()[0] : initializeApp(cfg)
  auth = getAuth(app)
  db = getDatabase(app)
  googleProvider = new GoogleAuthProvider()
  googleProvider.setCustomParameters({ prompt: 'select_account' })
  return { app, auth, db, googleProvider }
}

initFirebase()

export { app, auth, db, googleProvider }
