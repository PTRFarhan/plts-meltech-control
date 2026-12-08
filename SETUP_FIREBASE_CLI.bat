@echo off
chcp 65001 >nul
title SETUP FIREBASE CLI - PLTS MELTECH
cd /d "%~dp0"

echo ========================================================
echo   PLTS MELTECH - SEKALI KLIK SETTING FIREBASE CLI
echo   Project: plts-meltech-ta26
echo ========================================================
echo.

echo [1/4] Memastikan login Firebase CLI...
call npx -y firebase-tools@13 login
if errorlevel 1 (
    echo [ERROR] Gagal login Firebase CLI.
    pause
    exit /b 1
)

echo.
echo [2/4] Mengaktifkan project plts-meltech-ta26...
call npx -y firebase-tools@13 use plts-meltech-ta26

echo.
echo [3/4] Menerapkan Realtime Database Rules (database.rules.json)...
call npx -y firebase-tools@13 deploy --only database --project plts-meltech-ta26
if errorlevel 1 (
    echo.
    echo [INFO] Jika belum pernah membuat Realtime Database di Firebase Console,
    echo jalankan inisialisasi database interaktif di bawah ini ^(pilih Singapore asia-southeast1^):
    call npx -y firebase-tools@13 init database --project plts-meltech-ta26
    call npx -y firebase-tools@13 deploy --only database --project plts-meltech-ta26
)

echo.
echo [4/4] Mengambil Web SDK Config...
call npx -y firebase-tools@13 apps:sdkconfig WEB 1:778110500636:web:ae7b864390b4cbb09e84d9 --project plts-meltech-ta26

echo.
echo ========================================================
echo   SELESAI! Firebase CLI sudah terhubung ke plts-meltech-ta26.
echo ========================================================
pause
