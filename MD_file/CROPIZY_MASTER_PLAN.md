# 🌾 CROPIZY — Master Project Plan & Progress Tracker
> Last updated: May 2026 | Mark phases ✅ as you complete them

---

## 📁 FOLDER STRUCTURE (what everything is)

```
Cropizy_Transfer/
│
├── App.js                        ← Root app, wraps all providers + navigator
├── app.json                      ← Expo config (permissions, bundle IDs)
├── package.json                  ← All npm dependencies
├── index.js                      ← Expo entry point (don't touch)
├── SETUP.bat                     ← Windows one-click dev setup script
├── CROPIZY_MASTER_PLAN.md        ← THIS FILE — your project tracker
│
├── firebase.json                 ← Firebase CLI config (deploy targets)
├── firestore.rules               ← Firestore security rules (role-based)
├── firestore.indexes.json        ← All composite DB indexes (21 indexes)
├── storage.rules                 ← Firebase Storage access rules
│
├── functions/                    ← Firebase Cloud Functions (backend logic)
│   ├── index.js                  ← All 8 cloud functions
│   └── package.json              ← Functions dependencies (Node 18)
│
├── admin/                        ← Admin Web Panel (React — pending build)
│   ├── README.md                 ← Admin panel setup guide
│   └── src/                      ← Admin panel source (to be built)
│
└── src/                          ← Mobile App source
    ├── context/                  ← Global state (React Context)
    │   ├── AuthContext.js        ← Firebase Auth, OTP login, session
    │   ├── UserContext.js        ← Profile, notifications (real-time)
    │   └── AppContext.js         ← Cart, language, network status
    │
    ├── firebase/                 ← All Firebase interaction
    │   ├── config.js             ← ⚠️  PUT YOUR KEYS HERE
    │   ├── schema.js             ← 19 Firestore collections documented
    │   └── services/             ← One file per domain
    │       ├── listingService.js
    │       ├── orderService.js
    │       ├── requestService.js
    │       ├── transportService.js
    │       ├── reviewService.js
    │       ├── disputeService.js
    │       ├── earningsService.js
    │       ├── mandiService.js
    │       └── dairyService.js
    │
    ├── hooks/                    ← Custom React hooks (call services cleanly)
    │   ├── useListings.js
    │   ├── useOrders.js
    │   ├── useRequests.js
    │   ├── useTransport.js
    │   ├── useEarnings.js
    │   └── useDairy.js
    │
    ├── navigation/
    │   └── BottomTabNavigator.js ← 5 bottom tabs
    │
    ├── screens/                  ← All 47 screens
    │   ├── auth/                 ← Splash, Language, OTPLogin, Signup
    │   ├── home/                 ← HomeScreen, BrowseScreen (bottom tabs)
    │   ├── crops/                ← 8 crop screens
    │   ├── livestock/            ← 6 livestock screens
    │   ├── organic/              ← 2 organic screens
    │   ├── vendor/               ← 4 vendor screens
    │   ├── transport/            ← 3 transport screens
    │   ├── matches/              ← MatchesScreen
    │   ├── notifications/        ← NotificationsScreen
    │   ├── orders/               ← OrdersScreen, OrderDetailScreen
    │   ├── profile/              ← ProfileScreen, EditProfile, MyRequests, Earnings
    │   └── misc/                 ← AIScanner, RateReview, Dispute, ExportDoc
    │
    ├── theme/
    │   └── colors.js             ← COLORS, RADIUS, SHADOW design system
    │
    └── utils/
        └── formatters.js         ← formatINR, formatDate, getStatusStyle, etc.
```

---

## ✅ PHASE COMPLETION TRACKER

