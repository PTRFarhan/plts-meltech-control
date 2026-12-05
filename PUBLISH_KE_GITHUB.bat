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
    pause
    exit /b 1
)

if not exist ".git" (
    git init
    git branch -M main
)

git remote get-url origin >nul 2>nul
if errorlevel 1 (
    git remote add origin https://github.com/PTRFarhan/plts-meltech-control.git
)

git add .
set "MSG=Update PLTS MELTECH Web App (%DATE% %TIME:~0,5%)"
git commit -m "%MSG%"
git push -u origin main

if errorlevel 1 (
    echo.
    echo [INFO] Push gagal. Pastikan koneksi internet aktif.
    pause
    exit /b 1
)

echo.
echo ========================================================
echo   BERHASIL DIPUBLISH!
echo   Buka aplikasi di:
echo   https://ptrfarhan.github.io/plts-meltech-control/
echo ========================================================
pause
