# Cropizy Admin Panel

React web app for platform management. Deployed separately from the mobile app.

## Setup

```bash
cd admin
npm install
npm run dev
```

## Deploy to Vercel
```bash
npm install -g vercel
vercel deploy
```

## Deploy to Firebase Hosting
```bash
npm run build
firebase deploy --only hosting
```

## Tech Stack
- React 18 + Vite
- TailwindCSS
- Firebase Admin SDK (reads all Firestore data)
- Recharts (dashboard graphs)

## Pages (to be built — see CROPIZY_MASTER_PLAN.md Phase 10)
- /dashboard    → KPIs, revenue, active users
- /users        → Search, KYC verify, suspend
- /listings     → All listings management
- /orders       → All orders + dispute flagging
- /disputes     → Resolve disputes, issue refunds
- /mandi        → Manual mandi price entry
- /export-docs  → Approve/reject export doc applications
- /payouts      → Earnings ledger, payout processing
- /transporters → Verify transporter documents
