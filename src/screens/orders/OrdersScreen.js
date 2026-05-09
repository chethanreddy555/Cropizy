import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

const STEPS = ['Requested','Matched','Confirmed','In Transit','Delivered'];

const ORDERS = [
  { id:'1', emoji:'🌽', name:'Maize — 1000 kg',  seller:'Ramesh Patil', total:'₹17,500', step:2, type:'crop'      },
  { id:'2', emoji:'🐄', name:'Gir Cow × 1',      seller:'Dinesh Patel', total:'₹65,000', step:1, type:'livestock'  },
  { id:'3', emoji:'🌾', name:'Basmati Rice 500kg',seller:'Suresh Kumar', total:'₹22,500', step:4, type:'crop'      },
];

const STATUS_COLOR = ['#94A3B8','#F59E0B','#3B82F6','#8B5CF6','#16A34A'];
const STATUS_LABEL  = ['Requested','Matched','Confirmed','In Transit','Delivered'];

export default function OrdersScreen() {
  const [tab, setTab] = useState('active');

  const renderOrder = ({ item }) => {
    const stepColor = STATUS_COLOR[item.step];
    const stepLabel = STATUS_LABEL[item.step];
    return (
      <TouchableOpacity style={styles.card} activeOpacity={0.88}>
        {/* Header */}
        <View style={styles.cardHead}>
          <View style={[
            styles.emojiBox,
            { backgroundColor: item.type === 'crop' ? COLORS.cropBg : COLORS.livestockBg }
          ]}>
            <Text style={styles.emoji}>{item.emoji}</Text>
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardName}>{item.name}</Text>
            <Text style={styles.cardSeller}>Seller: {item.seller}</Text>
          </View>
          <View>
            <Text style={styles.cardTotal}>{item.total}</Text>
            <View style={[styles.statusDot, { backgroundColor: stepColor + '22', borderColor: stepColor }]}>
              <Text style={[styles.statusText, { color: stepColor }]}>{stepLabel}</Text>
            </View>
          </View>
        </View>

        {/* Progress bar */}
        <View style={styles.progressWrap}>
          {STEPS.map((s, i) => (
            <React.Fragment key={i}>
              <View style={styles.stepCol}>
                <View style={[
                  styles.stepCircle,
                  i < item.step  && styles.stepDone,
                  i === item.step && styles.stepActive,
                ]}>
                  {i < item.step
                    ? <Text style={styles.stepCheck}>✓</Text>
                    : <Text style={[styles.stepNum, i === item.step && styles.stepNumActive]}>{i + 1}</Text>
                  }
                </View>
                <Text style={[styles.stepLabel, i <= item.step && styles.stepLabelActive]} numberOfLines={1}>
                  {s}
                </Text>
              </View>
              {i < STEPS.length - 1 && (
                <View style={[styles.stepLine, i < item.step && styles.stepLineDone]} />
              )}
            </React.Fragment>
          ))}
        </View>

        {/* Footer */}
        <View style={styles.cardFoot}>
          <TouchableOpacity style={styles.viewBtn}>
            <Text style={styles.viewBtnText}>View Details</Text>
          </TouchableOpacity>
          {item.step < 4 && (
            <TouchableOpacity style={styles.trackBtn}>
              <Text style={styles.trackBtnText}>📍 Track</Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Orders</Text>
        <View style={styles.tabs}>
          {['active','completed'].map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.tab, tab === t && styles.tabActive]}
              onPress={() => setTab(t)}
            >
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
                {t === 'active' ? '🕐 Active' : '✅ Completed'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={ORDERS}
        keyExtractor={(item) => item.id}
        renderItem={renderOrder}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: COLORS.bg },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 52, paddingHorizontal: 20, paddingBottom: 16,
  },
  headerTitle:  { fontSize: FONTS.xxl, fontWeight: '800', color: '#fff', marginBottom: 14 },
  tabs: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: RADIUS.full, padding: 3 },
  tab: { flex: 1, paddingVertical: 8, borderRadius: RADIUS.full, alignItems: 'center' },
  tabActive:    { backgroundColor: '#fff' },
  tabText:      { fontSize: FONTS.sm, fontWeight: '700', color: 'rgba(255,255,255,0.7)' },
  tabTextActive:{ color: COLORS.primary },
  list:         { padding: 16, paddingBottom: 100 },

  // Card
  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    padding: 16, marginBottom: 14,
    ...SHADOW.sm, borderWidth: 1, borderColor: COLORS.border,
  },
  cardHead:     { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16 },
  emojiBox: {
    width: 48, height: 48, borderRadius: RADIUS.md,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  emoji:        { fontSize: 26 },
  cardInfo:     { flex: 1 },
  cardName:     { fontSize: FONTS.md, fontWeight: '800', color: COLORS.textDark },
  cardSeller:   { fontSize: FONTS.xs, color: COLORS.textLight, marginTop: 3 },
  cardTotal:    { fontSize: FONTS.md, fontWeight: '800', color: COLORS.primary, textAlign: 'right' },
  statusDot: {
    borderRadius: RADIUS.full, paddingHorizontal: 8, paddingVertical: 3,
    borderWidth: 1, marginTop: 4,
  },
  statusText:   { fontSize: 10, fontWeight: '700' },

  // Progress
  progressWrap: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 },
  stepCol:      { alignItems: 'center', width: 52 },
  stepCircle: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: COLORS.bg, borderWidth: 2,
    borderColor: COLORS.borderMid, alignItems: 'center', justifyContent: 'center',
    marginBottom: 4,
  },
  stepDone:     { backgroundColor: COLORS.success, borderColor: COLORS.success },
  stepActive: {
    backgroundColor: COLORS.primary, borderColor: COLORS.primary,
    width: 32, height: 32, borderRadius: 16,
  },
  stepCheck:    { color: '#fff', fontSize: 12, fontWeight: '800' },
  stepNum:      { fontSize: 11, fontWeight: '700', color: COLORS.textLight },
  stepNumActive:{ color: '#fff' },
  stepLabel:    { fontSize: 9, color: COLORS.textFaint, textAlign: 'center', fontWeight: '600' },
  stepLabelActive:{ color: COLORS.textMid },
  stepLine: {
    flex: 1, height: 2, backgroundColor: COLORS.border, marginTop: 14,
  },
  stepLineDone: { backgroundColor: COLORS.success },

  // Footer
  cardFoot:     { flexDirection: 'row', gap: 10, paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.border },
  viewBtn: {
    flex: 1, paddingVertical: 10, borderRadius: RADIUS.md,
    borderWidth: 1.5, borderColor: COLORS.primary, alignItems: 'center',
  },
  viewBtnText:  { color: COLORS.primary, fontSize: FONTS.sm, fontWeight: '700' },
  trackBtn: {
    flex: 1, paddingVertical: 10, borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary, alignItems: 'center',
  },
  trackBtnText: { color: '#fff', fontSize: FONTS.sm, fontWeight: '700' },
});
