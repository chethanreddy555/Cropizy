# Cropizy — MVP Master Document
**Version:** 1.0  
**Target Market:** India (Rural & Semi-Urban)  
**Platform:** Android Mobile App (PWA first)  
**Model:** Demand-driven rural commerce — Crops + Livestock

---

## 1. Product Vision

Cropizy is built like Swiggy — one app, multiple modes, same user account.

```
[ Cropizy App ]
     |
     |---> 🌾 Crop Mode      → Buy / Sell crops
     |---> 🐄 Livestock Mode → Buy / Sell animals
     |---> 🚚 Transport Mode → Book vehicle for delivery
     |---> 📋 Request Mode   → Post what you need
     |---> 📦 Orders Mode    → Track all your deals
```

The core engine underneath all modes is the same:
**Request → Match → Confirm → Fulfill**

---

## 2. App Structure (Swiggy-Style Sections)

### Bottom Navigation Bar (5 tabs)
```
🏠 Home | 🔍 Browse | ➕ Post | 📦 Orders | 👤 Profile
```

### Home Screen — Mode Switcher
Just like Swiggy switches between Food / Instamart / Dineout:

```
┌─────────────────────────────────┐
│  📍 Location: Pune, Maharashtra │
│                                 │
│  What are you looking for?      │
│                                 │
│  ┌────────┐  ┌────────┐        │
│  │ 🌾     │  │ 🐄     │        │
│  │ Crops  │  │Livestock│        │
│  └────────┘  └────────┘        │
│                                 │
│  ┌────────┐  ┌────────┐        │
│  │ 🚚     │  │ 📋     │        │
│  │Transport│  │ Request│        │
│  └────────┘  └────────┘        │
│                                 │
│  📢 Active Requests Near You    │
│  • 1000kg Maize needed – Nashik │
│  • 2 Gir Cows needed – Pune     │
└─────────────────────────────────┘
```

---

## 3. User Roles

| Role | What they do |
|------|-------------|
| **Seller (Farmer / Livestock Owner)** | List crops or animals for sale |
| **Buyer (Wholesaler / Shop / Farm)** | Browse listings or create requests |
| **Transporter** | List vehicles, accept transport jobs |
| **Admin** | Review listings, match buyers to sellers, manage disputes |

> In MVP, one user can be both buyer and seller.

---

## 4. Screen-by-Screen Design

---

### Screen 1: Splash + Language Selection
```
┌─────────────────────┐
│                     │
│    🌱 Cropizy       │
│                     │
│  Select Language:   │
│  ● English          │
│  ○ Hindi            │
│  ○ Marathi          │
│  ○ Telugu           │
│  ○ Tamil            │
│                     │
│    [ Continue ]     │
└─────────────────────┘
```

---

### Screen 2: OTP Login / Signup
```
┌─────────────────────┐
│    🌱 Cropizy       │
│                     │
│  Enter Mobile No.   │
│  +91 [__________]   │
│                     │
│  [ Send OTP ]       │
│                     │
│  ──── New user? ──── │
│  Role: Buyer/Seller │
│  Name: [________]   │
│  State: [________]  │
└─────────────────────┘
```

**Fields on signup:**
- Name
- Mobile (used as login)
- Role: Buyer / Seller / Both
- State + District
- Language preference

---

### Screen 3: Home (Mode Switcher)

This is the Swiggy-style landing.

```
┌──────────────────────────────┐
│ 📍 Nashik, Maharashtra  ▼   │
│ Hello, Ravi 👋               │
│                              │
│ ┌──────────┐ ┌──────────┐  │
│ │  🌾      │ │   🐄     │  │
│ │  Crops   │ │Livestock │  │
│ └──────────┘ └──────────┘  │
│ ┌──────────┐ ┌──────────┐  │
│ │  🚚      │ │   📋     │  │
│ │Transport │ │ Request  │  │
│ └──────────┘ └──────────┘  │
│                              │
│ 🔔 Requests Near You        │
│ ┌────────────────────────┐  │
│ │ 🌽 1000kg Maize        │  │
│ │ Budget: ₹18/kg         │  │
│ │ Delivery: 15 days      │  │
│ │ 📍 12km away  [Match] │  │
│ └────────────────────────┘  │
│ ┌────────────────────────┐  │
│ │ 🐄 2 Gir Cows needed   │  │
│ │ Budget: ₹60,000 each   │  │
│ │ 8-10L milk capacity    │  │
│ │ 📍 8km away   [Match] │  │
│ └────────────────────────┘  │
└──────────────────────────────┘
```