### PHASE 0 — App UI (All Screens)
- [x] Splash Screen
- [x] Language Selection Screen
- [x] OTP Login Screen (UI only)
- [x] Signup Screen (UI only)
- [x] Home Screen (bottom tab)
- [x] Browse Screen (bottom tab)
- [x] CropDetail Screen
- [x] CreateRequest Screen
- [x] CreateListing Screen
- [x] MandiPrice Screen
- [x] ContractFarming Screen
- [x] CropStorage Screen
- [x] MyListings Screen
- [x] GroupSelling Screen
- [x] LivestockDetail Screen
- [x] AnimalHealthCard Screen
- [x] VetSupport Screen
- [x] FeedMarketplace Screen
- [x] DairySupport Screen
- [x] BreedingServices Screen
- [x] OrganicHome Screen
- [x] FarmBox Screen
- [x] VendorRegistration Screen
- [x] VendorDashboard Screen
- [x] BulkOrder Screen
- [x] RecurringSupply Screen
- [x] Matches Screen
- [x] Notifications Screen
- [x] TransportBooking Screen
- [x] TransporterRegistration Screen
- [x] MyBookings Screen
- [x] Orders Screen (bottom tab)
- [x] OrderDetail Screen
- [x] Profile Screen (bottom tab)
- [x] EditProfile Screen
- [x] MyRequests Screen
- [x] Earnings Screen
- [x] AIScanner Screen
- [x] RateReview Screen
- [x] Dispute Screen
- [x] ExportDoc Screen

**Status: 41/41 screens complete ✅**

---

### PHASE 1 — Firebase Project Setup
- [ ] 1.1 Create Firebase project at console.firebase.google.com
- [ ] 1.2 Enable Phone Authentication
- [ ] 1.3 Create Firestore database (region: asia-south1)
- [ ] 1.4 Enable Firebase Storage
- [ ] 1.5 Get config keys and paste into `src/firebase/config.js`
- [ ] 1.6 Upgrade to Blaze plan (needed for Cloud Functions)

**⏱ Estimated time: 15–20 minutes**

---

### PHASE 2 — Install Missing Packages
- [ ] 2.1 Run in project folder:
  ```bash
  npx expo install @react-native-community/netinfo expo-firebase-recaptcha expo-notifications expo-camera
  ```
- [ ] 2.2 Update `app.json` with camera/notification/storage permissions (see below)
- [ ] 2.3 Install Firebase CLI: `npm install -g firebase-tools`
- [ ] 2.4 Login: `firebase login`

**⏱ Estimated time: 10 minutes**

---

### PHASE 3 — Deploy Firebase Rules & Functions
- [ ] 3.1 Run `firebase init` in project root (select Firestore, Functions, Storage)
- [ ] 3.2 Deploy Firestore rules: `firebase deploy --only firestore:rules`
- [ ] 3.3 Deploy Firestore indexes: `firebase deploy --only firestore:indexes`
- [ ] 3.4 Deploy Storage rules: `firebase deploy --only storage:rules`
- [ ] 3.5 Deploy Cloud Functions: `cd functions && npm install && cd .. && firebase deploy --only functions`

**⏱ Estimated time: 20 minutes**

---

### PHASE 4 — Wire OTP Login (Auth Flow)
- [ ] 4.1 Update `OTPLoginScreen.js` to use `expo-firebase-recaptcha`
- [ ] 4.2 Wire `sendOTP()` from AuthContext
- [ ] 4.3 Wire `verifyOTP()` from AuthContext
- [ ] 4.4 Auto-navigate: new user → Signup, existing user → MainApp
- [ ] 4.5 Wire `SignupScreen.js` to call `completeProfile()` from AuthContext
- [ ] 4.6 Test full login flow end-to-end

**⏱ Estimated time: 2–3 hours**

---

### PHASE 5 — Wire Screens to Real Firebase Data
Replace mock arrays with hooks in each screen:

**Crops:**
- [ ] 5.1 HomeScreen — real listings feed via `useListingsFeed()`
- [ ] 5.2 BrowseScreen — filtered listings via `useListingsFeed({ section })`
- [ ] 5.3 CreateListing — `useListingActions().create()`
- [ ] 5.4 MyListings — `useMyListings()` + toggle/boost/sold actions
- [ ] 5.5 CropDetail — `useListing(listingId)` + real inquiry count
- [ ] 5.6 CreateRequest — `useMyRequests().postRequest()`
- [ ] 5.7 MandiPrice — `subscribeMandiPrices()` from mandiService

**Orders & Matches:**
- [ ] 5.8 OrdersScreen — `useOrders('buyer')` real-time
- [ ] 5.9 OrderDetail — real order data + status actions
- [ ] 5.10 MatchesScreen — real matches from Firestore

