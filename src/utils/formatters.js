// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — Utility Functions
// ──────────────────────────────────────────────────────────────────────────────

/* ─── Currency ──────────────────────────────────────────────────────────────── */
export function formatINR(amount, compact = false) {
  if (compact && amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (compact && amount >= 1000)   return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

/* ─── Weight ────────────────────────────────────────────────────────────────── */
export function formatWeight(kg) {
  if (kg >= 1000) return `${(kg / 1000).toFixed(1)} Ton`;
  if (kg >= 100)  return `${kg} kg`;
  return `${kg} kg`;
}

/* ─── Date / Time ───────────────────────────────────────────────────────────── */
export function formatDate(timestamp, short = false) {
  if (!timestamp) return '—';
  const d = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
  if (short) {
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  }
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatRelativeTime(timestamp) {
  if (!timestamp) return '';
  const d   = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
  const now = new Date();
  const diff = Math.floor((now - d) / 1000); // seconds

  if (diff < 60)   return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export function formatTimeRemaining(timestamp) {
  if (!timestamp) return '';
  const d   = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
  const now = new Date();
  const diff = Math.floor((d - now) / 1000); // seconds remaining

  if (diff < 0)    return 'Expired';
  if (diff < 3600) return `${Math.floor(diff / 60)}m left`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h left`;
  return `${Math.floor(diff / 86400)}d left`;
}

/* ─── Phone ─────────────────────────────────────────────────────────────────── */
export function formatPhone(phone) {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return phone;
}

export function normalizePhone(phone) {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `+91${digits}`;
  if (digits.startsWith('91') && digits.length === 12) return `+${digits}`;
  return phone;
}

/* ─── Rating ────────────────────────────────────────────────────────────────── */
export function formatRating(rating, total) {
  if (!rating || !total) return 'No reviews';
  return `${Number(rating).toFixed(1)} ⭐ (${total})`;
}

/* ─── Match score ───────────────────────────────────────────────────────────── */
export function getMatchLabel(score) {
  if (score >= 90) return { label: '🎯 Perfect Match', color: '#065F46' };
  if (score >= 70) return { label: '✅ Good Match',    color: '#1A6B3C' };
  if (score >= 50) return { label: '🤝 Possible Match', color: '#D97706' };
  return              { label: '📋 Low Match',        color: '#6B7280' };
}

/* ─── Status colors ─────────────────────────────────────────────────────────── */
export function getStatusStyle(status) {
  const map = {
    active:        { bg: '#D1FAE5', text: '#065F46' },
    confirmed:     { bg: '#D1FAE5', text: '#065F46' },
    delivered:     { bg: '#D1FAE5', text: '#065F46' },
    approved:      { bg: '#D1FAE5', text: '#065F46' },
    paid:          { bg: '#D1FAE5', text: '#065F46' },
    pending:       { bg: '#FEF3C7', text: '#92400E' },
    under_review:  { bg: '#FEF3C7', text: '#92400E' },
    searching:     { bg: '#FEF3C7', text: '#92400E' },
    in_transit:    { bg: '#DBEAFE', text: '#1E40AF' },
    investigating: { bg: '#DBEAFE', text: '#1E40AF' },
    paused:        { bg: '#F3F4F6', text: '#374151' },
    expired:       { bg: '#F3F4F6', text: '#6B7280' },
    cancelled:     { bg: '#FEE2E2', text: '#991B1B' },
    disputed:      { bg: '#FEE2E2', text: '#991B1B' },
    open:          { bg: '#FEE2E2', text: '#991B1B' },
    rejected:      { bg: '#FEE2E2', text: '#991B1B' },
  };
  return map[status] || { bg: '#F3F4F6', text: '#374151' };
}

/* ─── Initials avatar ───────────────────────────────────────────────────────── */
export function getInitials(name) {
  if (!name) return '?';
  return name.trim().split(' ')
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase())
    .join('');
}

/* ─── Validation ────────────────────────────────────────────────────────────── */
export function isValidPhone(phone) {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 10 || (digits.length === 12 && digits.startsWith('91'));
}

export function isValidOTP(otp) {
  return /^\d{6}$/.test(otp);
}

/* ─── Crop section colors ───────────────────────────────────────────────────── */
export function getSectionColor(section) {
  const map = {
    crops:     { primary: '#1A6B3C', gradient: ['#0F4C25', '#1A6B3C'] },
    livestock: { primary: '#D97706', gradient: ['#7C3A00', '#D97706'] },
    organic:   { primary: '#92400E', gradient: ['#4A1D00', '#92400E'] },
    vendor:    { primary: '#4338CA', gradient: ['#1E1B4B', '#4338CA'] },
    transport: { primary: '#2563EB', gradient: ['#1E3A5F', '#2563EB'] },
  };
  return map[section] || map.crops;
}
