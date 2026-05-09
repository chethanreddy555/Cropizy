@echo off
color 0A
title Cropizy Setup
cls
echo.
echo  ==========================================
echo    CROPIZY - One Click Setup
echo    Setting up your dev environment...
echo  ==========================================
echo.

:: Check Node.js
echo  [1/5] Checking Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    color 0C
    echo.
    echo  ERROR: Node.js is not installed!
    echo.
    echo  Please install it from: https://nodejs.org
    echo  Download the LTS version, install it, then run this script again.
    echo.
    pause
    exit
)
for /f %%v in ('node --version') do echo  Node.js %%v found!
echo.

:: Install Expo CLI
echo  [2/5] Installing Expo CLI...
call npm install -g expo-cli --silent
echo  Expo CLI ready!
echo.

:: Install all packages
echo  [3/5] Installing app packages (2-3 minutes)...
call npm install --silent
echo  Packages installed!
echo.

:: Install web support
echo  [4/5] Adding web browser support...
call npx expo install react-dom react-native-web @expo/metro-runtime --non-interactive 2>nul
echo  Web support added!
echo.

:: Done
echo  [5/5] All done!
echo.
echo  ==========================================
echo    CROPIZY IS READY TO RUN!
echo  ==========================================
echo.
echo  COMMANDS YOU CAN USE:
echo.
echo  See app in BROWSER:
echo    npm run web
echo.
echo  See on iPHONE or Android:
echo    npm start   then scan QR with camera
echo.
echo  ==========================================
echo.
set /p CHOICE= Open in browser now? (y/n):
if /i "%CHOICE%"=="y" (
    echo.
    echo  Starting Cropizy in your browser...
    echo  Wait 15-20 seconds for it to load.
    echo.
    npm run web
)
pause