**Transport:**
- [ ] 5.11 MyBookings — `useMyBookings()`
- [ ] 5.12 TransportBooking — `useMyBookings().bookTransport()`
- [ ] 5.13 TransporterRegistration — `registerTransporter()`

**Profile:**
- [ ] 5.14 ProfileScreen — `useAuth().userProfile`
- [ ] 5.15 EditProfile — `useUser().updateProfile()` + `uploadAvatar()`
- [ ] 5.16 MyRequests — `useMyRequests()`
- [ ] 5.17 Earnings — `useEarnings()`

**Livestock & Dairy:**
- [ ] 5.18 DairySupport — `useDairy()` milk logs + chart
- [ ] 5.19 BreedingServices — `useDairy().animals`

**Misc:**
- [ ] 5.20 Notifications — `useUser().notifications` real-time
- [ ] 5.21 RateReview — `getPendingReviews()` + `submitReview()`
- [ ] 5.22 DisputeScreen — `raiseDispute()` + `getMyDisputes()`

**⏱ Estimated time: 2–4 days**

---

### PHASE 6 — Payment Gateway (Razorpay)
- [ ] 6.1 Create account at razorpay.com
- [ ] 6.2 Complete KYC (needs: PAN card, bank account, business address)
- [ ] 6.3 Install: `npm install react-native-razorpay`
- [ ] 6.4 Create `src/firebase/services/paymentService.js`
- [ ] 6.5 Wire payment into Order flow (Buy Now button → Razorpay checkout)
- [ ] 6.6 Wire payment webhook Cloud Function to update order payment status

**⏱ Estimated time: 1–2 days**

---

### PHASE 7 — Push Notifications (FCM)
- [ ] 7.1 Download `google-services.json` from Firebase Console → put in project root
- [ ] 7.2 Create `src/utils/notificationService.js` (register device, get FCM token)
- [ ] 7.3 Call `updateFCMToken()` on app startup
- [ ] 7.4 Wire deep-link navigation: notification tap → correct screen
- [ ] 7.5 Test: place order → seller gets push notification

**⏱ Estimated time: 1 day**

---

### PHASE 8 — AI Disease Scanner
- [ ] 8.1 Sign up at https://plant.id (free tier: 100 calls/day)
- [ ] 8.2 Get Plant.id API key
- [ ] 8.3 Wire camera capture in `AIDiseaseScanner.js`
- [ ] 8.4 Call Plant.id API with base64 image
- [ ] 8.5 Display disease results with treatment recommendations

**⏱ Estimated time: 1 day**

---

### PHASE 9 — Mandi Prices (Live Data)
- [ ] 9.1 Register at https://data.gov.in (free)
- [ ] 9.2 Get API key for "Agmarknet Price & Arrival"
- [ ] 9.3 Update `functions/index.js` fetchMandiPrices with real API call
- [ ] 9.4 Schedule price refresh every 6 hours via cron function
- [ ] 9.5 Test MandiPrice screen with real data

**⏱ Estimated time: 1 day**

---

### PHASE 10 — Admin Web Panel
- [ ] 10.1 Create React web app inside `admin/` folder
- [ ] 10.2 Dashboard: total users, listings, orders, revenue
- [ ] 10.3 User management (view, suspend, verify KYC)
- [ ] 10.4 Order management (view all orders, resolve disputes)
- [ ] 10.5 Dispute resolution panel
- [ ] 10.6 Mandi price manual override
- [ ] 10.7 Export doc approval workflow
- [ ] 10.8 Deploy to Firebase Hosting or Vercel

**⏱ Estimated time: 1 week**

---

### PHASE 11 — Localization (Multi-language)
- [ ] 11.1 Install: `npm install i18next react-i18next`
- [ ] 11.2 Create translation files: `src/i18n/hi.json`, `en.json`, `pa.json`, `mr.json`
- [ ] 11.3 Wire LanguageScreen to actually switch language
- [ ] 11.4 Wrap all screen text strings with `t('key')`

**⏱ Estimated time: 3–5 days**

---

### PHASE 12 — Build & Deploy to App Stores
- [ ] 12.1 Install EAS CLI: `npm install -g eas-cli`
- [ ] 12.2 `eas build:configure`
- [ ] 12.3 Build Android APK/AAB: `eas build -p android`
- [ ] 12.4 Build iOS IPA: `eas build -p ios`
- [ ] 12.5 Submit to Google Play: `eas submit -p android`
- [ ] 12.6 Submit to Apple App Store: `eas submit -p ios`

