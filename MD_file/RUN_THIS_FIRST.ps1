# ================================================
#   CROPIZY - One-Click Setup Script
#   Right-click this file -> "Run with PowerShell"
# ================================================

Write-Host ""
Write-Host "  =================================" -ForegroundColor Green
Write-Host "    CROPIZY Setup Starting..." -ForegroundColor Green
Write-Host "  =================================" -ForegroundColor Green
Write-Host ""

# Get the folder this script is in
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$cropizyPath = Join-Path $root "Cropizy"
$starterPath = Join-Path $root "starter_code"

# ── STEP 1: Create screen subfolders ─────────────────────
Write-Host "  [1/5] Creating folder structure..." -ForegroundColor Cyan

$folders = @(
    "src\screens\auth",
    "src\screens\home",
    "src\screens\crops",
    "src\screens\livestock",
    "src\screens\requests",
    "src\screens\matches",
    "src\screens\orders",
    "src\screens\transport",
    "src\screens\profile",
    "src\navigation",
    "src\firebase",
    "src\context",
    "src\utils"
)

foreach ($folder in $folders) {
    $fullPath = Join-Path $cropizyPath $folder
    if (-not (Test-Path $fullPath)) {
        New-Item -ItemType Directory -Path $fullPath -Force | Out-Null
        Write-Host "    Created: $folder" -ForegroundColor Gray
    } else {
        Write-Host "    Exists:  $folder" -ForegroundColor Gray
    }
}

Write-Host "  Folders ready!" -ForegroundColor Green
Write-Host ""

# ── STEP 2: Copy starter files ────────────────────────────
Write-Host "  [2/5] Copying starter code files..." -ForegroundColor Cyan

$filesToCopy = @(
    @{ From = "App.js";                                               To = "App.js" },
    @{ From = "src\navigation\BottomTabNavigator.js";                 To = "src\navigation\BottomTabNavigator.js" },
    @{ From = "src\firebase\config.js";                               To = "src\firebase\config.js" },
    @{ From = "src\screens\auth\SplashScreen.js";                     To = "src\screens\auth\SplashScreen.js" },
    @{ From = "src\screens\auth\LanguageScreen.js";                   To = "src\screens\auth\LanguageScreen.js" },
    @{ From = "src\screens\auth\OTPLoginScreen.js";                   To = "src\screens\auth\OTPLoginScreen.js" },
    @{ From = "src\screens\auth\SignupScreen.js";                     To = "src\screens\auth\SignupScreen.js" },
    @{ From = "src\screens\home\HomeScreen.js";                       To = "src\screens\home\HomeScreen.js" },
    @{ From = "src\screens\home\BrowseScreen.js";                     To = "src\screens\home\BrowseScreen.js" },
    @{ From = "src\screens\crops\CreateCropListingScreen.js";         To = "src\screens\crops\CreateCropListingScreen.js" },
    @{ From = "src\screens\orders\OrdersScreen.js";                   To = "src\screens\orders\OrdersScreen.js" },
    @{ From = "src\screens\profile\ProfileScreen.js";                 To = "src\screens\profile\ProfileScreen.js" }
)

foreach ($file in $filesToCopy) {
    $fromPath = Join-Path $starterPath $file.From
    $toPath   = Join-Path $cropizyPath $file.To

    if (Test-Path $fromPath) {
        Copy-Item -Path $fromPath -Destination $toPath -Force
        Write-Host "    Copied: $($file.To)" -ForegroundColor Gray
    } else {
        Write-Host "    MISSING source: $($file.From)" -ForegroundColor Yellow
    }
}

Write-Host "  Files copied!" -ForegroundColor Green
Write-Host ""

# ── STEP 3: Install npm packages ─────────────────────────
Write-Host "  [3/5] Installing packages (this takes 2-3 minutes)..." -ForegroundColor Cyan
Set-Location $cropizyPath

npm install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/stack react-native-screens react-native-safe-area-context firebase @react-native-async-storage/async-storage expo-location expo-image-picker 2>&1 | Out-Null

Write-Host "  Packages installed!" -ForegroundColor Green
Write-Host ""

# ── STEP 4: Install web support ───────────────────────────
Write-Host "  [4/5] Adding web browser support..." -ForegroundColor Cyan
npx expo install react-dom react-native-web @expo/metro-runtime 2>&1 | Out-Null
Write-Host "  Web support added!" -ForegroundColor Green
Write-Host ""

# ── STEP 5: Done! ─────────────────────────────────────────
Write-Host "  [5/5] Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "  =================================" -ForegroundColor Green
Write-Host "   CROPIZY IS READY!" -ForegroundColor Green
Write-Host "  =================================" -ForegroundColor Green
Write-Host ""
Write-Host "  To see the app in your BROWSER:" -ForegroundColor Yellow
Write-Host "    npx expo start --web" -ForegroundColor White
Write-Host ""
Write-Host "  To see on your iPHONE:" -ForegroundColor Yellow
Write-Host "    1. Install Expo Go from App Store" -ForegroundColor White
Write-Host "    2. Run: npx expo start" -ForegroundColor White
Write-Host "    3. Scan QR code with iPhone camera" -ForegroundColor White
Write-Host ""

$answer = Read-Host "  Open app in browser right now? (y/n)"
if ($answer -eq "y") {
    Write-Host ""
    Write-Host "  Starting Cropizy in browser..." -ForegroundColor Green
    npx expo start --web
}
