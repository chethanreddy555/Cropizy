import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated, Dimensions, Image, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useListing } from '../../hooks/useListings';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

const { width } = Dimensions.get('window');

export default function LivestockDetailScreen() {
  const navigation        = useNavigation();
  const route             = useRoute();
  const { user }          = useAuth();
  const listingId         = route.params?.listingId;
  const { listing, isLoading } = useListing(listingId);

  const [activePhoto, setActivePhoto] = useState(0);
  const [wishlist, setWishlist] = useState(false);
  const heartScale = useRef(new Animated.Value(1)).current;

  // Fallback to route.params.listing if passed directly
  const item = listing || route.params?.listing || {};
  const photos = item.images?.length > 0 ? item.images : null;

  const toggleWishlist = () => {
    Animated.sequence([
      Animated.spring(heartScale, { toValue: 1.4, useNativeDriver: true }),
      Animated.spring(heartScale, { toValue: 1, useNativeDriver: true }),
    ]).start();
    setWishlist(!wishlist);
  };

  const handleContact = () => {
    if (!user) { Alert.alert('Login required'); return; }
    navigation.navigate('Chat', { otherUserId: item.sellerId, otherUserName: item.sellerName });
  };

  const handleOrder = () => {
    if (!user) { Alert.alert('Login required'); return; }
    if (item.sellerId === user.uid) { Alert.alert('Own listing'); return; }
    navigation.navigate('CreateOrder', { listing: item });
  };

  return (
    <View style={styles.root}>
      {/* Photo Area */}
      <View style={styles.photoBox}>
        {photos ? (
          <Image source={{ uri: photos[activePhoto] }} style={styles.photoImg} resizeMode="cover" />
        ) : (
        <LinearGradient colors={['#7C3A00', '#D97706']} style={styles.photoGrad}>
          <Text style={styles.photoEmoji}>🐄</Text>
        </LinearGradient>
        )}
        <View style={styles.dotRow}>
          {(photos || []).map((_, i) => (
            <TouchableOpacity key={i} onPress={() => setActivePhoto(i)}>
              <View style={[styles.dot, i === activePhoto && styles.dotActive]} />
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.wishBtn} onPress={toggleWishlist}>
          <Animated.Text style={[styles.wishIcon, { transform: [{ scale: heartScale }] }]}>
            {wishlist ? '❤️' : '🤍'}
          </Animated.Text>
        </TouchableOpacity>
        {item.healthCard && (
          <View style={styles.healthBadge}>
            <Text style={styles.healthBadgeText}>🩺 Health Card</Text>
          </View>
        )}
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Title */}
        <View style={styles.titleBlock}>
          <View style={styles.titleRow}>
            <Text style={styles.animalName}>{item.title || item.name}</Text>
            {(item.vaccinated || item.isVaccinated) && <View style={styles.vacBadge}><Text style={styles.vacText}>💉 Vaccinated</Text></View>}
          </View>
          <View style={styles.metaRow}>
            <Text style={styles.metaItem}>📍 {item.sellerState || item.location || 'India'}</Text>
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.metaItem}>{item.category || item.breed || ''}</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tagScroll}>
            {(item.tags || item.certifications || []).map((t, i) => (
              <View key={i} style={styles.tagPill}>
                <Text style={styles.tagText}>✅ {t}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Price */}
        <LinearGradient colors={['#7C3A00', '#D97706']} style={styles.priceCard}>
          <View>
            <Text style={styles.priceLabel}>Asking Price</Text>
            <Text style={styles.priceValue}>₹{(item.pricePerUnit || item.price || 0).toLocaleString()}</Text>
            {item.negotiable && <Text style={styles.negotiable}>Negotiable 🤝</Text>}
          </View>
          <View style={styles.priceDivider} />
          <View>
            <Text style={styles.priceLabel}>Milk Yield</Text>
            <Text style={styles.priceValue2}>{item.milkYield || item.availableQty + ' ' + (item.unit || '')}</Text>
          </View>
          <View style={styles.priceDivider} />
          <View>
            <Text style={styles.priceLabel}>Unit</Text>
            <Text style={styles.priceValue2}>{item.unit || 'piece'}</Text>
          </View>
        </LinearGradient>

        {/* Animal Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Animal Details</Text>
          <View style={styles.detailGrid}>
            {[
              { label: 'Category', val: item.category || '—', icon: '🐄' },
              { label: 'Available', val: `${item.availableQty || '—'} ${item.unit || ''}`, icon: '📦' },
              { label: 'Min Order', val: `${item.minOrderQty || 1} ${item.unit || ''}`, icon: '🛒' },
              { label: 'Location', val: item.sellerState || '—', icon: '📍' },
            ].map((d, i) => (
              <View key={i} style={styles.detailCard}>
                <Text style={styles.detailIcon}>{d.icon}</Text>
                <Text style={styles.detailVal}>{d.val}</Text>
                <Text style={styles.detailLabel}>{d.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Health Card */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Vaccination History</Text>
            <View style={styles.hcBadge}><Text style={styles.hcBadgeText}>🩺 Verified</Text></View>
          </View>
          {(item.healthHistory || []).map((h, i) => (
            <View key={i} style={styles.vaccRow}>
              <View style={styles.vaccDot} />
              <View style={styles.vaccInfo}>
                <Text style={styles.vaccName}>{h.vaccine} Vaccine</Text>
                <Text style={styles.vaccDate}>{h.date}</Text>
              </View>
              <View style={styles.vaccStatus}>
                <Text style={styles.vaccStatusText}>✅ {h.status}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About this Animal</Text>
          <Text style={styles.description}>{item.description}</Text>
        </View>

        {/* Seller */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Seller</Text>
          <View style={styles.sellerCard}>
            <View style={styles.sellerAvatarBox}>
              <Text style={styles.sellerAvatarEmoji}>👨‍🌾</Text>
            </View>
            <View style={styles.sellerInfo}>
              <Text style={styles.sellerName}>{item.sellerName || item.seller}</Text>
              <Text style={styles.sellerLoc}>📍 {item.sellerState || item.location || 'India'}</Text>
            </View>
            <TouchableOpacity style={styles.callBtn}>
              <Text style={styles.callBtnText}>📞 Call</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Vet Support Banner */}
        <TouchableOpacity style={styles.vetBanner} onPress={() => navigation.navigate('VetSupport')}>
          <Text style={styles.vetBannerEmoji}>👨‍⚕️</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.vetBannerTitle}>Get Pre-Purchase Vet Check</Text>
            <Text style={styles.vetBannerSub}>Book a certified vet to inspect before buying</Text>
          </View>
          <Text style={styles.vetBannerArrow}>→</Text>
        </TouchableOpacity>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.chatBtn} onPress={handleContact}>
          <Text style={styles.chatBtnText}>💬 Chat</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.orderBtn} onPress={handleOrder}>
          <LinearGradient colors={[COLORS.accent, '#C94D10']} style={styles.orderBtnGrad}>
            <Text style={styles.orderBtnText}>🤝 Make Offer</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  photoBox: { width, height: 260, position: 'relative' },
  photoImg: { width: '100%', height: '100%' },
  photoGrad: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  photoEmoji: { fontSize: 90 },
  dotRow: { position: 'absolute', bottom: 12, alignSelf: 'center', flexDirection: 'row', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.4)' },
  dotActive: { backgroundColor: '#fff', width: 18 },
  backBtn: { position: 'absolute', top: 48, left: 16, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: RADIUS.full, width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  backIcon: { color: '#fff', fontSize: 18 },
  wishBtn: { position: 'absolute', top: 48, right: 16, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: RADIUS.full, width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  wishIcon: { fontSize: 18 },
  healthBadge: { position: 'absolute', bottom: 12, left: 16, backgroundColor: '#059669', borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  healthBadgeText: { color: '#fff', fontWeight: '800', fontSize: FONTS.xs },
  scroll: { flex: 1 },
  titleBlock: { backgroundColor: '#fff', padding: 16, marginBottom: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  animalName: { fontSize: FONTS.xl, fontWeight: '800', color: COLORS.textDark, flex: 1 },
  vacBadge: { backgroundColor: '#D1FAE5', borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  vacText: { color: '#059669', fontSize: FONTS.xs, fontWeight: '700' },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 6 },
  metaItem: { fontSize: FONTS.sm, color: COLORS.textLight },
  metaDot: { color: COLORS.textFaint },
  tagScroll: { marginTop: 10 },
  tagPill: { backgroundColor: '#FFF4E8', borderRadius: RADIUS.full, paddingHorizontal: 12, paddingVertical: 5, marginRight: 8, borderWidth: 1, borderColor: '#FFD4A8' },
  tagText: { fontSize: FONTS.xs, color: '#D97706', fontWeight: '700' },
  priceCard: { flexDirection: 'row', marginHorizontal: 16, marginVertical: 10, borderRadius: RADIUS.lg, padding: 16, alignItems: 'center', justifyContent: 'space-around', ...SHADOW.md },
  priceLabel: { color: 'rgba(255,255,255,0.7)', fontSize: FONTS.xs, fontWeight: '600', marginBottom: 2 },
  priceValue: { color: '#fff', fontSize: FONTS.xxl, fontWeight: '900' },
  negotiable: { color: 'rgba(255,255,255,0.8)', fontSize: FONTS.xs },
  priceValue2: { color: '#fff', fontSize: FONTS.md, fontWeight: '700' },
  priceDivider: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.2)' },
  section: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 10, borderRadius: RADIUS.lg, padding: 16, ...SHADOW.sm },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  sectionTitle: { fontSize: FONTS.md, fontWeight: '800', color: COLORS.textDark, marginBottom: 12 },
  detailGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  detailCard: { width: (width - 72) / 2, backgroundColor: COLORS.bg, borderRadius: RADIUS.md, padding: 12, alignItems: 'center' },
  detailIcon: { fontSize: 24, marginBottom: 4 },
  detailVal: { fontSize: FONTS.md, fontWeight: '800', color: COLORS.textDark },
  detailLabel: { fontSize: FONTS.xs, color: COLORS.textLight, marginTop: 2 },
  hcBadge: { backgroundColor: '#D1FAE5', borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  hcBadgeText: { color: '#059669', fontSize: FONTS.xs, fontWeight: '700' },
  vaccRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderColor: COLORS.border, gap: 12 },
  vaccDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#059669' },
  vaccInfo: { flex: 1 },
  vaccName: { fontSize: FONTS.sm, fontWeight: '700', color: COLORS.textDark },
  vaccDate: { fontSize: FONTS.xs, color: COLORS.textLight },
  vaccStatus: { backgroundColor: '#D1FAE5', borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  vaccStatusText: { color: '#059669', fontSize: FONTS.xs, fontWeight: '700' },
  description: { fontSize: FONTS.md, color: COLORS.textMid, lineHeight: 22 },
  sellerCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sellerAvatarBox: { width: 52, height: 52, borderRadius: RADIUS.full, backgroundColor: '#FFF4E8', alignItems: 'center', justifyContent: 'center' },
  sellerAvatarEmoji: { fontSize: 26 },
  sellerInfo: { flex: 1 },
  sellerName: { fontSize: FONTS.md, fontWeight: '800', color: COLORS.textDark },
  sellerRating: { fontSize: FONTS.sm, color: COLORS.textLight, marginTop: 2 },
  sellerLoc: { fontSize: FONTS.xs, color: COLORS.textFaint, marginTop: 2 },
  callBtn: { backgroundColor: '#FFF4E8', borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 8 },
  callBtnText: { color: '#D97706', fontWeight: '800', fontSize: FONTS.sm },
  vetBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#EFF6FF', marginHorizontal: 16, borderRadius: RADIUS.lg, padding: 16, gap: 12, marginBottom: 10, borderWidth: 1, borderColor: '#BFDBFE' },
  vetBannerEmoji: { fontSize: 28 },
  vetBannerTitle: { fontSize: FONTS.md, fontWeight: '800', color: '#1E40AF' },
  vetBannerSub: { fontSize: FONTS.xs, color: '#3B82F6', marginTop: 2 },
  vetBannerArrow: { fontSize: FONTS.lg, color: '#1E40AF', fontWeight: '900' },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', flexDirection: 'row', padding: 16, gap: 12, borderTopWidth: 1, borderColor: COLORS.border, paddingBottom: 28 },
  chatBtn: { flex: 1, backgroundColor: '#FFF4E8', borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center', paddingVertical: 14 },
  chatBtnText: { color: '#D97706', fontWeight: '800', fontSize: FONTS.md },
  orderBtn: { flex: 2, borderRadius: RADIUS.lg, overflow: 'hidden' },
  orderBtnGrad: { alignItems: 'center', justifyContent: 'center', paddingVertical: 14 },
  orderBtnText: { color: '#fff', fontWeight: '900', fontSize: FONTS.md },
});
