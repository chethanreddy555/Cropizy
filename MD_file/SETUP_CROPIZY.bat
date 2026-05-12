@echo off
color 0A
echo.
echo  =========================================
echo    CROPIZY - Auto Setup Script
echo    This will set up your full project
echo  =========================================
echo.
echo  [Step 1] Checking Node.js...
node --version
if %errorlevel% neq 0 (
    echo  ERROR: Node.js not found. Please install from https://nodejs.org
    pause
    exit
)
echo  Node.js found!
echo.

echo  [Step 2] Installing Expo CLI...
call npm install -g expo-cli
echo.

echo  [Step 3] Creating Cropizy app...
call npx create-expo-app Cropizy --template blank
echo.

echo  [Step 4] Moving into Cropizy folder...
cd Cropizy
echo.

echo  [Step 5] Installing all packages...
call npm install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/stack
call npm install react-native-screens react-native-safe-area-context
call npm install firebase
call npm install @react-native-async-storage/async-storage
call npm install expo-location
call npm install expo-image-picker
call npm install react-native-paper
call npm install react-native-safe-area-context
echo.

echo  [Step 6] Installing web support...
call npx expo install react-dom react-native-web @expo/metro-runtime
echo.

echo  [Step 7] Creating folder structure...
mkdir src
mkdir src\screens
mkdir src\screens\auth
mkdir src\screens\home
mkdir src\screens\crops
mkdir src\screens\livestock
mkdir src\screens\requests
mkdir src\screens\matches
mkdir src\screens\orders
mkdir src\screens\transport
mkdir src\screens\profile
mkdir src\navigation
mkdir src\firebase
mkdir src\context
mkdir src\utils
echo  Folders created!
echo.

echo  [Step 8] Copying your starter code files...
set SOURCE=..\starter_code
xcopy "%SOURCE%\App.js" "." /Y
xcopy "%SOURCE%\src\navigation\BottomTabNavigator.js" "src\navigation\" /Y
xcopy "%SOURCE%\src\screens\auth\SplashScreen.js" "src\screens\auth\" /Y
xcopy "%SOURCE%\src\screens\auth\LanguageScreen.js" "src\screens\auth\" /Y
xcopy "%SOURCE%\src\screens\auth\OTPLoginScreen.js" "src\screens\auth\" /Y
xcopy "%SOURCE%\src\screens\auth\SignupScreen.js" "src\screens\auth\" /Y
xcopy "%SOURCE%\src\screens\home\HomeScreen.js" "src\screens\home\" /Y
xcopy "%SOURCE%\src\screens\home\BrowseScreen.js" "src\screens\home\" /Y
xcopy "%SOURCE%\src\screens\crops\CreateCropListingScreen.js" "src\screens\crops\" /Y
xcopy "%SOURCE%\src\screens\orders\OrdersScreen.js" "src\screens\orders\" /Y
xcopy "%SOURCE%\src\screens\profile\ProfileScreen.js" "src\screens\profile\" /Y
xcopy "%SOURCE%\src\firebase\config.js" "src\firebase\" /Y
echo  Starter code copied!
echo.

echo  =========================================
echo   SETUP COMPLETE!
echo  =========================================
echo.
echo   To open the app in your WEB BROWSER:
echo   1. Stay in this window
echo   2. Type:  npx expo start --web
echo   3. Press Enter
echo   4. Browser opens automatically!
echo.
echo   To open on iPhone:
echo   1. Install "Expo Go" from App Store
echo   2. Type:  npx expo start
echo   3. Scan the QR code with iPhone camera
echo.
echo  =========================================
echo.
set /p STARTNOW=Start the app in browser now? (y/n):
if /i "%STARTNOW%"=="y" (
    echo  Starting Cropizy in browser...
    npx expo start --web
)
pause
