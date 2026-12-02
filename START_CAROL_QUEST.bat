@echo off
setlocal
cd /d "%~dp0"
title Carol Quest v5.11.0-20261202 - Windows Launcher

where powershell.exe >nul 2>nul
if errorlevel 1 (
  echo Windows PowerShell is not available on this computer.
  echo Please contact support with this message.
  pause
  exit /b 1
)

powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-local.ps1"
if errorlevel 1 (
  echo.
  echo Carol Quest could not start. Close any older Carol Quest server window and try again.
  pause
)
