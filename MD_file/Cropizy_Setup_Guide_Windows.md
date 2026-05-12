# Cropizy — Windows Setup Guide
**Your setup:** Windows + Node v22 + npm v10  
**Stack:** Expo (React Native) + Firebase  
**Test:** Real Android phone + Emulator

---

## What You Need to Install (Full List)

| Tool | Purpose | Status |
|------|---------|--------|
| Node.js v22 | Already installed ✅ | Done |
| npm v10 | Already installed ✅ | Done |
| Git | Version control | Install |
| VS Code | Code editor | Install |
| Expo Go (on phone) | Test on real device | Install on phone |
| Android Studio | Emulator on PC | Install |
| Firebase Account | Backend | Create account |

---

## Step 1 — Install Git

1. Download from: https://git-scm.com/download/win
2. Run installer → keep all default settings
3. Verify:
```bash
git --version
# Should show: git version 2.x.x
```

---

## Step 2 — Install VS Code

1. Download from: https://code.visualstudio.com
2. Install these VS Code Extensions (open VS Code → Extensions tab):
   - **ES7+ React/Redux/React-Native snippets** (by dsznajder)
   - **Prettier - Code formatter**
   - **GitLens**
   - **Firebase** (by toba)

---

## Step 3 — Install Android Studio (for emulator)

1. Download from: https://developer.android.com/studio
2. Run installer → choose "Standard" installation
3. After install, open Android Studio:
   - Go to **More Actions → Virtual Device Manager**
   - Click **Create Device**
   - Choose **Pixel 6** → Next
   - Choose system image: **API 33 (Android 13)** → Download → Next → Finish
4. Start the emulator once to confirm it works

> Note: Android Studio needs 8GB+ RAM. If your PC is slow, use your real phone instead — it's actually faster.

---

## Step 4 — Install Expo CLI

Open Command Prompt (or PowerShell) and run:

```bash
npm install -g expo-cli
npm install -g eas-cli
```

Verify:
```bash
expo --version
# Should show: 6.x.x or higher
```

---

## Step 5 — Install Expo Go on Your Phone

1. Open Google Play Store on your Android phone
2. Search: **Expo Go**
3. Install it
4. Keep your phone and PC on the **same WiFi network** — this is required for testing

---

## Step 6 — Create the Cropizy App

Open Command Prompt in the folder where you want to keep the project, then run:

```bash
npx create-expo-app Cropizy --template blank
cd Cropizy
```

This creates the base project. Now install all required packages:

```bash
# Navigation
npm install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/stack
npm install react-native-screens react-native-safe-area-context

# Firebase
npm install firebase

# UI components
npm install react-native-paper react-native-vector-icons

# Location
npm install expo-location

# Image picker (for crop/livestock photos)
npm install expo-image-picker

# AsyncStorage (local storage)
npm install @react-native-async-storage/async-storage

# Date picker
npm install @react-native-community/datetimepicker
```

---

## Step 7 — Create Firebase Project

### 7.1 — Go to Firebase Console
1. Open: https://console.firebase.google.com
2. Sign in with your Google account
3. Click **Add Project**
4. Name it: `cropizy-mvp`
5. Disable Google Analytics (not needed now) → Create Project

### 7.2 — Enable Phone Auth (OTP Login)
1. In Firebase Console → **Authentication** → Get Started
2. Click **Sign-in method** tab
3. Click **Phone** → Enable → Save

### 7.3 — Create Firestore Database
1. Firebase Console → **Firestore Database** → Create Database
2. Choose **Start in test mode** (for now)
3. Select region: `asia-south1` (Mumbai — closest to India)
4. Click Done

### 7.4 — Enable Storage (for photos/videos)
1. Firebase Console → **Storage** → Get Started
2. Start in test mode → Done

### 7.5 — Get Your Config Keys
1. Firebase Console → **Project Settings** (gear icon)
2. Scroll to **Your apps** → Click **</>** (Web icon)
3. Register app name: `cropizy-web`
4. Copy the config object — looks like this:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "cropizy-mvp.firebaseapp.com",
  projectId: "cropizy-mvp",
  storageBucket: "cropizy-mvp.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

