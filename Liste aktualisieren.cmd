@echo off
chcp 65001 >nul
title Horizon Tracker - Liste aktualisieren
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js wurde nicht gefunden. Bitte von https://nodejs.org installieren.
  pause
  exit /b 1
)
node tools\update.mjs
echo.
pause