---

### Screen 4: Crop Listings (Browse Mode)

```
┌──────────────────────────────┐
│ 🌾 Crop Listings             │
│ 🔍 Search crops...           │
│                              │
│ Filter: [All] [Grains]       │
│         [Veggies] [Pulses]   │
│                              │
│ ┌────────────────────────┐  │
│ │ 🌽 Maize               │  │
│ │ Qty: 2000 kg           │  │
│ │ Price: ₹20/kg          │  │
│ │ Grade: A | Nashik      │  │
│ │ Available: Now         │  │
│ │ 👤 Ramesh (Verified ✓) │  │
│ │ [View] [Request Match] │  │
│ └────────────────────────┘  │
│ ┌────────────────────────┐  │
│ │ 🌾 Rice (Basmati)      │  │
│ │ Qty: 500 kg            │  │
│ │ Price: ₹45/kg          │  │
│ │ Grade: A+ | Pune       │  │
│ │ Available: In 10 days  │  │
│ │ 👤 Suresh (Verified ✓) │  │
│ │ [View] [Request Match] │  │
│ └────────────────────────┘  │
└──────────────────────────────┘
```

---

### Screen 5: Crop Listing Detail
```
┌──────────────────────────────┐
│ ← Back    🌽 Maize           │
│                              │
│ [📷 Photo 1] [📷 Photo 2]   │
│                              │
│ Seller: Ramesh Patil ✓       │
│ 📍 Nashik, Maharashtra       │
│                              │
│ Quantity:    2000 kg         │
│ Price:       ₹20/kg          │
│ Total:       ₹40,000         │
│ Grade:       A               │
│ Available:   Immediately     │
│                              │
│ About this crop:             │
│ Freshly harvested, dried,    │
│ ready for transport.         │
│                              │
│ [ 📞 Contact Seller ]        │
│ [ ✅ Confirm Interest ]      │
└──────────────────────────────┘
```

---

### Screen 6: Livestock Listings (Browse Mode)

```
┌──────────────────────────────┐
│ 🐄 Livestock Listings        │
│ 🔍 Search animals...         │
│                              │
│ Filter: [All] [Cow] [Goat]   │
│         [Poultry] [Buffalo]  │
│                              │
│ ┌────────────────────────┐  │
│ │ 🐄 Gir Cow             │  │
│ │ Age: 4 years           │  │
│ │ Milk: 10L/day          │  │
│ │ Weight: 320 kg         │  │
│ │ Price: ₹65,000         │  │
│ │ 📍 Anand, Gujarat      │  │
│ │ Health: Vaccinated ✓   │  │
│ │ 👤 Dinesh (Verified ✓) │  │
│ │ [View] [Request Match] │  │
│ └────────────────────────┘  │
└──────────────────────────────┘
```

---

### Screen 7: Livestock Listing Detail

```
┌──────────────────────────────┐
│ ← Back   🐄 Gir Cow          │
│                              │
│ [📷 Photo] [🎥 Video]        │
│                              │
│ Seller: Dinesh Patel ✓       │
│ 📍 Anand, Gujarat            │
│                              │
│ Animal Type:  Cow            │
│ Breed:        Gir            │
│ Age:          4 years        │
│ Weight:       320 kg         │
│ Milk/day:     10 L           │
│ Health:       Vaccinated ✓   │
│ Price:        ₹65,000        │
│ Available:    Immediately    │
│                              │
│ Health Certificate: [View]   │
│                              │
│ [ 📞 Contact Seller ]        │
│ [ ✅ Confirm Interest ]      │
└──────────────────────────────┘
```

---

### Screen 8: Create Listing (Seller Flow)

Seller taps **+** → chooses type:

```
┌──────────────────────────────┐
│ ← Back   Create Listing      │
│                              │
│ What are you selling?        │
│ ● Crop                       │
│ ○ Livestock                  │
│                              │
│ ─── IF CROP ───              │
│ Crop Type:    [Maize ▼]      │
│ Quantity:     [____] kg      │
│ Price/kg:     ₹ [____]       │
│ Grade:        [A / B / C ▼]  │
│ Available:    [Now / Date]   │
│ Location:     [Auto-detect]  │
│ Photos:       [+ Add Photos] │
│ Description:  [____________] │
│                              │
│ ─── IF LIVESTOCK ───         │
│ Animal Type:  [Cow ▼]        │
│ Breed:        [____________] │
│ Age:          [____] years   │
│ Weight:       [____] kg      │
│ Milk/day:     [____] L       │
│ Health:       [Vaccinated ▼] │
│ Price:        ₹ [__________] │
│ Available:    [Now / Date]   │
│ Location:     [Auto-detect]  │
│ Photos/Video: [+ Upload]     │
│                              │
│ [ Submit Listing ]           │
└──────────────────────────────┘
```