**⏱ Estimated time: 2–3 days**

---

## 📜 LICENSES & REGISTRATIONS YOU NEED

### Developer / Technical (Do these first)
| # | License / Account | Cost | Where | Why |
|---|---|---|---|---|
| 1 | **Google Play Developer** | $25 (one-time) | play.google.com/console | To publish Android app |
| 2 | **Apple Developer Program** | $99/year | developer.apple.com | To publish iOS app |
| 3 | **Firebase Blaze Plan** | Pay-as-you-go (~₹0 for MVP) | console.firebase.google.com | For Cloud Functions |
| 4 | **Razorpay Account** | Free (2% per txn) | razorpay.com | Payment gateway |
| 5 | **Plant.id API** | Free (100/day) / $9/month | plant.id | AI disease scanner |
| 6 | **data.gov.in API Key** | Free | data.gov.in | Live mandi prices |
| 7 | **Google Maps API** | Free tier / pay-per-use | console.cloud.google.com | Location & distance features |

### Business / Legal (Do these for launch)
| # | Registration | Cost | Where | Why |
|---|---|---|---|---|
| 8 | **MSME / Udyam Registration** | Free | udyamregistration.gov.in | Gives your business legal identity |
| 9 | **GST Registration** | Free | gst.gov.in | Required if revenue > ₹20L/year (or if you want input tax credit) |
| 10 | **Privacy Policy** | Free (use generator) | privacypolicygenerator.info | Mandatory for both app stores |
| 11 | **Terms of Service** | Free (use generator) | termsofservicegenerator.net | Mandatory for both app stores |
| 12 | **Razorpay KYC** | Free | razorpay.com | Needs: PAN, bank account, business address |

### Optional (Only if expanding)
| # | License | Cost | When needed |
|---|---|---|---|
| 13 | **APEDA Registration** | ₹5,000 | apeda.gov.in | If directly facilitating exports |
| 14 | **FSSAI License** | ₹100–₹7,500 | fssai.gov.in | If handling/delivering organic food boxes yourself |
| 15 | **Shop & Establishment Act** | Varies by state | Your state labour dept. | If you have a physical office |

### app.json Updates Required
```json
{
  "expo": {
    "plugins": [
      ["expo-notifications", { "color": "#1A6B3C" }],
      ["expo-camera", { "cameraPermission": "Allow Cropizy to use camera for crop scanning" }],
      ["expo-image-picker", { "photosPermission": "Allow Cropizy to access photos for listings" }]
    ],
    "android": {
      "googleServicesFile": "./google-services.json",
      "permissions": ["CAMERA","READ_EXTERNAL_STORAGE","WRITE_EXTERNAL_STORAGE","RECEIVE_BOOT_COMPLETED","VIBRATE"]
    },
    "ios": {
      "infoPlist": {
        "NSCameraUsageDescription": "Used to scan crops for disease detection",
        "NSPhotoLibraryUsageDescription": "Used to upload crop and listing photos",
        "NSLocationWhenInUseUsageDescription": "Used to find nearby markets and storage"
      }
    }
  }
}
```

---

## 🌐 HOSTING PLAN

### Mobile App
| Layer | Tool | Cost | Notes |
|---|---|---|---|
| Build | **Expo EAS Build** | Free (30 builds/month) | `eas build -p android/ios` |
| Android Store | **Google Play Console** | $25 one-time | Publish APK/AAB |
| iOS Store | **Apple App Store** | $99/year | Publish IPA |
| OTA Updates | **Expo EAS Update** | Free tier available | Push JS updates without store review |

### Backend (Firebase — all in one)
| Layer | Tool | Cost |
|---|---|---|
| Database | **Firebase Firestore** | Free up to 1GB, 50K reads/day |
| Auth | **Firebase Authentication** | Free (10K verifications/month) |
| File Storage | **Firebase Storage** | Free up to 5GB |
| Business Logic | **Firebase Cloud Functions** | Free 125K calls/month (Blaze required) |
| Push Notifications | **Firebase Cloud Messaging** | Free unlimited |

