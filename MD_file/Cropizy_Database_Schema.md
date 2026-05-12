# Cropizy — Database Schema Reference
**Version:** 1.0

---

## Collections / Tables

---

### 1. users
```
users {
  id:             string (auto)
  name:           string
  mobile:         string (unique, +91XXXXXXXXXX)
  role:           enum [buyer, seller, both, transporter, admin]
  state:          string
  district:       string
  location_lat:   float
  location_lng:   float
  language:       enum [en, hi, mr, te, ta]
  is_verified:    boolean (default: false)
  rating:         float (default: null, Phase 2)
  created_at:     timestamp
}
```

---

### 2. crop_listings
```
crop_listings {
  id:             string (auto)
  seller_id:      ref → users.id
  crop_type:      enum [maize, rice, wheat, vegetables, pulses, grains, other]
  quantity_kg:    number
  price_per_kg:   number
  grade:          enum [A, B, C]
  available_date: date (null = immediately)
  location_text:  string
  location_lat:   float
  location_lng:   float
  photos:         array[string] (URLs)
  description:    string
  status:         enum [active, matched, sold, expired]
  created_at:     timestamp
}
```

---

### 3. livestock_listings
```
livestock_listings {
  id:             string (auto)
  seller_id:      ref → users.id
  animal_type:    enum [cow, buffalo, goat, sheep, poultry, other]
  breed:          string
  age_years:      number
  weight_kg:      number
  milk_per_day_L: number (null if not applicable)
  health_status:  enum [vaccinated, not_vaccinated, under_treatment]
  price:          number
  available_date: date (null = immediately)
  location_text:  string
  location_lat:   float
  location_lng:   float
  photos:         array[string] (URLs)
  videos:         array[string] (URLs)
  health_cert_url: string (optional)
  description:    string
  status:         enum [active, matched, sold, expired]
  created_at:     timestamp
}
```

---

### 4. requests
```
requests {
  id:             string (auto)
  buyer_id:       ref → users.id
  type:           enum [crop, livestock]

  -- Crop fields (if type = crop) --
  crop_type:      string
  quantity_kg:    number
  max_price_kg:   number

  -- Livestock fields (if type = livestock) --
  animal_type:    string
  breed:          string
  quantity:       number
  budget_each:    number
  min_milk_L:     number (optional)

  -- Common fields --
  delivery_date:  date
  delivery_location_text: string
  delivery_lat:   float
  delivery_lng:   float
  urgency:        enum [immediate, scheduled]
  status:         enum [open, matching, matched, fulfilled, cancelled]
  created_at:     timestamp
}
```

---

### 5. matches
```
matches {
  id:             string (auto)
  request_id:     ref → requests.id
  listing_id:     string (ref to crop_listings or livestock_listings)
  listing_type:   enum [crop, livestock]
  buyer_id:       ref → users.id
  seller_id:      ref → users.id
  matched_by:     ref → users.id (admin who made the match)
  status:         enum [proposed, confirmed, rejected, cancelled]
  admin_notes:    string
  created_at:     timestamp
  confirmed_at:   timestamp
}
```

---

### 6. orders
```
orders {
  id:             string (auto)
  match_id:       ref → matches.id
  buyer_id:       ref → users.id
  seller_id:      ref → users.id
  type:           enum [crop, livestock]
  listing_id:     string
  quantity:       number
  agreed_price:   number
  total_amount:   number
  payment_status: enum [pending, paid, cash]
  status:         enum [confirmed, transport_arranged, in_transit, delivered, cancelled]
  created_at:     timestamp
  delivered_at:   timestamp
}
```

---

### 7. transport_bookings
```
transport_bookings {
  id:             string (auto)
  order_id:       ref → orders.id (optional, can be standalone)
  booked_by:      ref → users.id
  cargo_type:     enum [crop, livestock]
  product_name:   string
  quantity:       number
  pickup_location: string
  pickup_lat:     float
  pickup_lng:     float
  drop_location:  string
  drop_lat:       float
  drop_lng:       float
  vehicle_type:   enum [mini_truck, large_truck, animal_van]
  scheduled_date: date
  estimated_cost: number
  transporter_id: ref → users.id (optional in MVP, admin assigns)
  status:         enum [requested, confirmed, in_transit, completed]
  created_at:     timestamp
}
```

---

### 8. notifications
```
notifications {
  id:             string (auto)
  user_id:        ref → users.id
  type:           enum [match_found, deal_confirmed, transport_update, general]
  title:          string
  body:           string
  ref_id:         string (request/match/order ID)
  is_read:        boolean
  sent_via:       enum [push, whatsapp, sms]
  created_at:     timestamp
}
```

---

## Entity Relationships

```
users ──< crop_listings (seller_id)
users ──< livestock_listings (seller_id)
users ──< requests (buyer_id)

requests ──< matches (request_id)
crop_listings OR livestock_listings ──< matches (listing_id)

matches ──< orders (match_id)
orders ──< transport_bookings (order_id)

users ──< notifications (user_id)
```

---

## Status Flow

### Request Status
```
open → matching → matched → fulfilled
              ↓
          cancelled
```

### Match Status
```
proposed → confirmed → [order created]
         → rejected
```

### Order Status
```
confirmed → transport_arranged → in_transit → delivered
         → cancelled
```

---

*Schema v1.0 — Cropizy MVP*
