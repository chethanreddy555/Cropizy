// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — Firestore Database Schema
//  Production-ready collection/document structure for multi-user enterprise app
// ──────────────────────────────────────────────────────────────────────────────

/*
═══════════════════════════════════════════════════════════════════════════════
  COLLECTION: users/{uid}
═══════════════════════════════════════════════════════════════════════════════
{
  uid: string,                    // Firebase Auth UID
  phone: string,                  // +91XXXXXXXXXX
  name: string,
  avatar: string | null,          // Firebase Storage URL
  userType: 'farmer' | 'buyer' | 'vendor' | 'transporter' | 'veterinarian',
  language: 'hi' | 'en' | 'pa' | 'mr' | 'gu' | 'kn' | 'te' | 'ta',
  state: string,                  // e.g. "Punjab"
  district: string,
  village: string,
  farmSizeAcres: number | null,   // only for farmers
  isKYCVerified: boolean,
  aadhaarVerified: boolean,
  phoneVerified: boolean,
  fcmToken: string | null,        // for push notifications
  rating: number,                 // 0-5 average
  totalRatings: number,
  isActive: boolean,
  createdAt: Timestamp,
  updatedAt: Timestamp,
}

SUBCOLLECTION: users/{uid}/notifications/{notifId}
{
  type: 'match' | 'order' | 'message' | 'payment' | 'reminder' | 'alert',
  title: string,
  body: string,
  data: object,                   // screen-specific payload
  isRead: boolean,
  createdAt: Timestamp,
}

═══════════════════════════════════════════════════════════════════════════════
  COLLECTION: listings/{listingId}
═══════════════════════════════════════════════════════════════════════════════
{
  listingId: string,
  sellerId: string,               // users/{uid}
  sellerName: string,
  sellerPhone: string,
  sellerState: string,
  section: 'crops' | 'livestock' | 'organic',
  category: string,               // 'wheat' | 'maize' | 'cattle' | 'spices' etc.
  title: string,
  description: string,
  images: string[],               // Storage URLs
  pricePerUnit: number,
  unit: 'kg' | 'quintal' | 'ton' | 'piece' | 'liter',
  availableQty: number,
  minOrderQty: number,
  isBoosted: boolean,
  boostExpiresAt: Timestamp | null,
  status: 'active' | 'paused' | 'sold' | 'expired',
  viewCount: number,
  inquiryCount: number,
  matchCount: number,
  isOrganic: boolean,
  certifications: string[],
  location: { lat: number, lng: number },
  createdAt: Timestamp,
  updatedAt: Timestamp,
  expiresAt: Timestamp,
}

═══════════════════════════════════════════════════════════════════════════════
  COLLECTION: requests/{requestId}   — buy requests
═══════════════════════════════════════════════════════════════════════════════
{
  requestId: string,
  buyerId: string,
  buyerName: string,
  buyerPhone: string,
  section: 'crops' | 'livestock' | 'organic',
  category: string,
  title: string,
  quantityNeeded: number,
  unit: string,
  maxBudgetPerUnit: number,
  deliveryState: string,
  deliveryDistrict: string,
  neededBy: Timestamp,
  status: 'active' | 'matched' | 'expired' | 'cancelled',
  responseCount: number,
  matchCount: number,
  bestOffer: number | null,
  createdAt: Timestamp,
  expiresAt: Timestamp,
}

═══════════════════════════════════════════════════════════════════════════════
  COLLECTION: matches/{matchId}
═══════════════════════════════════════════════════════════════════════════════
{
  matchId: string,
  listingId: string,
  requestId: string,
  sellerId: string,
  buyerId: string,
  matchScore: number,             // 0-100 algorithm score
  pricePerUnit: number,
  quantityAvailable: number,
  quantityRequested: number,
  status: 'pending' | 'accepted' | 'rejected' | 'completed',
  sellerAccepted: boolean,
  buyerAccepted: boolean,
  createdAt: Timestamp,
  updatedAt: Timestamp,
}

═══════════════════════════════════════════════════════════════════════════════
  COLLECTION: orders/{orderId}
═══════════════════════════════════════════════════════════════════════════════
{
  orderId: string,
  matchId: string | null,
  sellerId: string,
  buyerId: string,
  listingId: string,
  section: string,
  category: string,
  title: string,
  quantityKg: number,
  pricePerKg: number,
  totalAmount: number,
  platformFee: number,
  netPayable: number,
  status: 'pending' | 'confirmed' | 'in_transit' | 'delivered' | 'disputed' | 'cancelled',
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded',
  paymentMethod: 'upi' | 'bank' | 'cod',
  transportBookingId: string | null,
  deliveryAddress: string,
  notes: string,
  createdAt: Timestamp,
  updatedAt: Timestamp,
}

═══════════════════════════════════════════════════════════════════════════════
  COLLECTION: contracts/{contractId}   — contract farming
═══════════════════════════════════════════════════════════════════════════════
{
  contractId: string,
  farmerId: string,
  buyerId: string,
  crop: string,
  areaCovered: string,
  guaranteedQty: number,
  pricePerKg: number,
  totalValue: number,
  advancePaid: number,
  startDate: Timestamp,
  endDate: Timestamp,
  deliveryDate: Timestamp,
  status: 'active' | 'completed' | 'terminated',
  mouUrl: string | null,          // Storage URL for signed MOU
  progressPercent: number,
  milestones: {
    label: string,
    dueDate: Timestamp,
    done: boolean,
  }[],
  createdAt: Timestamp,
}

═══════════════════════════════════════════════════════════════════════════════
  COLLECTION: transportBookings/{bookingId}
═══════════════════════════════════════════════════════════════════════════════
{
  bookingId: string,
  farmerId: string,
  transporterId: string | null,
  fromLocation: string,
  toLocation: string,
  fromState: string,
  toState: string,
  cargo: string,
  weightTons: number,
  vehicleType: string,
  pickupDate: Timestamp,
  estimatedDelivery: Timestamp,
  totalCost: number,
  platformFee: number,
  status: 'searching' | 'confirmed' | 'in_transit' | 'delivered' | 'cancelled',
  driverName: string | null,
  driverPhone: string | null,
  vehiclePlate: string | null,
  trackingPercent: number,
  createdAt: Timestamp,
  updatedAt: Timestamp,
}

═══════════════════════════════════════════════════════════════════════════════
  COLLECTION: transporters/{uid}   — transporter profiles
═══════════════════════════════════════════════════════════════════════════════
{
  uid: string,
  name: string,
  phone: string,
  transporterType: 'individual' | 'fleet',
  vehicleTypes: string[],
  licenseNumber: string,
  rcNumber: string,
  operatingRoutes: string[],
  isVerified: boolean,
  isAvailable: boolean,
  totalTrips: number,
  rating: number,
  createdAt: Timestamp,
}

═══════════════════════════════════════════════════════════════════════════════
  COLLECTION: reviews/{reviewId}
═══════════════════════════════════════════════════════════════════════════════
{
  reviewId: string,
  reviewerId: string,
  reviewerName: string,
  revieweeId: string,
  orderId: string | null,
  bookingId: string | null,
  section: 'crops' | 'transport' | 'livestock',
  stars: number,                  // 1-5
  tags: string[],
  comment: string,
  createdAt: Timestamp,
}

═══════════════════════════════════════════════════════════════════════════════
  COLLECTION: disputes/{disputeId}
═══════════════════════════════════════════════════════════════════════════════
{
  disputeId: string,
  caseId: string,                 // e.g. "DIS-20250110-1234"
  raisedBy: string,               // uid
  againstUserId: string,
  orderId: string | null,
  bookingId: string | null,
  issueType: string,
  description: string,
  evidenceUrls: string[],
  status: 'open' | 'investigating' | 'resolved' | 'closed',
  resolution: string | null,
  refundAmount: number | null,
  timeline: {
    event: string,
    date: Timestamp,
    actor: string,
  }[],
  createdAt: Timestamp,
  updatedAt: Timestamp,
}

═══════════════════════════════════════════════════════════════════════════════
  COLLECTION: mandiPrices/{priceId}
═══════════════════════════════════════════════════════════════════════════════
{
  priceId: string,
  crop: string,
  mandi: string,
  state: string,
  minPrice: number,
  maxPrice: number,
  modalPrice: number,
  unit: string,
  date: Timestamp,
  source: string,                 // 'agmarknet' | 'manual'
}

═══════════════════════════════════════════════════════════════════════════════
  COLLECTION: storages/{storageId}
═══════════════════════════════════════════════════════════════════════════════
{
  storageId: string,
  ownerId: string,
  name: string,
  location: string,
  state: string,
  district: string,
  totalCapacityTons: number,
  availableCapacityTons: number,
  pricePerKgPerMonth: number,
  features: string[],
  isVerified: boolean,
  rating: number,
  images: string[],
  contact: string,
  createdAt: Timestamp,
}

═══════════════════════════════════════════════════════════════════════════════
  COLLECTION: storageInventory/{inventoryId}
═══════════════════════════════════════════════════════════════════════════════
{
  inventoryId: string,
  farmerId: string,
  storageId: string,
  storageName: string,
  crop: string,
  quantityTons: number,
  storedDate: Timestamp,
  expiresDate: Timestamp,
  pricePerKgPerMonth: number,
  status: 'active' | 'expired' | 'withdrawn',
}

═══════════════════════════════════════════════════════════════════════════════
  COLLECTION: groupPools/{poolId}   — group selling
═══════════════════════════════════════════════════════════════════════════════
{
  poolId: string,
  organizerId: string,
  crop: string,
  targetQtyTons: number,
  currentQtyTons: number,
  pricePerKg: number,
  buyerName: string,
  closingDate: Timestamp,
  status: 'open' | 'full' | 'completed',
  memberCount: number,
  members: { uid: string, qty: number, joinedAt: Timestamp }[],
}

═══════════════════════════════════════════════════════════════════════════════
  COLLECTION: exportDocs/{docId}
═══════════════════════════════════════════════════════════════════════════════
{
  docId: string,
  farmerId: string,
  docType: string,               // phyto | cert | packing | invoice | customs | apeda
  crop: string,
  quantity: string,
  destination: string,
  buyerName: string,
  status: 'submitted' | 'under_review' | 'approved' | 'rejected',
  docUrl: string | null,
  validity: string | null,
  appliedDate: Timestamp,
  approvedDate: Timestamp | null,
}

═══════════════════════════════════════════════════════════════════════════════
  COLLECTION: dairyLogs/{logId}
═══════════════════════════════════════════════════════════════════════════════
{
  logId: string,
  farmerId: string,
  date: Timestamp,
  amLiters: number,
  pmLiters: number,
  fatPercent: number,
  snfPercent: number,
  ratePerLiter: number,
  totalEarnings: number,
}

═══════════════════════════════════════════════════════════════════════════════
  COLLECTION: animals/{animalId}
═══════════════════════════════════════════════════════════════════════════════
{
  animalId: string,
  farmerId: string,
  name: string,
  species: string,               // cow | buffalo | goat | sheep
  breed: string,
  age: string,
  isPregnant: boolean,
  gestationDays: number | null,
  lastHeatDate: Timestamp | null,
  nextHeatDate: Timestamp | null,
  lastAIDate: Timestamp | null,
  vaccinations: { name: string, date: Timestamp, nextDue: Timestamp }[],
  healthCard: string | null,     // Storage URL
}

═══════════════════════════════════════════════════════════════════════════════
  COLLECTION: vendorProfiles/{uid}
═══════════════════════════════════════════════════════════════════════════════
{
  uid: string,
  companyName: string,
  gstNumber: string,
  businessType: string,
  categories: string[],
  monthlySpend: number,
  totalOrders: number,
  activeSuppliers: number,
  pendingInvoices: number,
  creditLimit: number,
  creditUsed: number,
  createdAt: Timestamp,
}

═══════════════════════════════════════════════════════════════════════════════
  COLLECTION: earningsLedger/{entryId}
═══════════════════════════════════════════════════════════════════════════════
{
  entryId: string,
  userId: string,
  orderId: string | null,
  bookingId: string | null,
  type: 'sale' | 'transport' | 'dairy' | 'storage' | 'referral',
  grossAmount: number,
  platformFee: number,
  netAmount: number,
  status: 'pending' | 'paid',
  paidAt: Timestamp | null,
  month: string,                 // "2025-01" for easy period queries
  createdAt: Timestamp,
}
*/