### Admin Web Panel
| Option | Cost | How to deploy |
|---|---|---|
| **Vercel** (Recommended) | Free | `vercel deploy` from `admin/` folder |
| **Firebase Hosting** | Free (10GB/month) | `firebase deploy --only hosting` |
| **Netlify** | Free | Drag-and-drop or GitHub connect |

### Cost Summary at Launch (₹/month)
| Item | Cost |
|---|---|
| Firebase (MVP traffic) | ₹0 (free tier) |
| Expo EAS Build | ₹0 (free tier) |
| Apple Developer | ~₹700/month (₹8,200/year) |
| Google Play | ₹2,000 one-time |
| Plant.id (if needed) | ₹700/month (~$9) |
| Razorpay | 2% per transaction (no monthly fee) |
| **Total fixed/month** | **~₹700–1,400/month** |

---

## 🖥️ ADMIN PANEL — What Needs to Be Built

Location: `admin/` folder (React web app)

### Pages to build:
```
Dashboard          → User count, listing count, revenue, active orders
Users              → Search, view, suspend, verify KYC
Listings           → All active/paused/boosted listings
Orders             → All orders, status filter, dispute flag
Disputes           → Open/investigating/resolved, resolve with refund
Mandi Prices       → Manual price entry + AGMARKNET sync status
Export Docs        → Approve/reject submitted export doc applications
Payouts            → Pending/paid earnings ledger
Transporters       → Verify transporter documents
Cloud Function Log → Function execution history
```

### Tech stack for admin:
- React + Vite (fast setup)
- Firebase Admin SDK (read all data, bypass user rules)
- TailwindCSS (styling)
- Recharts (dashboard graphs)
- Deploy: Vercel or Firebase Hosting (restricted to admin email only)

---

## 🔑 ENVIRONMENT VARIABLES CHECKLIST

Create a `.env` file in project root (already in `.gitignore` — never commit this):
```
FIREBASE_API_KEY=
FIREBASE_AUTH_DOMAIN=
FIREBASE_PROJECT_ID=
FIREBASE_STORAGE_BUCKET=
FIREBASE_MESSAGING_SENDER_ID=
FIREBASE_APP_ID=
PLANT_ID_API_KEY=
DATA_GOV_IN_API_KEY=
RAZORPAY_KEY_ID=
GOOGLE_MAPS_API_KEY=
```

---

## 📊 CURRENT BUILD STATUS

| Category | Built | Wired to Firebase | Done |
|---|---|---|---|
| UI Screens (41) | ✅ | ❌ | 50% |
| Firebase Schema | ✅ | ✅ | 100% |
| Auth Context | ✅ | ❌ needs OTP wiring | 80% |
| User Context | ✅ | ✅ | 100% |
| App Context | ✅ | ✅ | 100% |
| Service Layer (9) | ✅ | ✅ | 100% |
| Custom Hooks (6) | ✅ | ✅ | 100% |
| Cloud Functions (8) | ✅ | ❌ not deployed yet | 80% |
| Firestore Rules | ✅ | ❌ not deployed yet | 80% |
| Storage Rules | ✅ | ❌ not deployed yet | 80% |
| Firestore Indexes | ✅ | ❌ not deployed yet | 80% |
| Payment (Razorpay) | ❌ | ❌ | 0% |
| Push Notifications | ❌ | ❌ | 0% |
| AI Disease Scanner | ❌ | ❌ | 0% |
| Live Mandi Prices | ❌ | ❌ | 0% |
| Admin Web Panel | ❌ | ❌ | 0% |
| Localization (i18n) | ❌ | ❌ | 0% |
| App Store Build | ❌ | ❌ | 0% |

**Overall: ~55% complete**

---

## 🚀 NEXT IMMEDIATE STEPS (in order)

```
Step 1 → Create Firebase project (15 min)
Step 2 → Paste keys into src/firebase/config.js (2 min)
Step 3 → Run: npx expo install @react-native-community/netinfo expo-firebase-recaptcha expo-notifications expo-camera (5 min)
Step 4 → Run: npx expo start  →  app should boot to SplashScreen
Step 5 → Tell Claude → wire OTP login + all screens to Firebase
Step 6 → Razorpay account + payment integration
Step 7 → Build admin panel
Step 8 → App Store submission
```
