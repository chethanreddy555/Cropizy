# Cropizy — Developer Quickstart Guide
**For:** Self-build (You are the developer)  
**Stack:** React Native + Firebase

---

## Recommended Tech Stack

### Why React Native?
- One codebase → Android app + Web admin panel
- Large community, many free UI libraries
- You can start without Mac (Android only)
- Expo makes it even faster to start

### Why Firebase?
- OTP auth for India (+91) built-in
- Real-time database (Firestore)
- Free file storage for photos/videos
- Free push notifications (FCM)
- No server setup needed in Phase 1

---

## Project Setup — Step by Step

### Step 1: Install Tools
```bash
# Install Node.js (v18+)
# Download from: https://nodejs.org

# Install Expo CLI
npm install -g expo-cli

# Install VS Code (editor)
# Download from: https://code.visualstudio.com
```

### Step 2: Create React Native App
```bash
npx create-expo-app Cropizy
cd Cropizy
npx expo start
```

### Step 3: Set Up Firebase
1. Go to https://console.firebase.google.com
2. Create project: "Cropizy"
3. Enable these services:
   - Authentication → Phone (OTP)
   - Firestore Database
   - Storage
   - Cloud Messaging (FCM)
4. Download `google-services.json` → place in `/android/app/`

### Step 4: Install Key Packages
```bash
# Firebase
npm install firebase @react-native-firebase/app
npm install @react-native-firebase/auth
npm install @react-native-firebase/firestore
npm install @react-native-firebase/storage

# Navigation
npm install @react-navigation/native
npm install @react-navigation/bottom-tabs
npm install @react-navigation/stack

# UI
npm install react-native-paper
npm install react-native-vector-icons

# Location
npm install expo-location

# Image picker
npm install expo-image-picker
```

---

## Folder Structure

```
Cropizy/
├── src/
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── SplashScreen.js
│   │   │   ├── LanguageScreen.js
│   │   │   └── OTPLoginScreen.js
│   │   ├── home/
│   │   │   └── HomeScreen.js
│   │   ├── crops/
│   │   │   ├── CropListingsScreen.js
│   │   │   ├── CropDetailScreen.js
│   │   │   └── CreateCropListingScreen.js
│   │   ├── livestock/
│   │   │   ├── LivestockListingsScreen.js
│   │   │   ├── LivestockDetailScreen.js
│   │   │   └── CreateLivestockListingScreen.js
│   │   ├── requests/
│   │   │   └── CreateRequestScreen.js
│   │   ├── matches/
│   │   │   └── MatchesScreen.js
│   │   ├── orders/
│   │   │   └── OrdersScreen.js
│   │   ├── transport/
│   │   │   └── TransportBookingScreen.js
│   │   └── profile/
│   │       └── ProfileScreen.js
│   ├── navigation/
│   │   ├── AppNavigator.js
│   │   └── BottomTabNavigator.js
│   ├── firebase/
│   │   ├── config.js
│   │   ├── auth.js
│   │   ├── firestore.js
│   │   └── storage.js
│   ├── context/
│   │   └── AuthContext.js
│   └── utils/
│       └── helpers.js
├── admin/           ← Separate React web app for admin panel
│   └── src/
│       ├── pages/
│       │   ├── Dashboard.js
│       │   ├── Requests.js
│       │   ├── Matches.js
│       │   └── Orders.js
│       └── App.js
└── App.js
```

---

## Build Checklist

### Phase 1 — Auth + Home
- [ ] Splash screen with language picker
- [ ] OTP login (Firebase Phone Auth)
- [ ] Signup form (name, role, location)
- [ ] Home screen with 4 mode tiles
- [ ] Bottom navigation (5 tabs)

### Phase 2 — Listings
- [ ] Create crop listing (form + image upload)
- [ ] Browse crop listings (list view + filters)
- [ ] Crop listing detail screen
- [ ] Create livestock listing (form + image/video)
- [ ] Browse livestock listings
- [ ] Livestock listing detail screen

### Phase 3 — Requests
- [ ] Create request screen (unified form)
- [ ] Request stored in Firestore
- [ ] Admin can see requests on web dashboard

### Phase 4 — Admin + Matching
- [ ] Admin web panel (React, separate app)
- [ ] Admin sees open requests
- [ ] Admin can pick matching listings
- [ ] Match created in DB
- [ ] Buyer gets push notification (FCM)
- [ ] Buyer sees Matches screen

### Phase 5 — Orders + Transport
- [ ] Buyer confirms match → order created
- [ ] Transport booking form
- [ ] Order tracking screen with status pipeline

---

## Admin Panel — Quick Setup

The admin panel is a separate React web app.

```bash
# Inside your project folder
npx create-react-app admin
cd admin
npm install firebase
npm install antd  # or use Material UI
```

Admin uses the same Firebase project — no separate backend needed.

```javascript
// admin/src/firebase/config.js
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  // Copy from Firebase Console → Project Settings
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
```

---

## WhatsApp Notifications

Use **Wati.io** (India-friendly, affordable):
1. Sign up at wati.io
2. Connect your WhatsApp Business number
3. Use their API to send messages

```javascript
// Send WhatsApp notification on match
async function sendWhatsAppAlert(mobile, message) {
  await fetch('https://live-mt-server.wati.io/api/v1/sendSessionMessage', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer YOUR_WATI_TOKEN',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      whatsappNumber: mobile,
      messageText: message
    })
  });
}
```

Call this when admin creates a match:
> "Cropizy: We found a match for your 1000kg Maize request. Seller: Ramesh Patil, ₹17.5/kg. Reply to confirm."

---

## Firestore Rules (Basic)

```javascript
// firestore.rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
    
    // Anyone logged in can read listings
    match /crop_listings/{id} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == resource.data.seller_id;
    }
    
    match /livestock_listings/{id} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == resource.data.seller_id;
    }
    
    // Only authenticated users can create requests
    match /requests/{id} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth.uid == resource.data.buyer_id;
    }
    
    // Matches and orders — read by involved parties
    match /matches/{id} {
      allow read: if request.auth.uid == resource.data.buyer_id 
                  || request.auth.uid == resource.data.seller_id;
    }
    
    match /orders/{id} {
      allow read: if request.auth.uid == resource.data.buyer_id 
                  || request.auth.uid == resource.data.seller_id;
    }
  }
}
```

---

## Tips for Building Solo

1. **Use Expo Go** on your own Android phone to test as you build — no emulator needed
2. **Start with Firestore** not a SQL database — faster to change structure as you learn
3. **Build admin panel first** before complex mobile features — you need it to test matching
4. **Don't build payment** — accept cash and add Razorpay later (Phase 2)
5. **Test with real farmers** — show the app after Week 4, get feedback before building more

---

## Useful Resources

| Resource | URL |
|----------|-----|
| React Native Docs | https://reactnative.dev |
| Expo Docs | https://docs.expo.dev |
| Firebase Docs | https://firebase.google.com/docs |
| React Navigation | https://reactnavigation.org |
| Wati (WhatsApp API) | https://wati.io |
| Razorpay (Payments, Phase 2) | https://razorpay.com |

---

*Quickstart v1.0 — Cropizy MVP*
