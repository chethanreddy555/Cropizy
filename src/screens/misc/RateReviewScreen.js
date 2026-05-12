import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { getPendingReviews, submitReview, getUserReviews } from '../../firebase/services/reviewService';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';
import { formatDate, formatRating } from '../../utils/formatters';

function StarRating({ value, onChange, size = 32, editable = true }) {
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {[1, 2, 3, 4, 5].map(star => (
        <TouchableOpacity
          key={star}
          onPress={() => editable && onChange?.(star)}
          disabled={!editable}
          activeOpacity={0.7}
        >
          <Ionicons
            name={star <= value ? 'star' : 'star-outline'}
            size={size}
            color={star <= value ? COLORS.gold : COLORS.textFaint}
          />
        </TouchableOpacity>
      ))}
    </View>
  );
}

function ReviewCard({ item }) {
  return (
    <View style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <Text style={styles.reviewFrom}>{item.reviewerName || 'User'}</Text>
        <Text style={styles.reviewDate}>{formatDate(item.createdAt?.toDate?.())}</Text>
      </View>
      <StarRating value={item.rating} editable={false} size={18} />
      {item.comment ? <Text style={styles.reviewComment}>{item.comment}</Text> : null}
    </View>
  );
}

export default function RateReviewScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { orderId } = route.params || {};
  const { userProfile } = useAuth();

  const [pendingReviews, setPendingReviews] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');

  // Review form state
  const [selectedPending, setSelectedPending] = useState(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!userProfile?.uid) return;
    const load = async () => {
      setIsLoading(true);
      try {
        const [pending, received] = await Promise.all([
          getPendingReviews(userProfile.uid),
          getUserReviews(userProfile.uid),
        ]);
        setPendingReviews(pending);
        setMyReviews(received);
        // Auto-select if orderId was passed
        if (orderId) {
          const match = pending.find(p => p.orderId === orderId);
          if (match) setSelectedPending(match);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [userProfile?.uid, orderId]);

  const handleSubmit = useCallback(async () => {
    if (!selectedPending) return;
    if (rating === 0) { Alert.alert('Select a rating'); return; }
    setSubmitting(true);
    try {
      await submitReview({
        orderId: selectedPending.orderId,
        revieweeId: selectedPending.revieweeId,
        rating,
        comment: comment.trim(),
      });
      Alert.alert('Review Submitted! ⭐', 'Thank you for your feedback.');
      setPendingReviews(prev => prev.filter(p => p.orderId !== selectedPending.orderId));
      setSelectedPending(null);
      setRating(0);
      setComment('');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSubmitting(false);
    }
  }, [selectedPending, rating, comment]);

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ratings & Reviews</Text>
        <View style={{ width: 30 }} />
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        {['pending', 'received'].map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === 'pending' ? `Pending (${pendingReviews.length})` : `My Reviews (${myReviews.length})`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 48 }} />
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
          {activeTab === 'pending' ? (
            pendingReviews.length === 0 ? (
              <View style={styles.empty}>
                <Ionicons name="star-outline" size={52} color={COLORS.textFaint} />
                <Text style={styles.emptyText}>No pending reviews</Text>
              </View>
            ) : (
              <>
                {pendingReviews.map(p => (
                  <TouchableOpacity
                    key={p.orderId}
                    style={[styles.pendingCard, selectedPending?.orderId === p.orderId && styles.pendingCardSelected]}
                    onPress={() => setSelectedPending(p)}
                  >
                    <Text style={styles.pendingTitle}>{p.listingTitle || 'Order'}</Text>
                    <Text style={styles.pendingFor}>Review: {p.revieweeName || 'Counterpart'}</Text>
                  </TouchableOpacity>
                ))}

                {selectedPending && (
                  <View style={styles.formCard}>
                    <Text style={styles.formTitle}>Rate {selectedPending.revieweeName || 'your counterpart'}</Text>
                    <StarRating value={rating} onChange={setRating} />
                    <TextInput
                      style={[styles.commentInput]}
                      value={comment}
                      onChangeText={setComment}
                      placeholder="Share your experience (optional)"
                      placeholderTextColor={COLORS.textFaint}
                      multiline
                      numberOfLines={3}
                    />
                    <TouchableOpacity
                      style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
                      onPress={handleSubmit}
                      disabled={submitting}
                    >
                      {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Submit Review</Text>}
                    </TouchableOpacity>
                  </View>
                )}
              </>
            )
          ) : (
            myReviews.length === 0 ? (
              <View style={styles.empty}>
                <Ionicons name="star-half-outline" size={52} color={COLORS.textFaint} />
                <Text style={styles.emptyText}>No reviews received yet</Text>
              </View>
            ) : (
              myReviews.map(r => <ReviewCard key={r.id} item={r} />)
            )
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 52, paddingHorizontal: 16, paddingBottom: 12,
    backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 17, fontFamily: FONTS.bold, color: COLORS.textDark },
  tabBar: { flexDirection: 'row', backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 13, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.primary },
  tabText: { fontSize: 14, fontFamily: FONTS.medium, color: COLORS.textLight },
  tabTextActive: { color: COLORS.primary, fontFamily: FONTS.semiBold },
  pendingCard: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14,
    marginBottom: 10, borderWidth: 1.5, borderColor: COLORS.border, ...SHADOW.sm,
  },
  pendingCardSelected: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryFaint },
  pendingTitle: { fontSize: 15, fontFamily: FONTS.semiBold, color: COLORS.textDark },
  pendingFor: { fontSize: 12, fontFamily: FONTS.regular, color: COLORS.textLight, marginTop: 3 },
  formCard: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16,
    marginTop: 4, ...SHADOW.sm, gap: 12,
  },
  formTitle: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.textDark },
  commentInput: {
    backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 10,
    fontSize: 14, fontFamily: FONTS.regular, color: COLORS.textDark,
    height: 80, textAlignVertical: 'top',
  },
  submitBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: 14, alignItems: 'center' },
  submitBtnText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 15 },
  reviewCard: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14,
    marginBottom: 10, ...SHADOW.sm, gap: 8,
  },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  reviewFrom: { fontSize: 14, fontFamily: FONTS.semiBold, color: COLORS.textDark },
  reviewDate: { fontSize: 12, fontFamily: FONTS.regular, color: COLORS.textFaint },
  reviewComment: { fontSize: 13, fontFamily: FONTS.regular, color: COLORS.textMid, lineHeight: 20, marginTop: 4 },
  empty: { alignItems: 'center', paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textLight },
});
