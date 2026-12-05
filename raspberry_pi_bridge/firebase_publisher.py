"""
firebase_publisher.py
Modul ringan untuk Raspberry Pi (plts_hmi) agar dapat:
1. Mengirim data live sensor ke Firebase Realtime Database (/plts/live)
2. Menyimpan riwayat periodik ke /plts/history (misal tiap 30/60 detik)
3. Mengambil & menyinkronkan pengaturan dari /plts/settings ke config/pengaturan_user.json
4. Membaca kontrol remote dari /plts/control (AUTO / MANUAL_PLTS / MANUAL_PLN)

Cukup pakai library standar Python + `requests` (tidak perlu firebase-admin).
Install di Raspberry Pi: pip3 install requests --break-system-packages
"""

import json
import time
from pathlib import Path

try:
    import requests
except ImportError:
    requests = None


class FirebaseBridge:
    def __init__(self, database_url: str, auth_secret: str = "", history_interval_s: int = 30):
        self.base_url = database_url.rstrip("/")
        self.auth_secret = auth_secret
        self.history_interval_s = history_interval_s
        self._last_history_ts = 0.0
        self._last_settings_updated_at = 0

    def _url(self, path: str) -> str:
        u = f"{self.base_url}/{path.lstrip('/')}.json"
        if self.auth_secret:
            u += f"?auth={self.auth_secret}"
        return u

    def publish_telemetry(self, data: dict, kipas_aktif: bool = False):
        """Kirim hasil provider.get_data() ke /plts/live dan secara periodik ke /plts/history."""
        if requests is None or not self.base_url:
            return

        now_ms = int(time.time() * 1000)
        payload = {
            **data,
            "kipas_aktif": kipas_aktif,
            "timestamp": now_ms,
        }

        try:
            requests.put(self._url("plts/live"), json=payload, timeout=3)
        except Exception as e:
            print(f"[FIREBASE] Gagal update live: {e}")

        now_s = time.time()
        if now_s - self._last_history_ts >= self.history_interval_s:
            self._last_history_ts = now_s
            try:
                requests.post(self._url("plts/history"), json=payload, timeout=4)
            except Exception as e:
                print(f"[FIREBASE] Gagal simpan history: {e}")

    def sync_settings_to_local(self, pengaturan_json_path: Path) -> bool:
        """Ambil /plts/settings dari Firebase; jika lebih baru, tulis ke config/pengaturan_user.json."""
        if requests is None or not self.base_url:
            return False
        try:
            resp = requests.get(self._url("plts/settings"), timeout=3)
            if resp.status_code != 200:
                return False
            remote = resp.json()
            if not isinstance(remote, dict):
                return False
            updated_at = remote.get("updated_at", 0)
            if updated_at <= self._last_settings_updated_at:
                return False

            self._last_settings_updated_at = updated_at
            # Pertahankan field keamanan/password lokal HMI
            local_data = {}
            if pengaturan_json_path.exists():
                local_data = json.loads(pengaturan_json_path.read_text(encoding="utf-8"))

            merged = {
                "versi": remote.get("versi", 1),
                "jadwal": remote.get("jadwal", local_data.get("jadwal", {})),
                "mode_plts": remote.get("mode_plts", local_data.get("mode_plts", {})),
                "mode_pln": remote.get("mode_pln", local_data.get("mode_pln", {})),
                "kipas": remote.get("kipas", local_data.get("kipas", {})),
                "reboot": remote.get("reboot", local_data.get("reboot", {})),
                "hmi": remote.get("hmi", local_data.get("hmi", {})),
                "pengaman": remote.get("pengaman", local_data.get("pengaman", {})),
                "keamanan": local_data.get("keamanan", {"password_salt": "", "password_hash": ""}),
            }
            tmp = pengaturan_json_path.with_suffix(".json.tmp")
            tmp.write_text(json.dumps(merged, indent=2, ensure_ascii=False), encoding="utf-8")
            tmp.replace(pengaturan_json_path)
            print("[FIREBASE] Pengaturan dari cloud disinkronkan ke pengaturan_user.json")
            return True
        except Exception as e:
            print(f"[FIREBASE] Gagal sync settings: {e}")
            return False

    def fetch_control(self) -> dict:
        """Ambil perintah kontrol remote (/plts/control)."""
        if requests is None or not self.base_url:
            return {}
        try:
            resp = requests.get(self._url("plts/control"), timeout=3)
            if resp.status_code == 200 and isinstance(resp.json(), dict):
                return resp.json()
        except Exception:
            pass
        return {}
