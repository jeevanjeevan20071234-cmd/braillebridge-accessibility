@echo off
title Accessibility - BrailleBridge APK Builder
echo Starting APK build via build-apk.ps1...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0build-apk.ps1"
echo.
pause
