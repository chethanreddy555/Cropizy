import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated,
  FlatList, ActivityIndicator, Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
  collection, query, where, orderBy, limit, getDocs,
} from 'firebase/firestore';
import { db } from '../../firebase/config';
import { COLLECTIONS } from '../../firebase/schema';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';
import { formatINR, getMatchLabel } from '../../utils/formatters';

function MatchCard({ item, onPress }) {
  const score = item.matchScore || 0;
  const barWidth = `${score}%`;
  const label = getMatchLabel(score);

  const scoreColor = score >= 80 ? COLORS.success : score >= 60 ? COLORS.gold : COLORS.warning;

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(item)} activeOpacity={0.88}>
      <View style={styles.cardTop}>
        {item.images?.[0] ? (
          <Image source={{ uri: item.images[0] }} style={styles.matchImg} />
        ) : (
          <View style={[styles.matchImgPlaceholder]}>
            <Text style={{ fontSize: 22 }}>{item.section === 'livestock' ? '🐄' : '🌾'}</Text>
          </View>
        )}
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.cardSub}>{item.category} · {item.availableQty} {item.unit}</Text>
          <Text style={styles.cardPrice}>{formatINR(item.pricePerUnit)}/{item.unit}</Text>
        </View>
      </View>

      {/* Match score bar */}
      <View style={styles.scoreSection}>
        <View style={styles.scoreRow}>
          <Text style={styles.scoreLabel}>{label}</Text>
          <Text style={[styles.scoreNum, { color: scoreColor }]}>{score}% match</Text>
        </View>
        <View style={styles.scoreBarBg}>
          <View style={[styles.scoreBarFill, { width: barWidth, backgroundColor: scoreColor }]} />
        </View>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.cardLocation}>
          <Ionicons name="location-outline" size={11} color={COLORS.textLight} />
          {' '}{item.district}, {item.state}
        </Text>
        <TouchableOpacity style={styles.contactBtn} onPress={() => onPress(item)}>
          <Text style={styles.contactBtnText}>View</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

export default function MatchesScreen() {
  const navigation = useNavigation();
  const { userProfile } = useAuth();

  const [matches, setMatches] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!userProfile?.uid) return;
    const fetchMatches = async () => {
      setIsLoading(true);
      try {
        // Fetch matches from the matches subcollection for this user
        const q = query(
          collection(db, COLLECTIONS.USERS, userProfile.uid, 'matches'),
          orderBy('matchScore', 'desc'),
          limit(30)
        );
        const snap = await getDocs(q);
        const ids = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setMatches(ids);
      } catch (err) {
        console.error('fetchMatches error:', err);
        setMatches([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMatches();
  }, [userProfile?.uid]);

  const handlePress = useCallback((item) => {
    navigation.navigate('CropDetail', { listingId: item.listingId || item.id });
  }, [navigation]);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.primary} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Smart Matches</Text>
          <Text style={styles.headerSub}>Based on your activity & preferences</Text>
        </View>
      </View>

      {isLoading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 48 }} />
      ) : matches.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="git-compare-outline" size={52} color={COLORS.textFaint} />
          <Text style={styles.emptyTitle}>No Matches Yet</Text>
          <Text style={styles.emptyText}>
            Post a listing or request to get smart buyer/seller matches
          </Text>
          <TouchableOpacity
            style={styles.postBtn}
            onPress={() => navigation.navigate('CreateListing')}
          >
            <Text style={styles.postBtnText}>Post a Listing</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={matches}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <MatchCard item={item} onPress={handlePress} />}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListFooterComponent={<View style={{ height: 24 }} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingTop: 52, paddingHorizontal: 16, paddingBottom: 14,
    backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 17, fontFamily: FONTS.bold, color: COLORS.textDark },
  headerSub: { fontSize: 12, fontFamily: FONTS.regular, color: COLORS.textLight },
  list: { padding: 16 },
  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14,
    ...SHADOW.sm, borderWidth: 1, borderColor: COLORS.border,
  },
  cardTop: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  matchImg: { width: 72, height: 72, borderRadius: RADIUS.md },
  matchImgPlaceholder: {
    width: 72, height: 72, borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryFaint, alignItems: 'center', justifyContent: 'center',
  },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 15, fontFamily: FONTS.semiBold, color: COLORS.textDark, lineHeight: 21 },
  cardSub: { fontSize: 12, fontFamily: FONTS.regular, color: COLORS.textLight, marginTop: 2 },
  cardPrice: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.primary, marginTop: 4 },
  scoreSection: { marginBottom: 10 },
  scoreRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  scoreLabel: { fontSize: 12, fontFamily: FONTS.medium, color: COLORS.textMid },
  scoreNum: { fontSize: 12, fontFamily: FONTS.bold },
  scoreBarBg: { height: 6, backgroundColor: COLORS.border, borderRadius: 3, overflow: 'hidden' },
  scoreBarFill: { height: 6, borderRadius: 3 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardLocation: { fontSize: 12, color: COLORS.textLight, fontFamily: FONTS.regular },
  contactBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 6, borderRadius: RADIUS.md },
  contactBtnText: { color: '#fff', fontFamily: FONTS.semiBold, fontSize: 13 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  emptyTitle: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.textDark, marginTop: 16 },
  emptyText: { fontSize: 14, fontFamily: FONTS.regular, color: COLORS.textLight, textAlign: 'center', marginTop: 8, marginBottom: 20 },
  postBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: RADIUS.md },
  postBtnText: { color: '#fff', fontFamily: FONTS.semiBold, fontSize: 15 },
});
