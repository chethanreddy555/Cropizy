// ──────────────────────────────────────────────────────────────────────────────
//  CROPIZY — CropDetailScreen (Firebase-wired)
// ──────────────────────────────────────────────────────────────────────────────

import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, Dimensions, Image, ActivityIndicator, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useListing } from '../../hooks/useListings';
import { useAuth } from '../../context/AuthContext';
import { getUserReviews } from '../../firebase/services/reviewService';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

const { width } = Dimensions.get('window');

export default function CropDetailScreen() {
  const navigation  = useNavigation();
  const route       = useRoute();
  const { user, userProfile } = useAuth();
  const listingId   = route.params?.listingId;

  const { listing, isLoading, error } = useListing(listingId);
  const [reviews, setReviews]         = useState([]);
  const [activePhoto, setActivePhoto] = useState(0);
  const [wishlist, setWishlist]       = useState(false);
  const heartScale = useRef(new Animated.Value(1)).current;

  // Increment view count once
  useEffect(() => {
    if (!listingId) return;
    updateDoc(doc(db, 'listings', listingId), { viewCount: increment(1) }).catch(() => {});
  }, [listingId]);

  // Load reviews for the seller
  useEffect(() => {
    if (!listing?.sellerId) return;
    getUserReviews(listing.sellerId).then(r => {
      if (r.success) setReviews(r.reviews?.slice(0, 4) || []);
    });
  }, [listing?.sellerId]);

  const toggleWishlist = () => {
    Animated.sequence([
      Animated.spring(heartScale, { toValue: 1.4, useNativeDriver: true }),
      Animated.spring(heartScale, { toValue: 1, useNativeDriver: true }),
    ]).start();
    setWishlist(v => !v);
  };

  const handleOrder = () => {
    if (!user) { Alert.alert('Login required', 'Please login to place an order.'); return; }
    if (listing?.sellerId === user.uid) { Alert.alert('Own listing', 'You cannot order your own listing.'); return; }
    navigation.navigate('CreateOrder', { listing });
  };

  const handleChat = () => {
    if (!user) { Alert.alert('Login required'); return; }
    navigation.navigate('Chat', { otherUserId: listing?.sellerId, otherUserName: listing?.sellerName });
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ marginTop: 12, color: COLORS.textLight }}>Loading...</Text>
      </View>
    );
  }

  if (error || !listing) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errText}>Listing not found or unavailable.</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={() => navigation.goBack()}>
          <Text style={{ color: '#fff', fontFamily: FONTS.bold }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const photos = listing.images?.length > 0 ? listing.images : null;

  return (
    <View style={styles.root}>
      {/* ── Header Photo Carousel ── */}
      <View style={styles.photoBox}>
        {photos ? (
          <Image
            source={{ uri: photos[activePhoto] }}
            style={styles.photoImg}
            resizeMode="cover"
          />
        ) : (
          <LinearGradient colors={[COLORS.primaryDark, COLORS.primary]} style={styles.photoGrad}>
            <Text style={styles.photoEmoji}>🌾</Text>
          </LinearGradient>
        )}
        {/* Dot indicators */}
        {photos && photos.length > 1 && (
          <View style={styles.dotRow}>
            {photos.map((_, i) => (
              <TouchableOpacity key={i} onPress={() => setActivePhoto(i)}>
                <View style={[styles.dot, i === activePhoto && styles.dotActive]} />
              </TouchableOpacity>
            ))}
          </View>
        )}
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={20} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.wishBtn} onPress={toggleWishlist}>
          <Animated.View style={{ transform: [{ scale: heartScale }] }}>
            <Ionicons name={wishlist ? 'heart' : 'heart-outline'} size={22} color={wishlist ? '#ef4444' : '#fff'} />
          </Animated.View>
        </TouchableOpacity>
        {listing.isBoosted && (
          <View style={styles.gradeBadge}>
            <Text style={styles.gradeText}>⚡ Boosted</Text>
          </View>
        )}
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* ── Title Block ── */}
        <View style={styles.titleBlock}>
          <View style={styles.titleRow}>
            <Text style={styles.cropName}>{listing.title}</Text>
            {listing.isOrganic && (
              <View style={styles.verBadge}>
                <Text style={styles.verText}>🌿 Organic</Text>
              </View>
            )}
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaItem}>📍 {listing.sellerState || 'India'}</Text>
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.metaItem}>{listing.category}</Text>
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.metaItem}>📦 {listing.availableQty} {listing.unit}</Text>
          </View>
          {listing.certifications?.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.badgeScroll}>
              {listing.certifications.map((b, i) => (
                <View key={i} style={styles.badgePill}>
                  <Text style={styles.badgePillText}>✅ {b}</Text>
                </View>
              ))}
            </ScrollView>
          )}
        </View>

        {/* ── Price Card ── */}
        <LinearGradient colors={[COLORS.primaryDark, COLORS.primary]} style={styles.priceCard}>
          <View>
            <Text style={styles.priceLabel}>Price</Text>
            <Text style={styles.priceValue}>
              ₹{listing.pricePerUnit}
              <Text style={styles.priceUnit}>/{listing.unit}</Text>
            </Text>
          </View>
          <View style={styles.priceDivider} />
          <View>
            <Text style={styles.priceLabel}>Min Order</Text>
            <Text style={styles.priceValue2}>{listing.minOrderQty} {listing.unit}</Text>
          </View>
          <View style={styles.priceDivider} />
          <View>
            <Text style={styles.priceLabel}>Available</Text>
            <Text style={styles.priceValue2}>{listing.availableQty} {listing.unit}</Text>
          </View>
        </LinearGradient>

        {/* ── Quality Metrics ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Product Details</Text>
          <View style={styles.qualityGrid}>
            {[
              { label: 'Section', val: listing.section || '—', icon: '📂' },
              { label: 'Category', val: listing.category || '—', icon: '📦' },
              { label: 'Unit', val: listing.unit || '—', icon: '⚖️' },
              { label: 'Views', val: String(listing.viewCount || 0), icon: '👁️' },
            ].map((q, i) => (
              <View key={i} style={styles.qualityCard}>
                <Text style={styles.qualityIcon}>{q.icon}</Text>
                <Text style={styles.qualityVal}>{q.val}</Text>
                <Text style={styles.qualityLabel}>{q.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Description ── */}
        {!!listing.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About this Listing</Text>
            <Text style={styles.description}>{listing.description}</Text>
          </View>
        )}

        {/* ── Seller Card ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Seller</Text>
          <View style={styles.sellerCard}>
            <View style={styles.sellerAvatarBox}>
              <Text style={styles.sellerAvatarEmoji}>👨‍🌾</Text>
            </View>
            <View style={styles.sellerInfo}>
              <Text style={styles.sellerName}>{listing.sellerName}</Text>
              <Text style={styles.sellerLoc}>📍 {listing.sellerState}</Text>
            </View>
            <TouchableOpacity style={styles.callBtn} onPress={handleChat}>
              <Text style={styles.callBtnText}>💬 Chat</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Reviews ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Buyer Reviews ({reviews.length})</Text>
          {reviews.length === 0 ? (
            <Text style={styles.emptyText}>No reviews yet for this seller.</Text>
          ) : reviews.map((r, i) => (
            <View key={i} style={styles.reviewCard}>
              <View style={styles.reviewHeader}>
                <Text style={styles.reviewName}>{r.reviewerName || 'Buyer'}</Text>
                <Text style={styles.reviewDate}>
                  {r.createdAt?.toDate?.()?.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) || ''}
                </Text>
              </View>
              <Text style={styles.reviewStars}>{'⭐'.repeat(Math.round(r.rating || 0))}</Text>
              {!!r.comment && <Text style={styles.reviewText}>{r.comment}</Text>}
            </View>
          ))}
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* ── Bottom CTA ── */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.chatBtn} onPress={handleChat}>
          <Text style={styles.chatBtnText}>💬 Chat</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.orderBtn} onPress={handleOrder} activeOpacity={0.88}>
          <LinearGradient colors={[COLORS.accent, '#C94D10']} style={styles.orderBtnGrad}>
            <Text style={styles.orderBtnText}>🛒 Place Order</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  errText: { fontSize: 16, color: COLORS.textMid, marginBottom: 16, textAlign: 'center' },
  retryBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: RADIUS.lg },
  photoBox: { width, height: 260, position: 'relative' },
  photoImg: { width: '100%', height: '100%' },
  photoGrad: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  photoEmoji: { fontSize: 90 },
  dotRow: { position: 'absolute', bottom: 12, alignSelf: 'center', flexDirection: 'row', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.4)' },
  dotActive: { backgroundColor: '#fff', width: 18 },
  backBtn: { position: 'absolute', top: 48, left: 16, backgroundColor: 'rgba(0,0,0,0.35)', borderRadius: RADIUS.full, width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  wishBtn: { position: 'absolute', top: 48, right: 16, backgroundColor: 'rgba(0,0,0,0.35)', borderRadius: RADIUS.full, width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  gradeBadge: { position: 'absolute', bottom: 12, left: 16, backgroundColor: COLORS.gold, borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  gradeText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 11 },
  scroll: { flex: 1 },
  titleBlock: { backgroundColor: '#fff', padding: 16, marginBottom: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cropName: { fontSize: 20, fontFamily: FONTS.bold, color: COLORS.textDark, flex: 1 },
  verBadge: { backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  verText: { color: COLORS.primary, fontSize: 11, fontFamily: FONTS.bold },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, flexWrap: 'wrap', gap: 4 },
  metaItem: { fontSize: 13, color: COLORS.textLight, fontFamily: FONTS.regular },
  metaDot: { color: COLORS.textFaint },
  badgeScroll: { marginTop: 10 },
  badgePill: { backgroundColor: COLORS.primaryFaint, borderRadius: RADIUS.full, paddingHorizontal: 12, paddingVertical: 5, marginRight: 8, borderWidth: 1, borderColor: COLORS.border },
  badgePillText: { fontSize: 11, color: COLORS.primary, fontFamily: FONTS.bold },
  priceCard: { flexDirection: 'row', marginHorizontal: 16, marginVertical: 10, borderRadius: RADIUS.lg, padding: 16, alignItems: 'center', justifyContent: 'space-around', ...SHADOW.md },
  priceLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 11, fontFamily: FONTS.medium, marginBottom: 2 },
  priceValue: { color: '#fff', fontSize: 22, fontFamily: FONTS.bold },
  priceUnit: { fontSize: 13, fontFamily: FONTS.medium },
  priceValue2: { color: '#fff', fontSize: 15, fontFamily: FONTS.bold },
  priceDivider: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.2)' },
  section: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 10, borderRadius: RADIUS.lg, padding: 16, ...SHADOW.sm },
  sectionTitle: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 12 },
  qualityGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  qualityCard: { width: (width - 72) / 2, backgroundColor: COLORS.bg, borderRadius: RADIUS.md, padding: 12, alignItems: 'center' },
  qualityIcon: { fontSize: 22, marginBottom: 4 },
  qualityVal: { fontSize: 14, fontFamily: FONTS.bold, color: COLORS.textDark },
  qualityLabel: { fontSize: 11, color: COLORS.textLight, fontFamily: FONTS.regular, marginTop: 2 },
  description: { fontSize: 14, color: COLORS.textMid, lineHeight: 22, fontFamily: FONTS.regular },
  sellerCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sellerAvatarBox: { width: 52, height: 52, borderRadius: RADIUS.full, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' },
  sellerAvatarEmoji: { fontSize: 26 },
  sellerInfo: { flex: 1 },
  sellerName: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.textDark },
  sellerLoc: { fontSize: 12, color: COLORS.textFaint, fontFamily: FONTS.regular, marginTop: 2 },
  callBtn: { backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 8 },
  callBtnText: { color: COLORS.primary, fontFamily: FONTS.bold, fontSize: 13 },
  reviewCard: { backgroundColor: COLORS.bg, borderRadius: RADIUS.md, padding: 12, marginBottom: 10 },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  reviewName: { fontSize: 13, fontFamily: FONTS.bold, color: COLORS.textDark },
  reviewDate: { fontSize: 11, color: COLORS.textFaint, fontFamily: FONTS.regular },
  reviewStars: { fontSize: 12, marginVertical: 4 },
  reviewText: { fontSize: 13, color: COLORS.textMid, fontFamily: FONTS.regular },
  emptyText: { fontSize: 13, color: COLORS.textFaint, fontFamily: FONTS.regular, textAlign: 'center', paddingVertical: 12 },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', flexDirection: 'row', padding: 16, gap: 12, borderTopWidth: 1, borderColor: COLORS.border, paddingBottom: 28 },
  chatBtn: { flex: 1, backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center', paddingVertical: 14 },
  chatBtnText: { color: COLORS.primary, fontFamily: FONTS.bold, fontSize: 15 },
  orderBtn: { flex: 2, borderRadius: RADIUS.lg, overflow: 'hidden' },
  orderBtnGrad: { alignItems: 'center', justifyContent: 'center', paddingVertical: 14 },
  orderBtnText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 15 },
});