---

### Screen 9: Create Request (Buyer Flow — Most Important)

```
┌──────────────────────────────┐
│ ← Back   Post a Request      │
│                              │
│ I need:                      │
│ ● Crop   ○ Livestock         │
│                              │
│ ─── IF CROP ───              │
│ Crop Type:     [Maize ▼]     │
│ Quantity:      [____] kg     │
│ Max Price/kg:  ₹ [____]      │
│ Delivery Date: [📅 Pick]     │
│ Delivery Loc:  [____________]│
│                              │
│ When do you need it?         │
│ ● Immediately                │
│ ○ Future Date [📅 Pick]      │
│                              │
│ ─── IF LIVESTOCK ───         │
│ Animal Type:   [Cow ▼]       │
│ Breed:         [____________]│
│ Quantity:      [____]        │
│ Budget each:   ₹ [__________]│
│ Milk needed:   [____] L/day  │
│ Delivery Date: [📅 Pick]     │
│ Delivery Loc:  [____________]│
│                              │
│ [ Post Request ]             │
│                              │
│ ℹ️ Admin will match you with │
│ available sellers within 24h │
└──────────────────────────────┘
```

---

### Screen 10: Matches Screen (Buyer sees this after admin matches)

```
┌──────────────────────────────┐
│ ← Back   Your Matches        │
│                              │
│ Request: 1000kg Maize        │
│ Budget: ₹18/kg               │
│                              │
│ Admin found 3 matches:       │
│                              │
│ ┌────────────────────────┐  │
│ │ ✅ Match 1             │  │
│ │ Ramesh Patil           │  │
│ │ Qty: 1200 kg available │  │
│ │ Price: ₹17.5/kg        │  │
│ │ 📍 8 km away           │  │
│ │ Rating: ⭐ 4.5         │  │
│ │ [View] [Confirm Deal]  │  │
│ └────────────────────────┘  │
│ ┌────────────────────────┐  │
│ │ Match 2                │  │
│ │ Suresh Kumar           │  │
│ │ Qty: 800 kg available  │  │
│ │ Price: ₹18/kg          │  │
│ │ 📍 15 km away          │  │
│ │ [View] [Confirm Deal]  │  │
│ └────────────────────────┘  │
└──────────────────────────────┘
```

---

### Screen 11: Transport Booking

```
┌──────────────────────────────┐
│ ← Back   Book Transport      │
│                              │
│ What to transport?           │
│ ● Crop   ○ Livestock         │
│                              │
│ Pickup Location: [__________]│
│ Drop Location:   [__________]│
│ Product:         [Maize ▼]   │
│ Quantity:        [____] kg   │
│ Date:            [📅 Pick]   │
│                              │
│ Vehicle Type:               │
│ ○ Mini Truck (up to 2 ton)  │
│ ○ Large Truck (5+ ton)      │
│ ○ Animal Transport Van      │
│                              │
│ Estimated Cost: ₹ 2,400     │
│                              │
│ [ Book Transport ]           │
└──────────────────────────────┘
```

---

### Screen 12: Orders / Deal Tracking

```
┌──────────────────────────────┐
│ My Orders                    │
│                              │
│ [Active] [Completed] [All]   │
│                              │
│ ┌────────────────────────┐  │
│ │ 🌽 Maize — 1000 kg     │  │
│ │ Seller: Ramesh Patil   │  │
│ │ Total: ₹17,500         │  │
│ │                        │  │
│ │ Status: 🟡 In Progress  │  │
│ │ ● Request Posted       │  │
│ │ ● Matched ✓            │  │
│ │ ● Deal Confirmed ✓     │  │
│ │ ○ Transport Arranged   │  │
│ │ ○ Delivered            │  │
│ │                        │  │
│ │ [View Details]         │  │
│ └────────────────────────┘  │
└──────────────────────────────┘
```

---

### Screen 13: Admin Dashboard (Web Panel — not mobile)

Admin uses a web browser dashboard.

