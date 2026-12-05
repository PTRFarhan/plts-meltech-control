@echo off
chcp 65001 >nul
title PUBLISH PLTS MELTECH KE GITHUB
cd /d "%~dp0"

echo ========================================================
echo   PLTS MELTECH - SEKALI KLIK PUBLISH KE GITHUB PAGES
echo ========================================================
echo.

where git >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Git belum terinstall di Windows ini!
    echo Silakan download dan install Git dari: https://git-scm.com/download/win
    pause
    exit /b 1
)

if not exist ".git" (
    echo [1/4] Inisialisasi repository Git lokal...
    git init
    git branch -M main
)

git remote get-url origin >nul 2>nul
if errorlevel 1 (
    echo.
    echo [2/4] Belum ada URL repository GitHub.
    echo Buat repository kosong baru di GitHub ^(https://github.com/new^),
    echo lalu copy URL-nya ^(contoh: https://github.com/username/plts-meltech-app.git^)
    echo.
    set /p REPO_URL="Tempel URL Repository GitHub di sini: "
    if "%REPO_URL%"=="" (
        echo [BATAL] URL tidak boleh kosong.
        pause
        exit /b 1
    )
    git remote add origin "%REPO_URL%"
) else (
    echo [2/4] Remote GitHub 'origin' sudah terhubung.
)

echo.
echo [3/4] Menyiapkan commit perubahan...
git add .
set "MSG=Update PLTS MELTECH Web App (%DATE% %TIME:~0,5%)"
git commit -m "%MSG%"

echo.
echo [4/4] Mengirim (push) ke GitHub...
git push -u origin main

if errorlevel 1 (
    echo.
    echo [INFO] Push gagal. Pastikan Anda sudah login GitHub di Git atau cek URL remote.
    pause
    exit /b 1
)

echo.
echo ========================================================
echo   BERHASIL DIPUBLISH KE GITHUB!
echo   Buka tab "Actions" di repository GitHub Anda untuk
echo   melihat proses build otomatis ke GitHub Pages.
echo   (Aktifkan Settings ^> Pages ^> Source: GitHub Actions)
echo ========================================================
pause
