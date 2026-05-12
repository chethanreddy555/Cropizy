# 🌾 CROPIZY — Complete Product, Business & Deployment Guide
> **Version:** 1.0 — May 2026  
> **Stack:** React Native (Expo SDK 54) · Firebase v10 · React Admin Panel (Vite + Tailwind)  
> **This document covers:** Business model · External APIs · Admin panel usage · Full deployment · Git pre-push checklist

---

## TABLE OF CONTENTS

1. [Business Model — Full End-to-End](#1-business-model--full-end-to-end)
2. [Who Uses Cropizy — The 5 Participants](#2-who-uses-cropizy--the-5-participants)
3. [How a Transaction Flows — Step by Step](#3-how-a-transaction-flows--step-by-step)
4. [Revenue Streams — How Cropizy Makes Money](#4-revenue-streams--how-cropizy-makes-money)
5. [Unit Economics](#5-unit-economics)
6. [Market Opportunity](#6-market-opportunity)
7. [Competitive Advantage](#7-competitive-advantage)
8. [Organization Structure](#8-organization-structure)
9. [External APIs Required](#9-external-apis-required)
10. [Firebase Setup — Complete](#10-firebase-setup--complete)
11. [Admin Panel — Full Guide](#11-admin-panel--full-guide)
12. [Mobile App Deployment](#12-mobile-app-deployment)
13. [Environment Variables & Secrets](#13-environment-variables--secrets)
14. [Firebase Cloud Functions Deployment](#14-firebase-cloud-functions-deployment)
15. [Git Pre-Push Final Checklist](#15-git-pre-push-final-checklist)
16. [Missing Files — What They Are & Exactly What To Do](#16-missing-files--what-they-are--exactly-what-to-do)
17. [Security & Vulnerability Protection](#17-security--vulnerability-protection)
18. [Complete File Structure — Every File Explained](#18-complete-file-structure--every-file-explained)

---

## 1. Business Model — Full End-to-End

### The Core Problem Cropizy Solves

India's agriculture crisis is **not a production problem** — farmers grow enough food to feed the country and export. It is a **market access, price discovery, and trust problem.**

- A wheat farmer in Ludhiana does not know a flour mill buyer in Delhi exists
- A buyer has no way to verify a farmer's quality, quantity, or reliability
- A transporter drives empty trucks 40% of the time in one direction
- A farmer sells to a local middleman (arhatiya) at whatever price is offered — no options, no information
- 30–40% of produce is wasted because it cannot reach buyers before it spoils

**Cropizy is the trust layer + marketplace layer** that connects all five participants — farmer, buyer, vendor, transporter, and veterinarian — in one digital ecosystem. This is the same structural model as Uber (drivers + riders) or Amazon (sellers + buyers), applied to a ₹35 lakh crore Indian agriculture market that is 90% offline.

### Why Now

Three macro tailwinds make 2025–2026 the correct window:

**1. Government Push:** India's Digital Agriculture Mission allocated ₹2,817 crore (2025–2030) specifically for agri-tech platforms. AgriStack (government's farmer database) is opening API access. ONDC (Open Network for Digital Commerce) is mandating digital agriculture integration. Cropizy can ride all three.

**2. Urban Food Behavior Shift:** Post-COVID India permanently changed how urban households buy food. Farm-direct, organic, and subscription food delivery grew 340% between 2020–2024 and continues growing. The Farm Box feature directly captures this.

**3. Competitor Weakness:** DeHaat is B2B only. Ninjacart is logistics-focused in limited geographies. AgriBazaar is a price discovery tool, not a marketplace. None have a full multi-sided ecosystem (farmer + buyer + transport + vet + AI + organic D2C) in one product. That is Cropizy's gap.

---

## 2. Who Uses Cropizy — The 5 Participants

### 🌾 Farmer (Supply Side — Primary User)
**Pain before Cropizy:** Sells to local middleman at whatever price offered. No price discovery. No transport options. No buyers outside his district. Animal diseases detected too late.

**Value Cropizy gives:**
- Live Mandi prices (know market rate before selling)
- Create listings visible to verified buyers across India
- AI Disease Scanner — catches crop/animal disease early from photos
- Group Selling — pool with other farmers to negotiate bulk price
- Contract Farming — lock guaranteed price before harvest
- Crop Storage — book cold storage to wait for better prices
- Transport booking — book trucks directly without middlemen
- Animal Health Card — digital health passport for livestock
- Breeding Services — AI insemination booking
- Export Documentation — generate phyto/origin/APEDA certificates

**Farmer acquisition cost:** ₹150–400 via WhatsApp groups, field agents, and referrals

### 🏢 Buyer / Vendor (Demand Side — Revenue Payer)
**Who they are:** Flour mills, rice mills, dal mills, restaurant chains, hotel chains (HORECA), export houses, supermarkets, food processors, cold drink companies, animal feed companies.

**Pain before Cropizy:** Cannot verify farmer quality. Cannot guarantee consistent supply. Depends on brokers who add 8–15% margin. Cannot track orders or invoices digitally.

**Value Cropizy gives:**
- Verified farmer listings with ratings and photos
- Bulk orders at 5–15% below retail (direct from farmer pools)
- Recurring supply contracts — guaranteed weekly/monthly supply
- Vendor dashboard with supplier management, contracts, invoice history
- Direct-to-consumer bypass for organic buyers (Farm Box)

**Buyer LTV (Lifetime Value):** ₹1.2–4.8 lakh/year in platform fees and commissions

### 🚛 Transporter
**Pain before Cropizy:** Empty return trips 30–40% of the time. No digital load matching. Cash-only payments.

**Value Cropizy gives:**
- Load matching on existing routes
- Instant booking notifications
- Digital payment settlement
- Rating system builds reputation

### 🩺 Veterinarian / Agri-Expert
**Pain before Cropizy:** No digital patient pipeline. Limited geographic reach.

**Value Cropizy gives:**
- Listed on VetSupport screen as verified professionals
- Receive appointment requests from farmers in their area
- Future: telemedicine video consultations

### 👑 Admin / Platform Operator (You)
Controls and monitors everything via the web-based Admin Panel:
- Verify KYC of farmers, buyers, transporters, vets
- Moderate listings (approve/reject flagged content)
- Manage disputes between buyers and sellers
- Set platform commission rates
- Monitor all Mandi prices
- Review export document applications
- Manage payouts to farmers and transporters
- View all platform metrics in real-time

---

## 3. How a Transaction Flows — Step by Step

### Full Crop Sale Transaction

```
STEP 1 — Farmer Lists
  Farmer opens app → Creates Listing → Uploads photos → Sets price, qty, grade
  Firestore: listings/{listingId} created with status: 'active'
  Cloud Function: onNewListing() triggers → matches with existing buyer requests
  Matching score calculated (0–100) → Match notifications sent to buyers

STEP 2 — Buyer Discovers
  Buyer gets push notification OR searches manually in Browse
  Buyer views listing → Sees seller rating, photos, Mandi price comparison
  Buyer places order → Pays 10% advance (escrow) via payment gateway

STEP 3 — Order Created
  Firestore: orders/{orderId} created with status: 'confirmed'
  Farmer gets notified → Accepts order
  Farmer books transport via TransportBookingScreen
  Firestore: transportBookings/{bookingId} created

STEP 4 — Delivery
  Transporter picks up goods → Status updated to 'in_transit'
  Buyer receives goods → Confirms delivery in app
  Firestore: order status → 'delivered'

STEP 5 — Payment Settlement
  Escrow released to farmer
  Platform commission (2%) retained by Cropizy
  Transporter booking fee settled
  Both parties rate each other → Ratings update seller/buyer profiles

STEP 6 — Data Layer
  Every transaction adds to Cropizy's data moat:
  price data, quality data, reliability scores, route data, seasonal patterns
```

### Farm Box Subscription Transaction
```
Consumer subscribes → Selects Weekly Premium Box (₹1,799/week)
Cropizy sources from partnered organic farmers (contract farming)
Box packed at collection center → Delivered via third-party logistics (Dunzo/DTDC)
Farmer paid weekly → Consumer charged weekly via auto-debit
Cropizy margin: ₹400–600 per box (22–33%)
```

---

## 4. Revenue Streams — How Cropizy Makes Money

### Stream 1: Transaction Commission (Core Engine)
| Segment | Commission Rate | Example |
|---|---|---|
| Crop sales | 1.5–2.5% of GMV | ₹5L wheat order → ₹10,000 revenue |
| Livestock sales | 2–3% of GMV | ₹3L buffalo sale → ₹9,000 revenue |
| Transport bookings | 5–8% of booking value | ₹10,000 transport → ₹700 revenue |
| Bulk orders | 1.5% of GMV | ₹50L bulk wheat → ₹75,000 revenue |

**Monthly GMV target (Year 1):** ₹10–50 crore → **Revenue: ₹15–75 lakh/month**  
**Monthly GMV target (Year 2):** ₹100–500 crore → **Revenue: ₹1.5–7.5 crore/month**

### Stream 2: Vendor / Buyer Subscription (SaaS Layer)
Premium buyers pay monthly for advanced features:
- Basic: Free (limited to 5 orders/month)
- Professional: ₹4,999/month (unlimited orders, Recurring Supply, Vendor Dashboard)
- Enterprise: ₹14,999/month (dedicated account manager, custom reporting, API access)

**Target: 500 professional + 200 enterprise subscribers by Year 2**  
**Monthly recurring revenue at target: ₹2.5 crore + ₹3 crore = ₹5.5 crore MRR**

### Stream 3: Farm Box Subscriptions (D2C, Highest Margin)
| Plan | Price/Week | Cost of Goods | Cropizy Margin |
|---|---|---|---|
| Essential | ₹999 | ₹650 | ₹349 (35%) |
| Premium | ₹1,799 | ₹1,100 | ₹699 (39%) |
| Family | ₹2,999 | ₹1,900 | ₹1,099 (37%) |

**10,000 subscribers at average ₹1,799/week = ₹7.2 crore/week = ₹28.8 crore/month GMV**  
**Cropizy margin at 38%: ₹10.9 crore/month** — this is the highest-margin line in the business

### Stream 4: Listing Boost & Advertising
- Farmer listing boost: ₹299/7 days, ₹699/30 days → Featured placement in search
- Brand banner (fertilizer, seed, insurance companies): ₹50,000–2,00,000/month
- Mandi Price screen sponsorship: ₹30,000/month per crop category

### Stream 5: AI Disease Scanner (Freemium → Paid)
- Phase 1 (now): Free to build trust and dataset
- Phase 2 (12 months): ₹49/scan premium, or ₹299/month unlimited
- Phase 3 (24 months): ₹599/month Animal Health Plan (covers scans + vet priority booking)

### Stream 6: Data & Fintech (Long-term, Highest Value)
- **Agri-Fintech:** Banks pay ₹200–500 per farmer profile for loan underwriting (transaction history = creditworthiness proof)
- **Crop Insurance:** Insurance companies pay for planting/disease data
- **Government Contracts:** State governments buy anonymized price and production data for policy
- **Input Company Analytics:** Fertilizer and seed companies pay for farmer behavior data

---

## 5. Unit Economics

### Farmer (Supply Side)
| Metric | Value |
|---|---|
| Acquisition cost (field agent + digital) | ₹150–400 |
| Average listings per year | 2–3 |
| Average listing GMV | ₹3–8 lakh |
| Commission per listing at 2% | ₹6,000–16,000 |
| Annual revenue per farmer | ₹12,000–48,000 |
| Payback period on acquisition | < 1 month |
| **LTV / CAC ratio** | **30–120x** |

### Buyer / Vendor (Demand Side)
| Metric | Value |
|---|---|
| Acquisition cost (sales team outreach) | ₹2,000–8,000 |
| Average monthly purchase volume | ₹10–50 lakh |
| Commission at 2% | ₹20,000–1,00,000/month |
| Subscription fee | ₹5,000–15,000/month |
| **Annual revenue per buyer** | **₹3–13.8 lakh** |
| **LTV / CAC ratio** | **40–100x** |

---

## 6. Market Opportunity

| Market | Size | Cropizy's Addressable Slice |
|---|---|---|
| Indian agriculture total | ₹35 lakh crore/year | — |
| Agri-trade (farmer-to-buyer) | ₹12 lakh crore/year | 0.3% = ₹3,600 crore GMV |
| Organic food D2C | ₹18,000 crore (2025, growing 30%/yr) | 3% = ₹540 crore |
| Agri-transport | ₹2.7 lakh crore/year | 0.2% = ₹540 crore |
| Animal health & vet services | ₹22,000 crore/year | 1% = ₹220 crore |
| **Total Serviceable Market (3 years)** | | **₹4,900 crore GMV** |
| **Cropizy Revenue at 2% avg commission** | | **₹98 crore/year** |

At 15x revenue multiple (standard SaaS/marketplace in India), this is a **₹1,470 crore valuation business** at maturity. Seed round on 10% traction = ₹15–25 crore valuation. Series A = ₹100–300 crore valuation.

---

## 7. Competitive Advantage

### Why Cropizy Wins

| Feature | Cropizy | DeHaat | Ninjacart | AgriBazaar |
|---|---|---|---|---|
| Farmer-to-buyer direct marketplace | ✅ | ❌ | ❌ | ✅ |
| Live Mandi prices | ✅ | ✅ | ❌ | ✅ |
| Transport booking | ✅ | ❌ | ✅ | ❌ |
| AI Disease Scanner | ✅ | ❌ | ❌ | ❌ |
| Livestock + Animal health | ✅ | ❌ | ❌ | ❌ |
| D2C organic subscription (Farm Box) | ✅ | ❌ | ❌ | ❌ |
| Contract farming | ✅ | ✅ | ❌ | ❌ |
| Group selling (pooling) | ✅ | ❌ | ❌ | ❌ |
| Export documentation | ✅ | ❌ | ❌ | ❌ |
| Cold storage booking | ✅ | ❌ | ❌ | ❌ |
| Admin panel (real-time ops) | ✅ | — | — | — |
| Multi-language Indian UI | ✅ | ✅ | ❌ | ❌ |

**Cropizy is the only platform with all of these in one product.** The multi-sided network effect means every new participant type makes the platform more valuable for all others — this is defensible at scale.

---

## 8. Organization Structure

### Phase 1: 0–6 Months (Pilot — 3 States, 500 Farmers)
```
Founder / CEO
├── Tech (2–3 engineers)
│   ├── Mobile App maintenance
│   ├── Firebase/backend
│   └── Admin panel ops
│
├── Field Operations (8–12 people across 3 states)
│   ├── State Lead — Punjab
│   ├── State Lead — Maharashtra  
│   ├── State Lead — UP or Karnataka
│   └── Field Agents (2–3 per state) — onboard farmers in person
│
└── Partnerships (2 people)
    ├── Buyer acquisition (flour mills, HORECA, supermarkets)
    └── Government relations (NABARD, AgriStack, state agriculture departments)
```
**Monthly burn: ₹15–25 lakh | Target: ₹50 lakh real GMV as proof**

### Phase 2: 6–18 Months (Scale — 6 States, 10,000 Farmers)
```
Add:
├── Head of Supply Chain (collection centers in 3 locations)
├── Head of Marketing (digital acquisition for Farm Box D2C)
├── Customer Support team (4–6 agents, Hindi + regional languages)
├── Finance & Compliance (GST, FSSAI, APEDA licensing)
└── Data Analyst (build the data moat, produce reports for banks/government)
```
**Monthly burn: ₹60–90 lakh | Revenue target: ₹1.5–2 crore/month | Series A readiness**

### Phase 3: 18–36 Months (National + Fintech Layer)
```
Add:
├── NBFC Partnership Manager (agri-loans, crop insurance)
├── Enterprise Sales (large food companies, export houses)
├── ML/AI team (real AI disease detection, price prediction)
└── International (export corridor — UAE, UK, Southeast Asia)
```

---

## 9. External APIs Required

These are all the external services Cropizy needs **in addition to Firebase.**

---

### 🔴 REQUIRED BEFORE LAUNCH (App cannot function without these)

#### A. SMS / OTP Authentication — MSG91 or 2Factor
Firebase Phone Auth handles OTP on Android/iOS, but for web/fallback you need a backup SMS provider.
- **Recommended:** MSG91 (Indian provider, cheaper, faster delivery in India)
- **Website:** https://msg91.com
- **Signup:** msg91.com → Create account → Get API Key
- **Cost:** ₹0.12–0.18 per SMS | ₹1,000 minimum recharge
- **Use in app:** Firebase Phone Auth is primary. MSG91 is fallback if Firebase OTP fails.
- **Firebase Phone Auth is free** up to 10,000 verifications/month (sufficient for MVP)

#### B. Payment Gateway — Razorpay (MANDATORY)
Required for: escrow (advance payment on orders), Farm Box subscriptions, transport booking payment, vendor subscription billing.
- **Website:** https://razorpay.com
- **Signup:** razorpay.com → Sign Up → KYC (need GST + bank account) → 5–7 days approval
- **Test mode:** Available immediately after signup with test keys
- **Cost:** 2% per transaction (no monthly fee). Subscription billing is included.
- **Keys needed:**
  - `RAZORPAY_KEY_ID` (frontend — goes in app)
  - `RAZORPAY_KEY_SECRET` (backend only — goes in Firebase Cloud Functions as environment variable, NEVER in the app)
- **React Native package:** `npx expo install react-native-razorpay` OR use Razorpay Web SDK via WebView

```javascript
// Example: How to create a Razorpay order from Cloud Functions
const Razorpay = require('razorpay');
const rzp = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});
const order = await rzp.orders.create({
  amount: 51000 * 100, // in paise (₹51,000 = 5100000 paise)
  currency: 'INR',
  receipt: orderId,
});
```

#### C. Push Notifications — Firebase Cloud Messaging (FCM)
Already included in Firebase. But you need to configure it properly.
- **Android:** Download `google-services.json` from Firebase Console → Place in `android/app/`
- **iOS:** Download `GoogleService-Info.plist` → Place in `ios/`
- **Expo managed:** Use `expo-notifications` package
- **Install:** `npx expo install expo-notifications`
- **Cost:** FREE (FCM has no cost)

---

### 🟡 REQUIRED WITHIN 30 DAYS (Core features break without these)

#### D. Live Mandi Prices API — Agmarknet / data.gov.in
Real government mandi price data for MandiPriceScreen.
- **Primary source:** https://agmarknet.gov.in (Government of India — FREE)
- **API endpoint:** `https://agmarknet.gov.in/SearchCommodityWise.aspx` (scrape or use CSV download)
- **Better option:** data.gov.in API — https://data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi
- **API Key:** Register at https://data.gov.in/user/register → Free API key → 1,000 calls/day free
- **Commercial option:** Agriwatch API (https://agriwatch.com/api) — ₹5,000–15,000/month for real-time data
- **Current state in app:** `mandiService.js` has `subscribeMandiPrices()` — wire it to this API

```javascript
// data.gov.in API call example
const response = await fetch(
  `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=YOUR_KEY&format=json&filters[commodity]=${crop}&limit=50`
);
```

#### E. Maps & Location — Google Maps Platform
Required for: Transport route calculation, storage facility locations, AI disease scanner location tagging, farmer location in listings.
- **Website:** https://console.cloud.google.com
- **APIs needed:**
  - Maps SDK for Android & iOS (display maps)
  - Geocoding API (address → coordinates)
  - Distance Matrix API (calculate transport distance and cost)
  - Places API (location autocomplete in forms)
- **Cost:** $200 free credit/month (sufficient for MVP). Then pay-as-you-go ~$5 per 1,000 calls
- **Key:** One `GOOGLE_MAPS_API_KEY` used across all four APIs
- **Expo package:** `expo-location` (already in package.json) for GPS. For maps display: `react-native-maps`
- **Install:** `npx expo install react-native-maps`

#### F. Image Optimization & CDN — Cloudinary (Optional but Recommended)
Firebase Storage serves images but Cloudinary auto-compresses, resizes, and CDN-delivers images 3–5x faster.
- **Website:** https://cloudinary.com
- **Free tier:** 25GB storage, 25GB bandwidth/month — sufficient for MVP
- **Cost beyond free:** $89/month for 225GB
- **Use for:** All listing photos, profile photos, AI Disease Scanner uploads
- **Setup:** Get `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

---

### 🟢 REQUIRED WITHIN 3 MONTHS (Business operations)

#### G. WhatsApp Business API — Interakt or AiSensy
WhatsApp is how Indian farmers communicate. You need WhatsApp notifications for: order confirmations, delivery updates, payment receipts, vet appointment reminders.
- **Recommended:** Interakt (https://interakt.ai) — India-focused, ₹999–2,999/month
- **Alternative:** AiSensy (https://aisensy.com) — ₹999–1,999/month
- **Direct:** Meta Business API (complex, for scale) — https://business.facebook.com/whatsapp
- **What it enables:** Send transactional WhatsApp messages without user needing to initiate
- **Keys needed:** `WHATSAPP_API_KEY`, `WHATSAPP_PHONE_NUMBER_ID`

#### H. Email — Resend or SendGrid
For: vendor invoices (PDF email), order receipts, admin alerts, admin panel password reset.
- **Recommended:** Resend (https://resend.com) — 100 emails/day free, $20/month for 50,000/month
- **Alternative:** SendGrid — 100/day free, then $19.95/month
- **Keys needed:** `RESEND_API_KEY` or `SENDGRID_API_KEY`
- **Use in:** Firebase Cloud Functions only (never expose key in mobile app)

#### I. KYC / Aadhaar Verification — Digio or Surepass
For verifying farmer and vendor identity. Required for financial transactions above ₹50,000 under RBI KYC norms.
- **Recommended:** Digio (https://digio.in) — Aadhaar XML, PAN, GST verification
- **Alternative:** Surepass (https://surepass.io) — cheaper, simpler API
- **Cost:** ₹5–15 per verification
- **APIs available:** Aadhaar OTP verify, PAN verify, GST verify, Bank account verify
- **Keys needed:** `KYC_API_KEY`, `KYC_API_SECRET`
- **Legal note:** You need RBI permission to do Aadhaar-based KYC at scale. Start with DigiLocker consent-based verification which doesn't require RBI license.

#### J. AI Disease Detection — Google Cloud Vision or Custom Model
Currently the app has a simulated AI (demo placeholder). For production:
- **Option 1 (Fast):** Google Cloud Vision API — `https://vision.googleapis.com` — ₹1.10 per 1,000 images. Good for basic plant disease detection using label detection.
- **Option 2 (Accurate):** Train a custom TensorFlow model on PlantVillage dataset (54,000+ labeled disease images, free). Host on Google Vertex AI or Firebase ML.
- **Option 3 (API):** PlantId API (https://plant.id) — Plant disease detection API, $9.99/month for 1,000 calls.
- **Recommended for MVP:** Google Vision API + prompt engineering to interpret results.

```javascript
// Replace the simulated AI in AIDiseaseScanner.js with:
const response = await fetch(
  `https://vision.googleapis.com/v1/images:annotate?key=${GOOGLE_VISION_API_KEY}`,
  {
    method: 'POST',
    body: JSON.stringify({
      requests: [{
        image: { content: base64ImageData },
        features: [{ type: 'LABEL_DETECTION', maxResults: 10 }]
      }]
    })
  }
);
```

#### K. Analytics — Mixpanel or Amplitude
Track which features farmers use, drop-off points, conversion funnels. Essential for product decisions and investor reporting.
- **Recommended:** Mixpanel (https://mixpanel.com) — Free up to 20M events/month
- **Alternative:** Amplitude — Free up to 10M events/month
- **Install:** `npx expo install @segment/analytics-react-native` (works with both)
- **Key events to track:** listing_created, order_placed, ai_scan_done, subscription_started, mandi_price_viewed

#### L. Crash Reporting — Sentry
Know when the app crashes, for which users, on which devices. Critical for production.
- **Website:** https://sentry.io
- **Free tier:** 5,000 errors/month
- **Install:** `npx expo install @sentry/react-native`
- **DSN key:** `SENTRY_DSN` — goes in app.json under `expo.plugins`

---

### 🔵 FUTURE / PHASE 2 APIs

| API | Purpose | Provider | Cost |
|---|---|---|---|
| Crop Insurance | Auto-suggest insurance based on crop + weather | Digit Insurance API / Bajaj Allianz | Revenue share |
| Weather | Farming advisories based on local weather | OpenWeatherMap API | Free up to 1,000 calls/day |
| Logistics Partner | Last-mile delivery for Farm Box | Dunzo/Shiprocket API | Per-shipment |
| Aadhaar eSign | Digital contract signing for contract farming | eMudhra or Digio | ₹15–50/sign |
| GSTIN Verification | Verify buyer's GST number before bulk orders | ClearTax or Surepass API | ₹2–5/call |
| Video Call | Farmer-vet telemedicine | Agora or Zoom SDK | $0.99/1,000 min |
| OCR | Scan physical land records / mandi receipts | Google Vision OCR | ₹1.10/1,000 images |

---

### API Keys Summary Table

| API | Where to Get Key | Where to Use | Priority |
|---|---|---|---|
| Firebase (all services) | Firebase Console → Project Settings | `src/firebase/config.js` + `admin/src/firebase/adminConfig.js` | 🔴 NOW |
| Razorpay Key ID | razorpay.com → Settings → API Keys | App frontend (safe) | 🔴 NOW |
| Razorpay Key Secret | razorpay.com → Settings → API Keys | Cloud Functions ONLY (never in app) | 🔴 NOW |
| Google Maps API Key | console.cloud.google.com | `app.json` → expo.android.config.googleMaps | 🟡 30 days |
| data.gov.in API Key | data.gov.in/user/register | `mandiService.js` | 🟡 30 days |
| Google Vision API Key | console.cloud.google.com | Cloud Functions (AI scanner) | 🟡 30 days |
| FCM (already in Firebase) | Firebase Console → Cloud Messaging | `app.json` + `google-services.json` | 🔴 NOW |
| Sentry DSN | sentry.io | `app.json` + `App.js` | 🟡 30 days |
| WhatsApp API Key | Interakt / AiSensy | Cloud Functions | 🟢 3 months |
| Resend / SendGrid API Key | resend.com / sendgrid.com | Cloud Functions | 🟢 3 months |
| KYC API Key | digio.in / surepass.io | Cloud Functions | 🟢 3 months |
| Mixpanel Token | mixpanel.com | App frontend | 🟢 3 months |

---

## 10. Firebase Setup — Complete

### Step 1: Create Firebase Project
1. Go to https://console.firebase.google.com
2. Click "Add project" → Name it `cropizy-prod`
3. Enable Google Analytics → Create project
4. Wait 30–60 seconds for provisioning

### Step 2: Enable All Required Firebase Services
In Firebase Console, enable:
- **Authentication** → Sign-in method → Phone (enable) → Add test numbers for development
- **Firestore Database** → Create database → Start in production mode → Choose region: `asia-south1` (Mumbai — closest to Indian users)
- **Storage** → Get started → Production mode → Region: `asia-south1`
- **Cloud Functions** → Get started (requires Blaze plan — pay-as-you-go, add billing card)
- **Hosting** (for admin panel deployment)

### Step 3: Get Your Config Keys
Firebase Console → Project Settings (gear icon) → Your apps → Add app:
- Add **Android app** → Package name: `com.yourcompany.cropizy` → Download `google-services.json`
- Add **iOS app** → Bundle ID: `com.yourcompany.cropizy` → Download `GoogleService-Info.plist`
- Add **Web app** (for admin panel) → Get firebaseConfig object

### Step 4: Place Config Files
```
Cropizy_Transfer/
├── google-services.json          ← Android (in ROOT of Cropizy_Transfer)
├── GoogleService-Info.plist      ← iOS (in ROOT of Cropizy_Transfer)
├── src/firebase/config.js        ← Replace YOUR_* placeholders with real keys
└── admin/src/firebase/adminConfig.js ← Same keys as config.js
```

### Step 5: Deploy Firestore Rules & Indexes
```bash
# Install Firebase CLI (if not installed)
npm install -g firebase-tools

# Login
firebase login

# Initialize in Cropizy_Transfer folder
cd Cropizy_Transfer
firebase use --add  # Select your cropizy-prod project

# Deploy security rules and indexes
firebase deploy --only firestore:rules,firestore:indexes,storage
```

### Step 6: Create Admin User in Firebase
1. Firebase Console → Authentication → Users → Add user
2. Email: `admin@cropizy.com` | Password: strong password
3. Copy the UID shown
4. In Firestore → `adminUsers` collection → Add document with ID = that UID
5. Fields: `{ email: "admin@cropizy.com", role: "superadmin", createdAt: timestamp }`
6. This UID is what the admin panel Login page checks against

### Upgrade to Blaze Plan (Required for Cloud Functions)
Firebase Console → Upgrade → Blaze (pay-as-you-go):
- Add credit card (no charge until you exceed free tier)
- Free tier: 125,000 Cloud Function invocations/month — sufficient for MVP
- Typical cost at 10,000 daily active users: $5–15/month total

---

## 11. Admin Panel — Full Guide

### What the Admin Panel Is
A separate React web application (Vite + Tailwind + Firebase) that lives in `Cropizy_Transfer/admin/`. It is NOT part of the mobile app — it runs in a browser and connects to the same Firebase project.

**URL after deployment:** `https://admin.cropizy.com` (or Firebase Hosting URL)

### 9 Pages in the Admin Panel

| Page | URL | What You Do There |
|---|---|---|
| Login | `/login` | Sign in with admin Firebase account |
| Dashboard | `/` | See all platform KPIs in real-time (users, orders, GMV, listings) |
| Users | `/users` | View all farmers/buyers/vendors. Verify KYC. Suspend accounts |
| Listings | `/listings` | Review all active listings. Approve/reject flagged ones |
| Orders | `/orders` | Monitor all orders. Intervene in stuck orders. Force status updates |
| Disputes | `/disputes` | See open disputes. Rule in favor of buyer or seller. Close case |
| Transporters | `/transporters` | Verify transporter registrations. Approve vehicle documents |
| Mandi Prices | `/mandi` | View live prices by crop/market. Manually update if API fails |
| Payouts | `/payouts` | View pending farmer payouts. Trigger payout (when Razorpay is wired) |
| Export Docs | `/export-docs` | Review export document applications. Approve/reject |

### Local Development — Admin Panel

```bash
# Navigate to admin folder
cd Cropizy_Transfer/admin

# Install dependencies (first time only)
npm install

# Start development server
npm run dev

# Opens at: http://localhost:5173
```

You will see a login screen. Use the admin email/password you created in Firebase Console.

### Admin Panel — Firebase Config

Open `admin/src/firebase/adminConfig.js` and replace all `YOUR_*` placeholders with real values from Firebase Console → Project Settings → Your Apps (web app config).

```javascript
const firebaseConfig = {
  apiKey:            "AIzaSy...",          // Your actual key
  authDomain:        "cropizy-prod.firebaseapp.com",
  projectId:         "cropizy-prod",
  storageBucket:     "cropizy-prod.appspot.com",
  messagingSenderId: "123456789",
  appId:             "1:123456789:web:abc123",
};
```

### Admin Panel — Production Deployment

#### Option A: Firebase Hosting (Recommended — Free)
```bash
# In admin/ folder
npm run build
# Creates: admin/dist/ folder

# From Cropizy_Transfer/ root
firebase deploy --only hosting
# Admin panel live at: https://cropizy-prod.web.app
```

To use custom domain `admin.cropizy.com`:
1. Firebase Console → Hosting → Add custom domain
2. Add `admin.cropizy.com`
3. Firebase gives you DNS records
4. Add those records in your domain registrar (GoDaddy / Namecheap / CloudFlare)
5. Wait 24–48 hours for DNS propagation
6. SSL certificate automatically provisioned

#### Option B: Vercel (Easier, free, better performance)
```bash
# Install Vercel CLI
npm install -g vercel

# In admin/ folder
vercel

# Follow prompts → Deploy
# URL: https://cropizy-admin.vercel.app
```

To add custom domain on Vercel:
1. Vercel Dashboard → Project → Settings → Domains
2. Add `admin.cropizy.com`
3. Add the CNAME record Vercel shows you to your DNS

#### Option C: Netlify
```bash
# In admin/ folder
npm run build
# Drag and drop admin/dist/ folder to netlify.com/drop
# Or connect GitHub repo for auto-deploy on push
```

### Admin Panel Security Rules

The admin panel authenticates via Firebase Auth. Only users in the `adminUsers` Firestore collection can see data. The Firestore security rules (`firestore.rules`) already enforce this — nobody else can read admin data.

**IMPORTANT:** Never share the admin URL publicly. The login page does not exist in the mobile app. It is only accessible via the admin web URL.

### Admin Panel — Daily Operations Workflow

**Every morning (5 minutes):**
1. Open Dashboard — check overnight orders, any anomalies in GMV
2. Check Disputes page — new disputes need a response within 24 hours
3. Check Listings page → filter by "pending review" — approve/reject flagged listings

**Weekly (30 minutes):**
1. Users page → filter "KYC pending" → verify and approve new vendors
2. Transporters page → review new registrations
3. Export Docs → approve pending applications
4. Payouts page → process weekly farmer payouts
5. Download GMV report for investor/management reporting

**Monthly:**
1. Mandi Prices → verify data accuracy for all major crops
2. Users → check for inactive accounts, clean up test accounts
3. Orders → reconcile completed orders with payout records

---

## 12. Mobile App Deployment

### Development — Run Locally

```bash
# 1. Install dependencies
cd Cropizy_Transfer
npm install

# 2. Install missing packages
npx expo install expo-notifications @react-native-community/netinfo

# 3. Fill in Firebase config
# Edit: src/firebase/config.js → Replace all YOUR_* placeholders

# 4. Start Expo
npx expo start

# 5. Scan QR code with Expo Go app on your phone
#    OR press 'a' for Android emulator, 'i' for iOS simulator
```

### Android Production Build (APK / AAB)

```bash
# Option A: EAS Build (Expo Application Services — Recommended)
npm install -g eas-cli
eas login
eas build:configure

# Build APK (for direct install / testing)
eas build --platform android --profile preview

# Build AAB (for Google Play Store upload)
eas build --platform android --profile production

# Download the .aab file → Upload to Google Play Console
```

**`eas.json` file needed in project root:**
```json
{
  "build": {
    "preview": {
      "android": { "buildType": "apk" }
    },
    "production": {
      "android": { "buildType": "app-bundle" }
    }
  }
}
```

### iOS Production Build

```bash
# Requires: Mac + Xcode + Apple Developer Account ($99/year)
eas build --platform ios --profile production
# Submit to App Store:
eas submit --platform ios
```

### Google Play Store Setup
1. Go to https://play.google.com/console → Create developer account (one-time $25 fee)
2. Create new app → "Cropizy — Farm to Market"
3. Fill all store listing details (description, screenshots, icon)
4. Upload your `.aab` file to Internal Testing track
5. Test with 5–10 testers → Promote to Production when ready

### App Store Setup (iOS)
1. https://developer.apple.com → Enroll ($99/year)
2. App Store Connect → New App → "Cropizy"
3. Upload build via EAS or Xcode
4. Fill metadata → Submit for review (3–7 days review time)

### Required `app.json` additions before build
```json
{
  "expo": {
    "name": "Cropizy",
    "slug": "cropizy",
    "version": "1.0.0",
    "icon": "./assets/icon.png",
    "splash": { "image": "./assets/splash.png", "backgroundColor": "#064E3B" },
    "android": {
      "package": "com.yourcompany.cropizy",
      "googleServicesFile": "./google-services.json",
      "permissions": ["CAMERA", "READ_EXTERNAL_STORAGE", "WRITE_EXTERNAL_STORAGE", "ACCESS_FINE_LOCATION"]
    },
    "ios": {
      "bundleIdentifier": "com.yourcompany.cropizy",
      "googleServicesFile": "./GoogleService-Info.plist",
      "infoPlist": {
        "NSCameraUsageDescription": "Cropizy uses camera to scan crops and animals for diseases.",
        "NSPhotoLibraryUsageDescription": "Cropizy accesses photos to upload listing images.",
        "NSLocationWhenInUseUsageDescription": "Cropizy uses location to show nearby markets and transporters."
      }
    },
    "plugins": ["expo-notifications", "expo-image-picker", "expo-location"]
  }
}
```

---

## 13. Environment Variables & Secrets

**Golden rule: Firebase config keys in `src/firebase/config.js` are safe to commit (they are protected by Firestore Security Rules). Secret keys like Razorpay secret, email API keys, KYC keys MUST NEVER go in the mobile app or be committed to git.**

### Mobile App — Safe to Commit
- Firebase `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`
- Google Maps API Key (Android — goes in `app.json` or `AndroidManifest.xml`)
- Razorpay Key ID only (not secret)
- Mixpanel token
- Sentry DSN

### Cloud Functions — Environment Variables (NEVER in git)
```bash
# Set secrets for Cloud Functions
firebase functions:secrets:set RAZORPAY_KEY_SECRET
firebase functions:secrets:set RAZORPAY_KEY_ID
firebase functions:secrets:set SENDGRID_API_KEY
firebase functions:secrets:set WHATSAPP_API_KEY
firebase functions:secrets:set KYC_API_KEY
firebase functions:secrets:set GOOGLE_VISION_API_KEY
```

### .gitignore — Confirm These Are Excluded
```
# Firebase credentials (auto-downloaded)
google-services.json
GoogleService-Info.plist

# Environment files
.env
.env.local
.env.production
*.env

# Build artifacts
node_modules/
.expo/
dist/
build/
android/
ios/
```

---

## 14. Firebase Cloud Functions Deployment

### Install Firebase CLI and Dependencies
```bash
# Install Firebase CLI globally
npm install -g firebase-tools@latest

# Login
firebase login

# In Cropizy_Transfer/functions/
cd functions
npm install
```

### functions/package.json dependencies
```json
{
  "dependencies": {
    "firebase-admin": "^12.0.0",
    "firebase-functions": "^4.8.0",
    "razorpay": "^2.9.0",
    "axios": "^1.6.0",
    "nodemailer": "^6.9.0"
  }
}
```

### Deploy Cloud Functions
```bash
# From Cropizy_Transfer/ root
firebase deploy --only functions

# Deploy specific function only
firebase deploy --only functions:onNewListing

# View function logs
firebase functions:log
```

### 8 Cloud Functions Currently Built

| Function | Trigger | What It Does |
|---|---|---|
| `onNewListing` | New listing created | Matches with buyer requests, sends notifications |
| `onNewRequest` | New buyer request | Matches with active listings, sends notifications |
| `onOrderStatusChanged` | Order status updated | Sends WhatsApp/push to both parties |
| `onNewDispute` | Dispute opened | Alerts admin, notifies both parties |
| `scheduledMandiPriceUpdate` | Every day 6 AM | Fetches latest mandi prices from government API |
| `onTransportBooking` | Transport booking created | Notifies nearest available transporters |
| `processEscrowRelease` | Order marked delivered | Releases payment to farmer minus commission |
| `weeklyFarmerReport` | Every Sunday | Sends earnings summary to active farmers |

---

## 15. Git Pre-Push Final Checklist

Run through every item before `git push`. Each item that fails will cause problems in production.

---

### ✅ SECTION A — Security (MUST PASS — Do Not Push If Any Fail)

- [ ] **`src/firebase/config.js`** — Does it still have `"YOUR_API_KEY"` placeholders? Good — push it with placeholders. NEVER commit real keys here unless your repo is private AND you understand Firestore rules protect them.
- [ ] **`admin/src/firebase/adminConfig.js`** — Same check. Placeholders only in public repo.
- [ ] **No `.env` file is being committed.** Run `git status` and confirm no `.env*` files show as staged.
- [ ] **`google-services.json` is in `.gitignore`** and NOT showing in `git status` staged files.
- [ ] **`GoogleService-Info.plist` is in `.gitignore`** and NOT showing in staged files.
- [ ] **No Razorpay secret key, SMS API key, email key, or KYC key** anywhere in any `.js` file in `src/` or `admin/src/`.
- [ ] Search your codebase: `grep -r "rzp_live_" src/` — should return nothing.
- [ ] Search: `grep -r "sk_live" src/` — should return nothing.

---

### ✅ SECTION B — Code Quality

- [ ] All `console.log()` debugging statements removed from production screens (or at least from auth/payment flows)
- [ ] No hardcoded phone numbers or test user IDs in any screen file
- [ ] All `Alert.alert('TODO')` or `Alert.alert('Coming Soon')` placeholder alerts replaced with real functionality OR acceptable as temporary
- [ ] `src/firebase/config.js` — all `YOUR_*` placeholders noted and documented (buyer of codebase knows what to fill in)
- [ ] `admin/src/firebase/adminConfig.js` — same as above
- [ ] No `import` of a package that doesn't exist in `package.json` — run `npm install` and check for errors

---

### ✅ SECTION C — All 41 Screens Accounted For

- [ ] `auth/SplashScreen.js` ✅
- [ ] `auth/LanguageScreen.js` ✅
- [ ] `auth/OTPLoginScreen.js` ✅ (Firebase Phone Auth)
- [ ] `auth/SignupScreen.js` ✅
- [ ] `home/HomeScreen.js` ✅ (Firebase)
- [ ] `home/BrowseScreen.js` ✅ (Firebase)
- [ ] `crops/CropDetailScreen.js` ✅ (Firebase)
- [ ] `crops/CreateListingScreen.js` ✅ (Firebase)
- [ ] `crops/CreateRequestScreen.js` ✅ (Firebase)
- [ ] `crops/MandiPriceScreen.js` ✅ (Firebase)
- [ ] `crops/ContractFarmingScreen.js` ✅ (Firebase)
- [ ] `crops/CropStorageScreen.js` ✅ (Firebase)
- [ ] `crops/GroupSellingScreen.js` ✅ (Firebase)
- [ ] `crops/MyListingsScreen.js` ✅ (Firebase)
- [ ] `livestock/LivestockDetailScreen.js` ✅ (Firebase)
- [ ] `livestock/AnimalHealthCardScreen.js` ✅ (Firebase)
- [ ] `livestock/BreedingServicesScreen.js` ✅ (Firebase)
- [ ] `livestock/FeedMarketplaceScreen.js` ✅ (Firebase)
- [ ] `livestock/DairySupportScreen.js` ✅ (Firebase)
- [ ] `livestock/VetSupportScreen.js` ✅ (Static display)
- [ ] `organic/OrganicHomeScreen.js` ✅ (Static nav hub)
- [ ] `organic/FarmBoxScreen.js` ✅ (Firebase)
- [ ] `vendor/VendorRegistrationScreen.js` ✅ (Firebase)
- [ ] `vendor/VendorDashboardScreen.js` ✅ (Firebase)
- [ ] `vendor/BulkOrderScreen.js` ✅ (Firebase)
- [ ] `vendor/RecurringSupplyScreen.js` ✅ (Firebase)
- [ ] `transport/TransportBookingScreen.js` ✅ (Firebase)
- [ ] `transport/TransporterRegistrationScreen.js` ✅ (Firebase)
- [ ] `transport/MyBookingsScreen.js` ✅ (Firebase)
- [ ] `matches/MatchesScreen.js` ✅ (Firebase)
- [ ] `notifications/NotificationsScreen.js` ✅ (Firebase)
- [ ] `orders/OrdersScreen.js` ✅ (Firebase)
- [ ] `orders/OrderDetailScreen.js` ✅ (Firebase)
- [ ] `profile/ProfileScreen.js` ✅ (Firebase)
- [ ] `profile/EditProfileScreen.js` ✅ (Firebase)
- [ ] `profile/MyRequestsScreen.js` ✅ (Firebase)
- [ ] `profile/EarningsScreen.js` ✅ (Firebase)
- [ ] `misc/AIDiseaseScanner.js` ✅ (Firebase)
- [ ] `misc/ExportDocScreen.js` ✅ (Firebase)
- [ ] `misc/DisputeScreen.js` ✅ (Firebase)
- [ ] `misc/RateReviewScreen.js` ✅ (Firebase)

---

### ✅ SECTION D — Admin Panel

- [ ] All 9 admin pages exist: Dashboard, Users, Listings, Orders, Disputes, Transporters, MandiPrices, Payouts, ExportDocs
- [ ] `admin/src/firebase/adminConfig.js` has placeholder values (not real keys)
- [ ] `admin/package.json` dependencies are complete
- [ ] `admin/vite.config.js` exists
- [ ] `admin/tailwind.config.js` exists
- [ ] `admin/README.md` exists with setup instructions

---

### ✅ SECTION E — Firebase Files

- [ ] `firestore.rules` exists in project root
- [ ] `firestore.indexes.json` exists in project root
- [ ] `storage.rules` exists in project root
- [ ] `firebase.json` exists in project root
- [ ] `functions/index.js` exists with all 8 Cloud Functions
- [ ] `functions/package.json` has firebase-admin and firebase-functions

---

### ✅ SECTION F — Documentation

- [ ] `CROPIZY_MASTER_PLAN.md` — project tracker is up to date
- [ ] `CROPIZY_COMPLETE_GUIDE.md` — THIS FILE — exists and committed
- [ ] `admin/README.md` — admin setup instructions exist
- [ ] `src/firebase/config.js` — has comments explaining what each placeholder needs

---

### ✅ SECTION G — package.json Completeness

Confirm `package.json` has all these dependencies:
```json
{
  "expo": "~54.0.33",
  "expo-linear-gradient": "~14.0.2",
  "expo-location": "~18.0.10",
  "expo-image-picker": "~16.0.6",
  "expo-notifications": "~0.28.0",
  "react": "19.0.0",
  "react-native": "0.76.9",
  "@react-navigation/native": "^6.1.18",
  "@react-navigation/bottom-tabs": "^6.6.1",
  "@react-navigation/stack": "^6.4.1",
  "react-native-screens": "~4.4.0",
  "react-native-safe-area-context": "4.12.0",
  "firebase": "^10.12.2",
  "@react-native-async-storage/async-storage": "^2.1.2"
}
```

- [ ] `expo-notifications` is in dependencies (install with `npx expo install expo-notifications` if missing)
- [ ] `@react-native-community/netinfo` installed if used in app (install: `npx expo install @react-native-community/netinfo`)

---

### ✅ SECTION H — Git Hygiene

```bash
# Run these commands before pushing:

# 1. Check what will be committed
git status

# 2. Check for any accidental large files
git diff --cached --stat

# 3. Make sure node_modules is not being committed
git ls-files | grep node_modules
# Should return nothing

# 4. Final check for secrets
grep -r "rzp_live_" . --exclude-dir=node_modules
grep -r "AIzaSy" . --exclude-dir=node_modules --exclude="config.js" --exclude="adminConfig.js"
# Both should return nothing (or only placeholder files)

# 5. Stage all legitimate changes
git add .

# 6. Commit with clear message
git commit -m "feat: wire all 41 screens to Firebase, add admin panel, complete business guide"

# 7. Push
git push origin main
```

---

### ✅ SECTION I — Post-Push Verification

After pushing, verify:
- [ ] GitHub repo shows latest commit
- [ ] No `.env` files, no `google-services.json`, no `GoogleService-Info.plist` visible on GitHub
- [ ] `admin/` folder visible with all source files
- [ ] `functions/index.js` visible
- [ ] All `firestore.rules`, `firestore.indexes.json`, `firebase.json` visible

---

## QUICK REFERENCE — Setup Commands

```bash
# ── Mobile App ──────────────────────────
cd Cropizy_Transfer
npm install
npx expo install expo-notifications @react-native-community/netinfo
npx expo start

# ── Admin Panel ─────────────────────────
cd Cropizy_Transfer/admin
npm install
npm run dev       # Local dev at localhost:5173
npm run build     # Production build to dist/

# ── Firebase ────────────────────────────
npm install -g firebase-tools
firebase login
cd Cropizy_Transfer
firebase deploy --only firestore:rules,firestore:indexes,storage
firebase deploy --only functions
firebase deploy --only hosting   # Admin panel to Firebase Hosting

# ── Cloud Functions secrets ─────────────
firebase functions:secrets:set RAZORPAY_KEY_SECRET
firebase functions:secrets:set SENDGRID_API_KEY

# ── EAS Build (Android APK) ─────────────
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

---

---

## 16. Missing Files — What They Are & Exactly What To Do

This section explains every file that **does not exist yet** in the project folder, why it is needed, and the exact steps to create or obtain it. Do these **before** running `firebase deploy` or `eas build`.

---

### 16.1 Files That Already Exist ✅ (Do NOT recreate)

| File | Status | What it does |
|------|--------|--------------|
| `firestore.rules` | ✅ Exists & updated | Security rules for all 28 Firestore collections |
| `storage.rules` | ✅ Exists | Security rules for Firebase Storage (photos, PDFs) |
| `firebase.json` | ✅ Exists | Tells Firebase CLI where rules, functions, hosting live |
| `firestore.indexes.json` | ✅ Exists & updated | Composite indexes for all queries (required for `orderBy` + `where` together) |
| `.firebaserc` | ✅ Just created | Links this folder to your Firebase project ID |
| `src/firebase/config.js` | ✅ Exists (needs your keys) | Initialises Firebase in the mobile app |

---

### 16.2 `src/firebase/config.js` — Fill in your real keys

**What it is:** The file that connects the mobile app to your Firebase project. Currently has placeholder values like `YOUR_API_KEY`.

**How to get the real values:**

1. Open [https://console.firebase.google.com](https://console.firebase.google.com)
2. Click your project → **Project Settings** (gear icon top-left)
3. Scroll down to **Your apps** → click the **`</>`** (web) app  
   *(If no web app exists: click "Add app" → Web → name it "Cropizy Mobile" → Register)*
4. Copy the `firebaseConfig` object shown on screen
5. Open `Cropizy_Transfer/src/firebase/config.js` and replace every `YOUR_*` value:

```js
const firebaseConfig = {
  apiKey:            "AIzaSy...",          // from Firebase Console
  authDomain:        "cropizy-xxx.firebaseapp.com",
  projectId:         "cropizy-xxx",
  storageBucket:     "cropizy-xxx.appspot.com",
  messagingSenderId: "123456789",
  appId:             "1:123456789:web:abc123",
};
```

---

### 16.3 `.firebaserc` — Fill in your project ID

**What it is:** Tells the `firebase` CLI tool which Firebase project to deploy to.

**How to fill it in:**

1. Open `Cropizy_Transfer/.firebaserc`
2. Replace `YOUR_FIREBASE_PROJECT_ID` with your real project ID  
   *(Find it in Firebase Console → Project Settings → Project ID — looks like `cropizy-a1b2c`)*

```json
{
  "projects": {
    "default": "cropizy-a1b2c"
  }
}
```

---

### 16.4 `google-services.json` — Android config file

**What it is:** Firebase configuration specifically for Android builds. Without this, the Android app cannot connect to Firebase and EAS Build will fail.

**How to get it:**

1. Open [https://console.firebase.google.com](https://console.firebase.google.com) → your project
2. Click **Project Settings** → **Your apps** tab
3. If there is no Android app listed: click **Add app** → **Android**
   - Android package name: use whatever is in your `app.json` under `android.package`  
     *(e.g. `com.cropizy.app`)*
   - App nickname: `Cropizy Android`
   - SHA-1: leave blank for now (add later for production)
   - Click **Register app**
4. Click **Download google-services.json**
5. Place the downloaded file at:  
   ```
   Cropizy_Transfer/google-services.json     ← root of the project
   ```

**Where it gets used:** Expo automatically picks it up from the project root when you run `eas build`.

---

### 16.5 `GoogleService-Info.plist` — iOS config file

**What it is:** Same as above but for iOS. Without it, the iOS build cannot connect to Firebase.

**How to get it:**

1. Open Firebase Console → Project Settings → Your apps
2. If no iOS app: click **Add app** → **Apple (iOS)**
   - iOS bundle ID: use the value from `app.json` under `ios.bundleIdentifier`  
     *(e.g. `com.cropizy.app`)*
   - App nickname: `Cropizy iOS`
   - App Store ID: leave blank for now
   - Click **Register app**
3. Click **Download GoogleService-Info.plist**
4. Place it at:
   ```
   Cropizy_Transfer/GoogleService-Info.plist   ← root of the project
   ```

---

### 16.6 `app.json` — Verify package names match

Open `Cropizy_Transfer/app.json` and make sure these two fields exist and match exactly what you registered in Firebase:

```json
{
  "expo": {
    "name": "Cropizy",
    "slug": "cropizy",
    "android": {
      "package": "com.cropizy.app",
      "googleServicesFile": "./google-services.json"
    },
    "ios": {
      "bundleIdentifier": "com.cropizy.app",
      "googleServicesFile": "./GoogleService-Info.plist"
    }
  }
}
```

If `googleServicesFile` lines are missing, add them — Expo won't link the files automatically otherwise.

---

### 16.7 `admin/src/firebase/adminConfig.js` — Admin panel Firebase keys

**What it is:** Separate Firebase config for the React admin web panel. Same project, different keys object.

**How to fill it in:** Copy the same values from step 16.2 into this file.

```
Cropizy_Transfer/admin/src/firebase/adminConfig.js
```

Look for `YOUR_*` placeholders and replace them exactly like you did in `config.js`.

---

### 16.8 Cloud Functions environment secrets

These are **not files** — they are environment variables stored securely in Firebase. Run these commands after `firebase login`:

```bash
cd Cropizy_Transfer

# Razorpay secret key (from Razorpay dashboard → API Keys)
firebase functions:secrets:set RAZORPAY_KEY_SECRET

# SendGrid API key (from sendgrid.com → Settings → API Keys)
firebase functions:secrets:set SENDGRID_API_KEY

# MSG91 API key (for OTP SMS — from msg91.com)
firebase functions:secrets:set MSG91_API_KEY

# data.gov.in API key (for Mandi prices)
firebase functions:secrets:set MANDI_API_KEY
```

Each command will prompt you to type the value — it is never stored in any file.

---

### 16.9 Summary — Complete order of operations

Do these steps **in this exact order**:

```
Step 1  — Fill in src/firebase/config.js           (Firebase web keys)
Step 2  — Fill in admin/src/firebase/adminConfig.js (same keys)
Step 3  — Fill in .firebaserc                       (project ID)
Step 4  — Download google-services.json             (Firebase Console → Android app)
Step 5  — Download GoogleService-Info.plist         (Firebase Console → iOS app)
Step 6  — Verify app.json has googleServicesFile entries
Step 7  — npm install -g firebase-tools  →  firebase login
Step 8  — firebase deploy --only firestore:rules,firestore:indexes,storage
Step 9  — firebase deploy --only functions
Step 10 — Set secrets (RAZORPAY_KEY_SECRET, SENDGRID_API_KEY, etc.)
Step 11 — cd admin && npm run build  →  firebase deploy --only hosting
Step 12 — eas build --platform android --profile preview
```

After step 8, Firestore will reject any write that violates the security rules. After step 12, you will have a downloadable APK for testing.

---

---

## 17. Security & Vulnerability Protection

This section documents every security layer in Cropizy, what was fixed, and what you must do before going to production.

---

### 17.1 Security Architecture Overview

Cropizy has 4 layers of security:

```
Layer 1 — Firebase Auth       → who is signed in?
Layer 2 — Firestore Rules     → what can they read/write in the database?
Layer 3 — Storage Rules       → what files can they upload/download?
Layer 4 — Cloud Functions     → are inputs valid? is the caller an admin?
```

A request must pass ALL four layers. Breaking any one of them blocks the attacker.

---

### 17.2 Firestore Rules — What's Protected

**Every collection has rules.** Key security guarantees:

- `users/{uid}` — only the owner can write their own user profile
- `listings/{id}` — only the `sellerId` can edit or delete their listing
- `orders/{id}` — only buyer or seller in the order can read it
- `matches/{id}` — only the matched buyer/seller pair can read it
- `earningsLedger/{id}` — only the earning user can read; write is Cloud Functions only
- `adminUsers/{uid}` — all client access blocked; managed only via Firebase Admin SDK
- `breedingAnimals`, `aiBookings`, `vetAppointments` etc — farmerId must match caller UID
- `vendorInvoices` — created only by Cloud Functions; buyers can only update status to 'Paid'

**What the rules prevent:**
- A user reading another user's orders, animals, or earnings
- Any unauthenticated read or write
- Clients writing to admin-only collections (earningsLedger, adminUsers, mandiPrices)

---

### 17.3 Storage Rules — What's Protected

Key protections in `storage.rules`:

- **Default deny-all** — any path not explicitly whitelisted is rejected
- **UID-scoped paths** — `/listings/{uid}/` means only the user with that UID can upload there
- **File size limits** — images 5–15MB, PDFs 5MB, prevents storage exhaustion attacks
- **MIME type validation** — `contentType.matches('image/.*')` blocks disguised executables
- **Immutable audit paths** — `diseaseScans`, `vendorKyc`, `disputes` cannot be deleted by clients
- **Function-only paths** — `exportDocs` blocks all client writes (admin SDK only)

**Upload paths added** (beyond original): `diseaseScans`, `breedingDocs`, `farmboxDelivery`, `transportProof`, `vendorKyc`, `chatAttachments`

---

### 17.4 Admin Panel — Critical Fix Applied ✅

**The vulnerability:** The original admin panel only checked Firebase Auth (`onAuthStateChanged`). Any regular Cropizy user who discovered the admin URL and signed in with their phone number could access the full admin dashboard.

**The fix (already applied to `admin/src/App.jsx`):** After Firebase Auth confirms the user is signed in, a second check fetches `adminUsers/{uid}` from Firestore. If that document does not exist, the user is immediately signed out and redirected to `/login`.

```javascript
// This now runs on every admin panel login:
const adminDoc = await getDoc(doc(db, 'adminUsers', firebaseUser.uid));
if (!adminDoc.exists() || adminDoc.data()?.role !== 'admin') {
  await signOut(auth);   // kicks them out
  return;
}
```

**What you must do:** Create the `adminUsers` document manually in Firebase Console:
```
Collection: adminUsers
Document ID: <your UID from Firebase Auth>
Fields:
  role: "admin"
  email: "your@email.com"
  createdAt: (timestamp)
```

---

### 17.5 Cloud Functions — Protections Added ✅

**Issues fixed:**

| Function | Problem | Fix Applied |
|----------|---------|-------------|
| `removeExpiredBoosts` | No auth check — anyone could call it | Added `requireAuth()` + rate limit (5/min) + only removes caller's own boosts |
| `fetchMandiPrices` | No input validation — could crash with bad data | Added `requireAuth()` + `sanitizeString()` + rate limit (20/min) |
| `processPendingPayouts` | Auto-marked entries as 'paid' without Razorpay confirmation | Changed to `ready_for_payout` status — admin must manually disburse via `adminDisburse` |
| `adminDisburse` | Didn't exist | New admin-only callable that verifies `adminUsers` before disbursing |

**Helpers added to functions/index.js:**
- `requireAuth(request)` — throws `unauthenticated` if not signed in
- `requireAdmin(request)` — throws `permission-denied` if not in adminUsers
- `checkRateLimit(uid, action, maxCalls, windowMs)` — prevents brute force / abuse
- `sanitizeString(value, maxLen)` — strips HTML tags, limits length
- `requirePositiveNumber(value, name, min, max)` — validates numeric inputs

---

### 17.6 Secret Management — What Goes Where

| Secret | Where it lives | How to set |
|--------|---------------|------------|
| Firebase API keys (web) | `src/firebase/config.js` | Paste from Firebase Console — these are safe to be in the bundle (Firebase Auth locks them) |
| Firebase API keys (admin) | `admin/src/firebase/adminConfig.js` | Same keys |
| Razorpay Key ID | `src/screens/payment/PaymentScreen.js` | Env var via EAS Secrets |
| Razorpay Key Secret | Cloud Functions only | `firebase functions:secrets:set RAZORPAY_KEY_SECRET` |
| SendGrid API key | Cloud Functions only | `firebase functions:secrets:set SENDGRID_API_KEY` |
| MSG91 OTP key | Cloud Functions only | `firebase functions:secrets:set MSG91_API_KEY` |
| Mandi API key | Cloud Functions only | `firebase functions:secrets:set MANDI_API_KEY` |

**Firebase API keys are NOT secret** — they are identifiers, not passwords. Firebase Auth Rules and Firestore Rules are what actually protect your data. Never put Razorpay Key Secret or SendGrid key in the mobile app bundle.

---

### 17.7 .gitignore — What's Excluded

The `.gitignore` already excludes:
- `google-services.json` ✅ (Android Firebase config)
- `GoogleService-Info.plist` ✅ (iOS Firebase config)
- `.env`, `.env.local`, `.env.production` ✅
- `.firebaserc` ✅ (contains project ID — not secret but better excluded)
- `node_modules/`, `admin/dist/`, etc ✅

**Do NOT add `src/firebase/config.js` to `.gitignore`** — it only contains `YOUR_*` placeholder values and is safe to commit. Developers will fill in their own keys locally.

---

### 17.8 Input Validation in Screens

All screens that write to Firestore validate user input before calling `addDoc`:

- `BulkOrderScreen` — `parseFloat(qty) < item.minBulk` guard before order creation
- `RecurringSupplyScreen` — crop, qty, price all required and `parseFloat`-validated
- `FarmBoxScreen` — selected plan must exist before subscribe button activates
- `FeedMarketplaceScreen` — qty is validated as positive number before cart add

**For production, add server-side validation too** in `firestore.rules` using field conditions:
```javascript
// Example — ensure price is always positive on listing creation
allow create: if request.resource.data.pricePerUnit > 0
  && request.resource.data.availableQty > 0;
```

---

### 17.9 Authentication Security

Cropizy uses Firebase Phone Auth (OTP). Security notes:

- OTP codes expire in 60 seconds — cannot be reused
- Firebase automatically rate-limits OTP sends per phone number
- `users/{uid}` can only be written by the owner — profile tampering is blocked
- FCM tokens stored in `users/{uid}.fcmToken` — only the user can update their own token
- On sign-out, FCM token should be cleared: add `await updateDoc(userRef, { fcmToken: null })` before `signOut(auth)` in your logout handler

---

### 17.10 Production Security Checklist

Before going live, verify each item:

- [ ] `adminUsers/{uid}` document created with `role: 'admin'` for each admin
- [ ] Firebase Auth → Settings → Authorised domains lists only your domain (remove `localhost` for production)
- [ ] Firestore rules deployed: `firebase deploy --only firestore:rules`
- [ ] Storage rules deployed: `firebase deploy --only storage`
- [ ] All Cloud Function secrets set via `firebase functions:secrets:set`
- [ ] Firebase project on Blaze plan (required for Cloud Functions + external network calls)
- [ ] Razorpay dashboard → Webhook → set URL to your Cloud Function endpoint
- [ ] Razorpay dashboard → disable Test Mode → switch to Live keys before launch
- [ ] Google Play Console / App Store → enable SSL pinning if handling financial data
- [ ] Review Firebase Usage & Billing alerts → set budget alert at ₹5,000/month
- [ ] Enable Firebase App Check (prevents API abuse from non-app clients)

---

---

## 18. Complete File Structure — Every File Explained

Every single file in `Cropizy_Transfer/` is documented below — what it is, why it exists, and what happens if you delete or break it.

---

### 18.1 Visual File Tree

```
Cropizy_Transfer/
│
├── 📱 MOBILE APP (React Native / Expo)
│   ├── index.js                        ← Entry point — boots the app
│   ├── App.js                          ← Root component — wraps all providers + navigator
│   ├── app.json                        ← Expo configuration (name, package ID, icons, splash)
│   ├── package.json                    ← npm dependencies for mobile app
│   │
│   └── src/
│       ├── firebase/
│       │   ├── config.js               ← Firebase initialisation (auth, db, storage exports)
│       │   ├── schema.js               ← Firestore collection names, data shapes, status enums
│       │   └── services/               ← Reusable Firebase query functions (used by hooks)
│       │       ├── listingService.js
│       │       ├── orderService.js
│       │       ├── requestService.js
│       │       ├── transportService.js
│       │       ├── dairyService.js
│       │       ├── disputeService.js
│       │       ├── earningsService.js
│       │       ├── mandiService.js
│       │       └── reviewService.js
│       │
│       ├── context/
│       │   ├── AuthContext.js          ← Firebase Phone OTP auth + user profile state
│       │   ├── AppContext.js           ← Cart, filters, language, offline status
│       │   └── UserContext.js          ← User profile sync + real-time listener
│       │
│       ├── hooks/                      ← Custom hooks — each wraps a Firebase listener
│       │   ├── useListings.js
│       │   ├── useOrders.js
│       │   ├── useRequests.js
│       │   ├── useTransport.js
│       │   ├── useDairy.js
│       │   ├── useEarnings.js
│       │   └── useMandiPrices.js
│       │
│       ├── navigation/
│       │   └── BottomTabNavigator.js   ← 5-tab bottom nav (Home, Browse, Matches, Orders, Profile)
│       │
│       ├── screens/                    ← 41 screens across 9 folders
│       │   ├── auth/                   ← 4 screens: Splash, Language, OTP Login, Signup
│       │   ├── home/                   ← 2 screens: Home, Browse
│       │   ├── crops/                  ← 8 screens: listings, requests, mandi, storage, contracts, group sell, export
│       │   ├── livestock/              ← 6 screens: detail, vet, dairy, feed, breeding, health card
│       │   ├── matches/                ← 1 screen: AI match results
│       │   ├── orders/                 ← 2 screens: order list, order detail
│       │   ├── transport/              ← 3 screens: booking, transporter reg, my bookings
│       │   ├── organic/                ← 2 screens: organic home, FarmBox subscription
│       │   ├── vendor/                 ← 4 screens: dashboard, bulk order, recurring supply, registration
│       │   ├── profile/                ← 4 screens: profile, edit, earnings, my requests
│       │   ├── notifications/          ← 1 screen: notification centre
│       │   └── misc/                   ← 4 screens: AI disease scanner, dispute, export docs, rate & review
│       │
│       ├── theme/
│       │   └── colors.js               ← Design system: COLORS, FONTS, RADIUS, SHADOW constants
│       │
│       └── utils/
│           └── formatters.js           ← Shared helpers: formatINR, formatDate, formatPhone, getStatusStyle etc.
│
├── 🔧 FIREBASE / BACKEND
│   ├── firebase.json                   ← Firebase CLI config (rules paths, emulator ports, functions source)
│   ├── .firebaserc                     ← Links this folder to your Firebase project ID
│   ├── firestore.rules                 ← Firestore security rules — covers all 28 collections
│   ├── firestore.indexes.json          ← Composite Firestore indexes (required for where+orderBy queries)
│   ├── storage.rules                   ← Firebase Storage security rules — 12 upload paths
│   │
│   └── functions/
│       ├── index.js                    ← All Cloud Functions: matching, notifications, payouts, cleanup
│       └── package.json                ← Cloud Functions dependencies (firebase-admin, firebase-functions)
│
├── 🖥️ ADMIN PANEL (React Web App)
│   └── admin/
│       ├── index.html                  ← Vite HTML entry point
│       ├── package.json                ← Admin panel dependencies (react, react-router-dom, tailwindcss)
│       ├── vite.config.js              ← Vite bundler config (port 5173, build output)
│       ├── tailwind.config.js          ← Tailwind CSS config (custom green/orange brand colors)
│       ├── postcss.config.js           ← PostCSS plugin chain (required for Tailwind to work)
│       │
│       └── src/
│           ├── main.jsx                ← React DOM mount point
│           ├── App.jsx                 ← Router + double auth guard (Firebase Auth + adminUsers check)
│           ├── index.css               ← Tailwind @base/@components/@utilities imports
│           │
│           ├── firebase/
│           │   └── adminConfig.js      ← Firebase initialisation for admin panel (same project, separate instance)
│           │
│           ├── components/             ← Shared UI components used across admin pages
│           │   ├── Sidebar.jsx         ← Left nav with all admin routes
│           │   ├── StatCard.jsx        ← KPI card (number + label + trend arrow)
│           │   ├── DataTable.jsx       ← Reusable sortable table component
│           │   └── Badge.jsx           ← Status pill (Active / Pending / Paid etc.)
│           │
│           └── pages/                  ← 10 admin pages
│               ├── Login.jsx           ← Email+password sign-in form (gated by adminUsers check)
│               ├── Dashboard.jsx       ← Platform KPIs — GMV, users, orders, disputes
│               ├── Users.jsx           ← Search, view, ban, verify users
│               ├── Listings.jsx        ← View, approve, boost, remove listings
│               ├── Orders.jsx          ← Order tracking, dispute escalation
│               ├── Disputes.jsx        ← Open disputes → resolve/refund actions
│               ├── MandiPrices.jsx     ← Manual mandi price entry (before API wired)
│               ├── ExportDocs.jsx      ← Approve/reject farmer export document requests
│               ├── Payouts.jsx         ← View ready_for_payout ledger, trigger Razorpay disburse
│               └── Transporters.jsx    ← Verify transporter registrations, view trips
│
├── 📋 DOCUMENTATION
│   ├── CROPIZY_COMPLETE_GUIDE.md       ← This file — business model, APIs, deployment, security, file structure
│   ├── CROPIZY_MASTER_PLAN.md          ← Original feature/screen plan and roadmap
│   ├── Cropizy_Full_Feature_Map.md     ← Feature-by-feature breakdown across all 41 screens
│   ├── Cropizy_Setup_Guide_Windows.md  ← Windows-specific dev setup instructions
│   └── BACKEND_SETUP.md                ← Firebase project setup steps
│
├── 🔒 SECURITY / CONFIG
│   ├── .gitignore                      ← Excludes secrets, build artifacts, OS files from git
│   ├── .firebaserc                     ← Firebase project ID (excluded from git)
│   ├── google-services.json            ← (YOU MUST ADD) Android Firebase config — excluded from git
│   └── GoogleService-Info.plist        ← (YOU MUST ADD) iOS Firebase config — excluded from git
│
└── ⚙️ SCRIPTS
    └── SETUP.bat                       ← Windows batch script to install all dependencies in one click
```

---

### 18.2 Root-Level Files

#### `index.js`
The very first file Expo runs. It calls `registerRootComponent(App)` which mounts `App.js` and registers it with the React Native runtime. You never edit this file — it is a standard Expo entry point.

#### `App.js`
The root React component. It wraps the entire app in three providers: `AuthProvider` (Firebase auth state), `AppProvider` (cart + language), and the stack/tab navigators. This is where the auth flow is decided — if `user` is null the app shows auth screens; if `user` exists it shows the main app.

#### `app.json`
Expo's project configuration file. Controls the app name displayed on the phone, the bundle identifier (`com.cropizy.app`) used in Play Store / App Store, splash screen background colour, icon assets, and supported orientations. EAS Build reads this file to know what to build. **You must add `googleServicesFile` entries here** (see Section 16.6).

#### `package.json`
Lists all npm packages the mobile app depends on. Expo SDK 54, React 19, React Navigation, Firebase v10, AsyncStorage etc. Run `npm install` to install them. Never edit version numbers manually — use `npx expo install <package>` to get Expo-compatible versions.

#### `firebase.json`
Tells the Firebase CLI where everything lives: Firestore rules file path, indexes file path, storage rules path, Cloud Functions source folder, and emulator port numbers. When you run `firebase deploy`, this is the map it follows.

#### `.firebaserc`
One-liner that links the Firebase CLI to your project ID. When you run `firebase deploy` it reads this file to know which Firebase project to push to. Must match the project ID in Firebase Console exactly.

#### `firestore.rules`
The Firestore security layer. Every read and write request from the mobile app and admin panel passes through these rules. Contains rules for all 28 collections — farmers can only read their own animals, buyers can only update their own orders, admins cannot be written from the client. Deployed with `firebase deploy --only firestore:rules`.

#### `firestore.indexes.json`
Firestore requires a composite index any time you combine `where()` with `orderBy()` on different fields. Without this file deployed, queries like "get all listings where status = active, ordered by createdAt" will fail with a Firestore error. Contains 35 composite indexes covering every filtered + sorted query in the app. Deployed with `firebase deploy --only firestore:indexes`.

#### `storage.rules`
Firebase Storage security layer — controls who can upload and download files. Enforces UID-scoped paths, file size limits, and MIME type validation on all 12 upload paths. The default-deny rule at the top means any path you forget to add is automatically blocked.

#### `.gitignore`
Prevents sensitive and unnecessary files from being committed to git. Key exclusions: `google-services.json` (Android Firebase keys), `GoogleService-Info.plist` (iOS Firebase keys), `.env` files, `node_modules/`, build output folders.

#### `SETUP.bat`
Windows batch script that runs `npm install` in all three locations (root, admin/, functions/) in one double-click. Useful for onboarding a new Windows developer.

---

### 18.3 `src/firebase/`

#### `config.js`
Initialises Firebase using your project credentials and exports three named constants that every screen imports:
- `db` — the Firestore database instance (`getFirestore(app)`)
- `storage` — Firebase Storage instance (`getStorage(app)`)
- `auth` — Firebase Authentication instance (`getAuth(app)`)

This file has `YOUR_*` placeholder values until you fill in your real Firebase project keys.

#### `schema.js`
The single source of truth for all Firestore collection names and data shapes. Exports `COLLECTIONS` (e.g. `COLLECTIONS.ORDERS = 'orders'`), `USER_TYPES`, `ORDER_STATUS`, `LISTING_STATUS` enums. The detailed `/* comment block */` at the top documents every field in every collection — it's your database design document. **Read this before adding any new collection.**

#### `services/` folder
Each file in here is a set of reusable async functions that talk to Firestore for one domain. For example `listingService.js` has `createListing()`, `updateListing()`, `fetchListingsByState()` etc. These functions are called by the custom hooks in `src/hooks/`. They exist so the same Firestore query logic isn't copy-pasted into 10 different screens.

---

### 18.4 `src/context/`

#### `AuthContext.js`
The most important context. Uses `onAuthStateChanged` to watch Firebase Auth state. When a user logs in via OTP, it fetches their Firestore profile from `users/{uid}` and stores it in `userProfile`. Exports `useAuth()` hook which every screen uses to get `user` (Firebase Auth object) and `userProfile` (Firestore data). Also exports `sendOTP()`, `verifyOTP()`, `signOut()` functions used by the auth screens.

#### `AppContext.js`
Handles app-wide UI state that has nothing to do with Firebase: the in-memory cart (using `useReducer`), the active language selection, the online/offline network status (via `@react-native-community/netinfo`), and active search filters. The cart here is temporary — when a user actually places an order, it writes to Firestore.

#### `UserContext.js`
Sets up a real-time `onSnapshot` listener on `users/{uid}` so that if the user's profile is updated (e.g. KYC verified by admin), the UI updates instantly without a refresh. Wraps `AuthContext` so it only activates once the user is authenticated.

---

### 18.5 `src/hooks/`

Each custom hook wraps a Firestore `onSnapshot` listener for a specific collection. They handle loading state, error state, and cleanup (the `return unsub` pattern). Screens import these hooks instead of writing raw Firestore calls directly.

| Hook | What it listens to | Used by |
|------|--------------------|---------|
| `useListings.js` | `listings` collection filtered by seller or section | MyListingsScreen, BrowseScreen |
| `useOrders.js` | `orders` filtered by buyerId or sellerId | OrdersScreen, OrderDetailScreen |
| `useRequests.js` | `requests` filtered by buyerId | MyRequestsScreen, BrowseScreen |
| `useTransport.js` | `transportBookings` filtered by farmerId | MyBookingsScreen |
| `useDairy.js` | `dairyLogs` filtered by farmerId + date range | DairySupportScreen |
| `useEarnings.js` | `earningsLedger` filtered by userId + month | EarningsScreen |
| `useMandiPrices.js` | `mandiPrices` filtered by crop + state | MandiPriceScreen |

---

### 18.6 `src/navigation/`

#### `BottomTabNavigator.js`
Sets up React Navigation's bottom tab bar with 5 tabs: Home, Browse, Matches, Orders, Profile. Each tab is a stack navigator so screens within each tab can push sub-screens (e.g. BrowseScreen → CropDetailScreen → CreateOrderScreen). The tab bar uses custom icons and the Cropizy green brand colour.

---

### 18.7 `src/screens/` — All 41 Screens

#### `auth/` (4 screens)
| Screen | What it does |
|--------|-------------|
| `SplashScreen.js` | Animated logo on app open while Firebase checks auth state |
| `LanguageScreen.js` | First-time language selector (Hindi, English, Punjabi etc.) |
| `OTPLoginScreen.js` | Phone number entry → Firebase sends OTP → user enters 6-digit code |
| `SignupScreen.js` | New user profile creation — name, user type (farmer/buyer/vendor), location |

#### `home/` (2 screens)
| Screen | What it does |
|--------|-------------|
| `HomeScreen.js` | Main landing — role-based tiles, mandi ticker, quick action buttons |
| `BrowseScreen.js` | Searchable, filterable feed of all active listings across crops/livestock/organic |

#### `crops/` (8 screens)
| Screen | What it does |
|--------|-------------|
| `CreateListingScreen.js` | Farmer creates a new sell listing with photos, price, qty |
| `MyListingsScreen.js` | Farmer's active/paused/sold listings with edit and boost |
| `CreateRequestScreen.js` | Buyer posts a buy request — crop, qty, budget, delivery location |
| `CropDetailScreen.js` | Full listing detail with seller info, price history, contact |
| `MandiPriceScreen.js` | Live AGMARKNET mandi prices by crop and state |
| `CropStorageScreen.js` | Find cold storage / warehouses near the farmer's location |
| `ContractFarmingScreen.js` | Multi-crop contract farming — view and sign contracts with buyers |
| `GroupSellingScreen.js` | Join/create farmer group pools to sell collectively at better prices |

#### `livestock/` (6 screens)
| Screen | What it does |
|--------|-------------|
| `LivestockDetailScreen.js` | Livestock listing detail — cattle, goats, poultry |
| `VetSupportScreen.js` | Book a vet visit or teleconsultation |
| `DairySupportScreen.js` | Log daily milk (AM/PM), fat%, rate; view earnings graph |
| `FeedMarketplaceScreen.js` | Browse and add livestock feed to cart; real listings from Firestore |
| `BreedingServicesScreen.js` | Book AI (artificial insemination) or natural bull service |
| `AnimalHealthCardScreen.js` | Digital health card — vaccines, vet visits, milk trends for one animal |

#### `matches/` (1 screen)
| Screen | What it does |
|--------|-------------|
| `MatchesScreen.js` | AI-generated buyer-seller matches — accept or reject each match |

#### `orders/` (2 screens)
| Screen | What it does |
|--------|-------------|
| `OrdersScreen.js` | All orders for current user (as buyer or seller) with status filter |
| `OrderDetailScreen.js` | Single order — timeline, payment status, dispute button |

#### `transport/` (3 screens)
| Screen | What it does |
|--------|-------------|
| `TransportBookingScreen.js` | Book a truck — from/to, cargo type, weight, vehicle preference |
| `TransporterRegistrationScreen.js` | Transporter signs up — vehicle type, routes, licence upload |
| `MyBookingsScreen.js` | All transport bookings (as farmer or transporter) with tracking |

#### `organic/` (2 screens)
| Screen | What it does |
|--------|-------------|
| `OrganicHomeScreen.js` | Organic marketplace home — certified listings, featured sellers |
| `FarmBoxScreen.js` | Weekly organic veg box subscription — subscribe, pause, skip delivery |

#### `vendor/` (4 screens)
| Screen | What it does |
|--------|-------------|
| `VendorDashboardScreen.js` | B2B buyer dashboard — monthly spend, suppliers, contracts, invoices |
| `BulkOrderScreen.js` | Place large crop/livestock orders (10+ tons) at bulk prices |
| `RecurringSupplyScreen.js` | Set up weekly/monthly standing supply contracts with farmers |
| `VendorRegistrationScreen.js` | B2B buyer onboarding — GST, business type, KYC documents |

#### `profile/` (4 screens)
| Screen | What it does |
|--------|-------------|
| `ProfileScreen.js` | View profile, rating, verification status, quick links |
| `EditProfileScreen.js` | Edit name, avatar, location, farm size |
| `EarningsScreen.js` | Real-time earnings ledger — by month, by transaction type |
| `MyRequestsScreen.js` | All buy requests the user has posted, with response counts |

#### `notifications/` (1 screen)
| Screen | What it does |
|--------|-------------|
| `NotificationsScreen.js` | All push notifications — match alerts, order updates, payment confirmations |

#### `misc/` (4 screens)
| Screen | What it does |
|--------|-------------|
| `AIDiseaseScanner.js` | Take photo of crop/animal → AI identifies disease → shows treatment |
| `DisputeScreen.js` | Raise a dispute on an order — describe issue, upload evidence photos |
| `ExportDocScreen.js` | Apply for export documents — phyto, APEDA, customs invoice |
| `RateReviewScreen.js` | Rate and review the other party after an order or transport booking |

---

### 18.8 `src/theme/colors.js`

The design system for the entire app. A single import gives every screen access to:
- `COLORS` — 30 named colours (brand greens, accent orange, status colours for Active/Pending/Error, section-specific tile colours)
- `FONTS` — font size scale (xs=11, sm=13, md=15, lg=17, xl=20, xxl=24, xxxl=30)
- `RADIUS` — border radius scale (sm=8, md=12, lg=16, xl=20, full=999)
- `SHADOW` — three iOS/Android shadow presets (sm, md, lg)

**Never hardcode a colour value in a screen.** Always import from here so the app maintains visual consistency and re-theming is possible.

---

### 18.9 `src/utils/formatters.js`

Shared utility functions imported across all 41 screens. Key functions:

| Function | What it returns |
|----------|----------------|
| `formatINR(amount, compact)` | `₹1,25,000` or compact `₹1.2L` |
| `formatDate(timestamp, short)` | `12 Jan 2025` or short `12 Jan` |
| `formatRelativeTime(timestamp)` | `5m ago`, `2h ago`, `3d ago` |
| `formatTimeRemaining(timestamp)` | `2d left`, `4h left`, `Expired` |
| `formatPhone(phone)` | `+91 98765 43210` formatted string |
| `normalizePhone(phone)` | Converts any format → `+91XXXXXXXXXX` |
| `formatWeight(kg)` | `1.5 Ton` or `250 kg` |
| `getStatusStyle(status)` | `{ bg, text }` colour pair for status badges |
| `getMatchLabel(score)` | `{ label: '🎯 Perfect Match', color }` from score 0-100 |
| `getSectionColor(section)` | Primary colour + gradient pair for crops/livestock/organic/vendor/transport |
| `isValidPhone(phone)` | Boolean — validates Indian mobile number |
| `isValidOTP(otp)` | Boolean — validates 6-digit numeric OTP |
| `getInitials(name)` | `'Rajan Singh'` → `'RS'` for avatar fallback |

---

### 18.10 `functions/index.js`

All 8 Cloud Functions in one file. They run on Google's servers (not in the app):

| Function | Trigger | What it does |
|----------|---------|-------------|
| `matchListingsToRequests` | New listing created | Runs match algorithm → writes to `matches` collection |
| `matchRequestsToListings` | New request created | Same algorithm from the other direction |
| `sendMatchNotification` | New match created | Sends FCM push to both buyer and seller |
| `onOrderStatusChange` | Order status field updated | Sends push + updates earningsLedger on delivery |
| `removeExpiredBoosts` | Callable (from app) | Removes isBoosted flag from expired listings |
| `fetchMandiPrices` | Callable (from app) | Stub for AGMARKNET mandi price API |
| `processPendingPayouts` | Scheduled (Monday 9AM) | Flags eligible earningsLedger entries as `ready_for_payout` |
| `adminDisburse` | Callable (admin only) | Admin triggers actual Razorpay payout for one ledger entry |

---

### 18.11 `admin/` — The Web Admin Panel

A completely separate React web application that shares the same Firebase project as the mobile app. It is NOT bundled with the mobile app — it is deployed separately to Firebase Hosting or Vercel.

#### `admin/vite.config.js`
Vite bundler configuration. Sets dev server port to 5173, configures React plugin. `npm run dev` inside admin/ starts the dev server. `npm run build` produces `admin/dist/` which is what gets deployed.

#### `admin/tailwind.config.js`
Tailwind CSS configuration. Extends the default theme with Cropizy's brand colours (`primary: #1A6B3C`, `accent: #E8611A`). Scans `admin/src/**/*.{jsx,js}` for class names.

#### `admin/postcss.config.js`
Required for Tailwind to process CSS. Without this, Tailwind utility classes don't get generated and the admin panel has no styles.

#### `admin/src/App.jsx`
The admin router and double auth guard. Uses `onAuthStateChanged` to detect login, then fetches `adminUsers/{uid}` from Firestore as a second check. If either check fails, the user is signed out and redirected to `/login`. All 10 admin pages are nested under this guard.

#### `admin/src/firebase/adminConfig.js`
Firebase initialisation specifically for the admin panel. Uses the same project credentials as the mobile app but is a separate `initializeApp()` instance. Exports `db`, `auth`, `storage` for the admin panel.

---

### 18.12 Files You Must Create (Do Not Exist Yet)

| File | Location | How to get it |
|------|----------|--------------|
| `google-services.json` | `Cropizy_Transfer/` root | Firebase Console → Android app → Download |
| `GoogleService-Info.plist` | `Cropizy_Transfer/` root | Firebase Console → iOS app → Download |

Both are already in `.gitignore` — they will never be accidentally committed to git.

---

*This document was generated for Cropizy v1.0 — May 2026*  
*Keep this file updated as new APIs, screens, and business decisions are made.*
