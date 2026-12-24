<#
.SYNOPSIS
  Checks tools and builds the Android Debug APK for Accessibility — BrailleBridge in VS Code.
.PARAMETER CheckOnly
  Only verify installed tools without building.
#>
param(
  [switch]$CheckOnly
)

$ErrorActionPreference = 'Stop'
Set-Location -Path $PSScriptRoot

Write-Host "=== Accessibility — BrailleBridge APK Builder ===" -ForegroundColor Cyan

$missing = @()

function Test-Tool($cmd, $label, $hint) {
  if (Get-Command $cmd -ErrorAction SilentlyContinue) {
    $ver = (& $cmd --version 2>&1 | Select-Object -First 1)
    Write-Host "[OK]   $label ($ver)" -ForegroundColor Green
    return $true
  } else {
    Write-Host "[MISS] $label — $hint" -ForegroundColor Yellow
    $script:missing += $label
    return $false
  }
}

Test-Tool "node" "Node.js" "Install LTS from https://nodejs.org/" | Out-Null
Test-Tool "npm"  "npm"     "Included with Node.js LTS." | Out-Null
Test-Tool "java" "Java JDK 17+" "Install Eclipse Temurin JDK 17 from https://adoptium.net/" | Out-Null

$sdkRoot = $env:ANDROID_HOME
if (-not $sdkRoot) { $sdkRoot = $env:ANDROID_SDK_ROOT }
if (-not $sdkRoot) {
  $defaultSdk = Join-Path $env:LOCALAPPDATA "Android\Sdk"
  if (Test-Path $defaultSdk) { $sdkRoot = $defaultSdk }
}

if ($sdkRoot -and (Test-Path $sdkRoot)) {
  Write-Host "[OK]   Android SDK ($sdkRoot)" -ForegroundColor Green
  $env:ANDROID_HOME = $sdkRoot
  $env:ANDROID_SDK_ROOT = $sdkRoot
} else {
  Write-Host "[MISS] Android SDK — Set ANDROID_HOME or install Android Command-Line Tools / Android Studio." -ForegroundColor Yellow
  $missing += "Android SDK"
}

if ($CheckOnly) {
  if ($missing.Count -gt 0) {
    Write-Host ""
    Write-Host "Tip: If your laptop is low on storage or antivirus blocks SDK installs, push this folder to GitHub" -ForegroundColor Cyan
    Write-Host "     and use .github/workflows/build-apk.yml to build the .apk in the cloud for FREE!" -ForegroundColor Cyan
  }
  exit 0
}

if ($missing.Count -gt 0) {
  Write-Host ""
  Write-Host "Cannot build locally yet. Missing: $($missing -join ', ')" -ForegroundColor Red
  Write-Host "Option A: Install the missing tools above and re-run this script."
  Write-Host "Option B (Recommended for limited laptops): Push to GitHub to auto-build the .apk using .github/workflows/build-apk.yml"
  exit 1
}

Write-Host "`n[1/4] Installing npm dependencies..." -ForegroundColor Cyan
npm install
if ($LASTEXITCODE -ne 0) { throw "npm install failed." }

if (-not (Test-Path (Join-Path $PSScriptRoot "android"))) {
  Write-Host "`n[2/4] Adding Android platform via Capacitor..." -ForegroundColor Cyan
  npx cap add android
  if ($LASTEXITCODE -ne 0) { throw "npx cap add android failed." }
} else {
  Write-Host "`n[2/4] Android platform folder already exists. Syncing..." -ForegroundColor Cyan
}

# Ensure useful Android permissions (camera, vibrate, internet) are present
$manifestPath = Join-Path $PSScriptRoot "android\app\src\main\AndroidManifest.xml"
if (Test-Path $manifestPath) {
  $manifest = Get-Content $manifestPath -Raw
  $perms = @(
    'android.permission.CAMERA',
    'android.permission.VIBRATE',
    'android.permission.RECORD_AUDIO'
  )
  foreach ($p in $perms) {
    if ($manifest -notmatch [regex]::Escape($p)) {
      $manifest = $manifest -replace '</manifest>', "    <uses-permission android:name=`"$p`" />`r`n</manifest>"
    }
  }
  Set-Content -Path $manifestPath -Value $manifest -Encoding UTF8
}

Write-Host "`n[3/4] Syncing web app (www/) into Android project..." -ForegroundColor Cyan
npx cap sync android
if ($LASTEXITCODE -ne 0) { throw "npx cap sync android failed." }

Write-Host "`n[4/4] Building Debug APK with Gradle..." -ForegroundColor Cyan
Push-Location (Join-Path $PSScriptRoot "android")
try {
  .\gradlew.bat assembleDebug
  if ($LASTEXITCODE -ne 0) { throw "Gradle assembleDebug failed." }
} finally {
  Pop-Location
}

$apkSource = Join-Path $PSScriptRoot "android\app\build\outputs\apk\debug\app-debug.apk"
$apkDest = Join-Path $PSScriptRoot "Accessibility-BrailleBridge-debug.apk"
if (Test-Path $apkSource) {
  Copy-Item -Path $apkSource -Destination $apkDest -Force
  Write-Host "`nSUCCESS! APK created at:" -ForegroundColor Green
  Write-Host "  $apkDest" -ForegroundColor White
} else {
  throw "Build finished, but APK was not found at $apkSource"
}
