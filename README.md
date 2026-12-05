# PLTS MELTECH — Web Control, Monitoring & CSV Export

Aplikasi web kontrol & monitoring jarak jauh untuk sistem **PLTS Hybrid (ITERA HERO — Lampung Timur)**, dibangun dengan **React + Vite + Tailwind CSS + Recharts + Firebase (Auth & Realtime Database)** dan dipublikasikan otomatis melalui **GitHub Pages**.

## Fitur Utama
1. **Login Aman dengan Firebase Auth**:
   - Login menggunakan **Google Sign-In** (1 klik) maupun **Email & Password**.
   - Tersedia **Mode Demo** untuk pratinjau langsung tanpa setup Firebase.
   - Menu **Setup Firebase** langsung di halaman login (bisa tempel `firebaseConfig` tanpa edit kode).
2. **Dashboard Live Monitoring & Kontrol SSR**:
   - Aliran daya real-time: Panel Surya (PZEM-017) → Baterai LiFePO4 (BMS Daly 100A) → Inverter PLTS (DDSU666) vs Grid PLN (DDSU666) → Beban.
   - Kontrol cepat mode SSR (`AUTO`, `MANUAL PLTS`, `MANUAL PLN`), mode Kipas (`AUTO`, `ON`, `OFF`), serta tombol Reboot Raspberry Pi.
3. **Grafik Telemetri Interaktif**:
   - Grafik multi-sensor dengan preset (`Daya`, `Tegangan`, `Arus`, `SOC Baterai`) maupun pilihan sensor kustom, filter rentang waktu, dan ringkasan Min/Avg/Max.
4. **Riwayat & Download CSV Selektif**:
   - **Pemilih Sensor CSV**: centang sensor mana saja yang ingin diekspor (PV, Baterai, Jalur PLTS, Jalur PLN, Output AC, Status).
   - Filter rentang tanggal & pratinjau tabel sebelum download.
   - Tab **Log Aktivitas & Perubahan Pengaturan**.
5. **Pengaturan Lengkap PLTS** (100% sinkron dengan `config/user_settings.py` di Raspberry Pi):
   - Jadwal Sumber (PLTS/PLN), Syarat SOC Mode PLTS & Mode PLN, Backup Mati Lampu, Jadwal Kipas, Reboot Otomatis + Hari, Perilaku HMI, serta Pengaman Switching.

---

## Cara Publish ke GitHub Pages (Sekali Klik)

1. Buat repository baru yang kosong di GitHub (misalnya `plts-meltech-app`).
2. Di folder ini, **klik dua kali `PUBLISH_KE_GITHUB.bat`**.
3. Jika baru pertama kali, tempel URL repository GitHub Anda saat diminta.
4. Buka repository Anda di GitHub → masuk ke **Settings → Pages** → pada **Build and deployment / Source**, pilih **GitHub Actions**.
5. Tunggu ~1 menit di tab **Actions**, lalu buka URL GitHub Pages Anda!

---

## Cara Setup Firebase (Gratis)

1. Buka [Firebase Console](https://console.firebase.google.com/) → **Create a project**.
2. Aktifkan **Authentication → Sign-in method**:
   - Aktifkan **Email/Password**
   - Aktifkan **Google**
   - Di **Authentication → Settings → Authorized domains**, tambahkan domain GitHub Pages Anda (misal `username.github.io`).
3. Aktifkan **Realtime Database** → buat database → pada tab **Rules**, gunakan isi file `raspberry_pi_bridge/database.rules.json`:
   ```json
   {
     "rules": {
       "plts": {
         ".read": "auth != null",
         ".write": "auth != null"
       }
     }
   }
   ```
4. Buka **Project Settings → Your apps → Web (`</>`)**, salin `firebaseConfig`.
5. Anda bisa menempel `firebaseConfig` tersebut langsung lewat tombol **Setup** di halaman login aplikasi, atau memasukkannya ke **GitHub Repository Secrets** (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_DATABASE_URL`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`).

---

## Integrasi Raspberry Pi (`plts_hmi`)

Di folder `raspberry_pi_bridge/` tersedia `firebase_publisher.py` yang siap dipanggil dari loop data `plts_hmi` pada Raspberry Pi untuk mengirim data ke `/plts/live` & `/plts/history` serta menyinkronkan `/plts/settings` ke `config/pengaturan_user.json`.
