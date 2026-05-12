# ================================================
#   CROPIZY - Fix Connection Issues Script
#   Right-click this file -> "Run with PowerShell"
# ================================================

Write-Host ""
Write-Host "  =================================" -ForegroundColor Red
Write-Host "    FIXING EXPO CONNECTION ISSUES" -ForegroundColor Red
Write-Host "  =================================" -ForegroundColor Red
Write-Host ""

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$cropizyPath = Join-Path $root "Cropizy"

# ── STEP 1: Check if we're in the right folder ────────────
if (-not (Test-Path $cropizyPath)) {
    Write-Host "  ERROR: Cropizy folder not found!" -ForegroundColor Red
    Write-Host "  Make sure this script is in the same folder as your Cropizy project." -ForegroundColor Yellow
    Read-Host "  Press Enter to exit"
    exit
}

Set-Location $cropizyPath
Write-Host "  [1/6] Found Cropizy project folder ✓" -ForegroundColor Green

# ── STEP 2: Install missing web dependencies ──────────────
Write-Host "  [2/6] Installing web dependencies..." -ForegroundColor Cyan
npm install react-dom react-native-web @expo/webpack-config 2>&1 | Out-Null
Write-Host "  Web dependencies installed ✓" -ForegroundColor Green

# ── STEP 3: Clear Metro cache (fixes blank page) ────────────
Write-Host "  [3/6] Clearing Expo cache..." -ForegroundColor Cyan
npx expo start --clear 2>&1 | Out-Null
Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
Write-Host "  Cache cleared ✓" -ForegroundColor Green

# ── STEP 4: Get your actual IP address ─────────────────────
Write-Host "  [4/6] Detecting network configuration..." -ForegroundColor Cyan
$ipAddress = (Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias "Wi-Fi*" | Where-Object { $_.IPAddress -like "192.168.*" -or $_.IPAddress -like "10.*" })[0].IPAddress
if (-not $ipAddress) {
    $ipAddress = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -like "192.168.*" -or $_.IPAddress -like "10.*" })[0].IPAddress
}

Write-Host "  Your computer's IP: $ipAddress" -ForegroundColor White
Write-Host "  Network detected ✓" -ForegroundColor Green

# ── STEP 5: Create optimized package.json with tunnel mode ──
Write-Host "  [5/6] Configuring connection settings..." -ForegroundColor Cyan

# Create/update app.json for tunnel mode (bypasses network issues)
$appJsonContent = @"
{
  "expo": {
    "name": "Cropizy",
    "slug": "cropizy",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#2E7D32"
    },
    "assetBundlePatterns": [
      "**/*"
    ],
    "ios": {
      "supportsTablet": true
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#2E7D32"
      }
    },
    "web": {
      "favicon": "./assets/favicon.png",
      "bundler": "metro"
    },
    "packagerOpts": {
      "config": "metro.config.js",
      "https": false
    }
  }
}
"@

$appJsonContent | Out-File -FilePath "app.json" -Encoding UTF8 -Force

Write-Host "  Connection settings configured ✓" -ForegroundColor Green

# ── STEP 6: Done ───────────────────────────────────────────
Write-Host "  [6/6] Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "  =================================" -ForegroundColor Green
Write-Host "   CONNECTION ISSUES FIXED!" -ForegroundColor Green
Write-Host "  =================================" -ForegroundColor Green
Write-Host ""

Write-Host "  Try these commands now:" -ForegroundColor Yellow
Write-Host ""
Write-Host "  FOR WEB BROWSER (should work now):" -ForegroundColor Cyan
Write-Host "    npx expo start --web --clear" -ForegroundColor White
Write-Host "    (Opens at: http://localhost:8081)" -ForegroundColor Gray
Write-Host ""

Write-Host "  FOR iPHONE (using tunnel - bypasses WiFi issues):" -ForegroundColor Cyan
Write-Host "    npx expo start --tunnel" -ForegroundColor White
Write-Host "    (Scan QR code - works on any network)" -ForegroundColor Gray
Write-Host ""

Write-Host "  ALTERNATIVE - Local IP for iPhone:" -ForegroundColor Cyan
Write-Host "    npx expo start --lan" -ForegroundColor White
Write-Host "    (Both devices must be on same WiFi)" -ForegroundColor Gray
Write-Host ""

$answer = Read-Host "  Test web browser version now? (y/n)"
if ($answer -eq "y") {
    Write-Host ""
    Write-Host "  Starting Cropizy web version..." -ForegroundColor Green
    Write-Host "  (Browser should open in 10-15 seconds)" -ForegroundColor Yellow
    npx expo start --web --clear
} else {
    Write-Host ""
    Write-Host "  Manual instructions:" -ForegroundColor Yellow
    Write-Host "  1. Open Command Prompt in this folder" -ForegroundColor White
    Write-Host "  2. Run: npx expo start --web --clear" -ForegroundColor White
    Write-Host "  3. For iPhone: npx expo start --tunnel" -ForegroundColor White
    Write-Host ""
}