---

## Step 8 — Set Up Project Folder Structure

Inside your `Cropizy` folder, create this structure:

```
Cropizy/
├── src/
│   ├── screens/
│   │   ├── auth/
│   │   ├── home/
│   │   ├── crops/
│   │   ├── livestock/
│   │   ├── requests/
│   │   ├── matches/
│   │   ├── orders/
│   │   ├── transport/
│   │   └── profile/
│   ├── navigation/
│   ├── firebase/
│   ├── context/
│   └── utils/
├── assets/
├── App.js
└── app.json
```

Run this in Command Prompt inside your Cropizy folder:

```bash
mkdir src src\screens src\screens\auth src\screens\home src\screens\crops src\screens\livestock src\screens\requests src\screens\matches src\screens\orders src\screens\transport src\screens\profile src\navigation src\firebase src\context src\utils
```

---

## Step 9 — Create Firebase Config File

Create the file `src/firebase/config.js` and paste your Firebase keys:

```javascript
// src/firebase/config.js
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
export default app;
```

---

## Step 10 — Run the App

### On your Android phone:
```bash
npx expo start
```
- A QR code will appear in your terminal
- Open **Expo Go** app on your phone
- Scan the QR code
- The app loads on your phone instantly

### On the emulator:
```bash
npx expo start
```
- Press **a** in the terminal
- The emulator opens automatically

---

## Step 11 — Set Up Admin Panel (Separate Web App)

The admin panel is a separate React web app that runs in your browser.

```bash
# Go back to parent folder (not inside Cropizy)
cd ..

# Create admin panel
npx create-react-app cropizy-admin
cd cropizy-admin

# Install Firebase and UI
npm install firebase
npm install antd @ant-design/icons
```

Create `src/firebase/config.js` with the same Firebase config as above.

Run the admin panel:
```bash
npm start
# Opens at http://localhost:3000
```

---

## Step 12 — Version Control Setup

```bash
# Inside Cropizy folder
git init
git add .
git commit -m "Initial Cropizy setup"
```

Create a free account at https://github.com and push:
```bash
git remote add origin https://github.com/YOUR_USERNAME/cropizy.git
git push -u origin main
```

---

## Your Build Order from Here

Now that everything is set up, build in this order:

### Week 1
- [ ] Splash screen (logo + language picker)
- [ ] OTP Login screen (Firebase Phone Auth)
- [ ] Signup form (name, role, location)
- [ ] Bottom tab navigation (5 tabs)
- [ ] Home screen with 4 mode tiles

### Week 2
- [ ] Create Crop Listing screen
- [ ] Browse Crop Listings screen
- [ ] Crop Detail screen

### Week 3
- [ ] Create Livestock Listing screen
- [ ] Browse Livestock Listings
- [ ] Livestock Detail screen

### Week 4
- [ ] Create Request screen
- [ ] Requests saved to Firestore
- [ ] Basic Admin web dashboard (see requests)

### Week 5
- [ ] Admin can manually match request to listing
- [ ] Buyer gets notified of match
- [ ] Matches screen

### Week 6
- [ ] Confirm deal → create order
- [ ] Order tracking screen
- [ ] Transport booking screen

---

## Quick Reference Commands

```bash
# Start mobile app
cd Cropizy && npx expo start

# Start admin panel
cd cropizy-admin && npm start

# Install a new package
npm install package-name

# Check for errors
npx expo doctor
```

---

## Common Windows Issues + Fixes

| Problem | Fix |
|---------|-----|
| `expo` not recognized | Run: `npm install -g expo-cli` again as Administrator |
| Phone not connecting | Make sure phone and PC are on same WiFi |
| Emulator slow | Use phone instead, or increase RAM in Android Studio AVD settings |
| Firebase OTP not working | Add your phone number to Firebase Auth test numbers during development |
| `npm install` errors | Delete `node_modules` folder → run `npm install` again |

---

*Setup Guide v1.0 — Cropizy MVP — Windows*