```
┌─────────────────────────────────────────────────┐
│ Cropizy Admin Panel                              │
├──────────┬──────────────────────────────────────┤
│ Sidebar  │  Main Area                            │
│          │                                       │
│ Dashboard│  📊 Today's Summary                   │
│ Listings │  New Listings: 12                     │
│ Requests │  Open Requests: 8                     │
│ Matches  │  Deals Confirmed: 3                   │
│ Orders   │  Transport Pending: 2                 │
│ Users    │                                       │
│ Transport│  ─────────────────────────────────   │
│          │  🔴 Unmatched Requests (Action Needed)│
│          │                                       │
│          │  [REQ-012] 1000kg Maize | Nashik      │
│          │  Budget ₹18/kg | Due: 15 days         │
│          │  [Find Match]                         │
│          │                                       │
│          │  [REQ-013] 2 Gir Cows | Pune          │
│          │  Budget ₹65k | Due: 30 days           │
│          │  [Find Match]                         │
└──────────┴──────────────────────────────────────┘
```

**Admin Matching Flow:**
1. Admin sees new request
2. Admin searches listings by crop/livestock type + location
3. Admin picks best 2-3 matches
4. System notifies buyer with options
5. Buyer confirms
6. Admin arranges transport

---

## 5. App Navigation Flow

```
BUYER JOURNEY:
Login → Home → Post Request → Wait for Match Notification
→ View Matches → Confirm Deal → Book Transport → Track Order

SELLER JOURNEY:
Login → Home → Create Listing → Get Match Notification
→ Confirm Deal → Arrange for Pickup → Done

ADMIN JOURNEY:
Web Dashboard → See New Requests → Find Matching Listings
→ Notify Buyer → Buyer Confirms → Arrange Transport → Close Deal
```

---

## 6. Build Order (Phase 1 MVP Only)

Build in this exact order. Do not skip ahead.

### Week 1–2: Foundation
- [ ] Project setup (React Native or Flutter)
- [ ] Firebase Auth (OTP login with +91)
- [ ] Basic screens: Splash, Language, Login, Home
- [ ] Database setup (Firestore or PostgreSQL)

### Week 3–4: Listings
- [ ] Create Crop Listing screen + backend
- [ ] Create Livestock Listing screen + backend
- [ ] Browse Crop Listings screen
- [ ] Browse Livestock Listings screen
- [ ] Image/video upload (Firebase Storage)

### Week 5–6: Request + Matching
- [ ] Create Request screen (crop + livestock)
- [ ] Requests stored in DB
- [ ] Admin web dashboard (basic)
- [ ] Admin can view + manually match requests
- [ ] Buyer gets notification of match

### Week 7–8: Orders + Transport
- [ ] Deal confirmation flow
- [ ] Transport booking form
- [ ] Order tracking screen (status pipeline)
- [ ] Profile screen

### Week 9–10: Admin Panel + Polish
- [ ] Complete admin dashboard
- [ ] Push notifications (FCM)
- [ ] WhatsApp integration for notifications
- [ ] Basic testing + bug fixes

---

## 7. What to Skip for Now

Do NOT build these in Phase 1:
- Payment gateway (collect cash, add later)
- Rating system (add in Phase 2)
- Auto-matching algorithm (admin does this manually)
- In-app chat (use WhatsApp for now)
- iOS app (Android only for rural India)
- Insurance / loans / vet features

---

## 8. Recommended Tech Stack

### Mobile App
| Layer | Technology | Why |
|-------|-----------|-----|
| Framework | React Native | One codebase for Android + Web |
| Language | JavaScript / TypeScript | Widely known |
| Navigation | React Navigation | Standard |

### Backend
| Layer | Technology | Why |
|-------|-----------|-----|
| Database | Firebase Firestore | Real-time, easy to start |
| Auth | Firebase Auth (OTP) | Built-in OTP for India (+91) |
| Storage | Firebase Storage | Photos + Videos |
| Notifications | Firebase FCM | Free push notifications |
| Admin Panel | React (Web) | Simple web dashboard |

### Alternative (if you prefer SQL)
- Backend: Node.js + Express
- Database: PostgreSQL (on Supabase — free tier)
- Auth: Supabase Auth or Twilio OTP

### WhatsApp Notifications
- Use **WhatsApp Business API** via **Twilio** or **Wati.io**
- Send match alerts, order updates via WhatsApp
- Rural users respond to WhatsApp 5x better than app notifications

---

*Document Version 1.0 — Cropizy MVP*
*Built for India rural market — Android first*