export const COLLECTIONS = {
  USERS: 'users',
  LISTINGS: 'listings',
  REQUESTS: 'requests',
  MATCHES: 'matches',
  ORDERS: 'orders',
  CONTRACTS: 'contracts',
  TRANSPORT_BOOKINGS: 'transportBookings',
  TRANSPORTERS: 'transporters',
  REVIEWS: 'reviews',
  DISPUTES: 'disputes',
  MANDI_PRICES: 'mandiPrices',
  STORAGES: 'storages',
  STORAGE_INVENTORY: 'storageInventory',
  GROUP_POOLS: 'groupPools',
  EXPORT_DOCS: 'exportDocs',
  DAIRY_LOGS: 'dairyLogs',
  ANIMALS: 'animals',
  VENDOR_PROFILES: 'vendorProfiles',
  EARNINGS_LEDGER: 'earningsLedger',
};

export const USER_TYPES = {
  FARMER: 'farmer',
  BUYER: 'buyer',
  VENDOR: 'vendor',
  TRANSPORTER: 'transporter',
  VETERINARIAN: 'veterinarian',
};

export const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  IN_TRANSIT: 'in_transit',
  DELIVERED: 'delivered',
  DISPUTED: 'disputed',
  CANCELLED: 'cancelled',
};

export const LISTING_STATUS = {
  ACTIVE: 'active',
  PAUSED: 'paused',
  SOLD: 'sold',
  EXPIRED: 'expired',
};
