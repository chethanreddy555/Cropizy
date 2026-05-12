import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useEarnings } from '../../hooks/useEarnings';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';
import { formatINR, formatDate } from '../../utils/formatters';

const PERIODS = [
  { key: 'month', label: 'This Month' },
  { key: 'quarter', label: 'Quarter' },
  { key: 'year', label: 'This Year' },
];

const TYPE_COLORS = {
  sale: COLORS.success,
  transport: '#2563EB',
  service: '#7C3AED',
  refund: COLORS.error,
};

function TxRow({ item }) {
  const color = TYPE_COLORS[item.type] || COLORS.textMid;
  const isDebit = item.type === 'refund';
  return (
    <View style={styles.txRow}>
      <View style={[styles.txIcon, { backgroundColor: color + '18' }]}>
        <Ionicons
          name={isDebit ? 'arrow-up-outline' : 'arrow-down-outline'}
          size={18} color={color}
        />
      </View>
      <View style={styles.txBody}>
        <Text style={styles.txDesc} numberOfLines={1}>{item.description || item.type}</Text>
        <Text style={styles.txDate}>{formatDate(item.createdAt?.toDate?.())}</Text>
      </View>
      <Text style={[styles.txAmount, { color }]}>
        {isDebit ? '-' : '+'}{formatINR(item.amount)}
      </Text>
    </View>
  );
}

export default function EarningsScreen() {
  const navigation = useNavigation();
  const [period, setPeriod] = useState('month');
  const { summary, transactions, isLoading, monthlyData, bestMonth } = useEarnings(period);

  const totalNet = summary?.totalNet || 0;
  const totalGross = summary?.totalGross || 0;
  const totalFees = summary?.totalFees || 0;

  return (
    <ScrollView style={styles.root} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Earnings & Payouts</Text>
        <View style={{ width: 30 }} />
      </View>

      {/* Period tabs */}
      <View style={styles.periodRow}>
        {PERIODS.map(p => (
          <TouchableOpacity
            key={p.key}
            style={[styles.periodTab, period === p.key && styles.periodTabActive]}
            onPress={() => setPeriod(p.key)}
          >
            <Text style={[styles.periodText, period === p.key && styles.periodTextActive]}>{p.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        <>
          {/* Summary card */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Net Earnings</Text>
            <Text style={styles.summaryAmount}>{formatINR(totalNet)}</Text>

            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryItemVal}>{formatINR(totalGross)}</Text>
                <Text style={styles.summaryItemLabel}>Gross</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryItemVal, { color: COLORS.error }]}>{formatINR(totalFees)}</Text>
                <Text style={styles.summaryItemLabel}>Platform Fee (2%)</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryItemVal}>{formatINR(bestMonth?.net || 0)}</Text>
                <Text style={styles.summaryItemLabel}>Best Month</Text>
              </View>
            </View>
          </View>

          {/* Monthly bars */}
          {monthlyData?.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Monthly Trend</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.barChart}>
                  {monthlyData.map((m, i) => {
                    const max = Math.max(...monthlyData.map(x => x.net), 1);
                    const height = Math.max((m.net / max) * 80, 4);
                    return (
                      <View key={i} style={styles.barCol}>
                        <View style={[styles.bar, { height }]} />
                        <Text style={styles.barLabel}>{m.month}</Text>
                      </View>
                    );
                  })}
                </View>
              </ScrollView>
            </View>
          )}

          {/* Transactions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Transactions</Text>
            {transactions?.length === 0 ? (
              <Text style={styles.emptyText}>No transactions this {period}.</Text>
            ) : (
              <View style={styles.txList}>
                {transactions?.map(item => <TxRow key={item.id} item={item} />)}
              </View>
            )}
          </View>
        </>
      )}
      <View style={{ height: 32 }} />
    </ScrollView>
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
  periodRow: {
    flexDirection: 'row', backgroundColor: COLORS.white,
    marginHorizontal: 16, marginTop: 16, borderRadius: RADIUS.md,
    overflow: 'hidden', borderWidth: 1, borderColor: COLORS.border,
  },
  periodTab: { flex: 1, alignItems: 'center', paddingVertical: 10 },
  periodTabActive: { backgroundColor: COLORS.primary },
  periodText: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textLight },
  periodTextActive: { color: '#fff' },
  summaryCard: {
    backgroundColor: COLORS.primary, marginHorizontal: 16, marginTop: 16,
    borderRadius: RADIUS.xl, padding: 20, alignItems: 'center', ...SHADOW.md,
  },
  summaryLabel: { fontSize: 13, color: '#B8D4C0', fontFamily: FONTS.regular, marginBottom: 4 },
  summaryAmount: { fontSize: 34, fontFamily: FONTS.bold, color: '#fff', marginBottom: 16 },
  summaryRow: { flexDirection: 'row', width: '100%' },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryItemVal: { fontSize: 15, fontFamily: FONTS.bold, color: '#fff' },
  summaryItemLabel: { fontSize: 10, fontFamily: FONTS.regular, color: '#B8D4C0', marginTop: 2, textAlign: 'center' },
  summaryDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)' },
  section: { marginHorizontal: 16, marginTop: 20 },
  sectionTitle: { fontSize: 16, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 12 },
  barChart: { flexDirection: 'row', alignItems: 'flex-end', height: 100, gap: 10 },
  barCol: { alignItems: 'center', width: 36 },
  bar: { width: 20, backgroundColor: COLORS.primaryMid, borderRadius: 4, minHeight: 4 },
  barLabel: { fontSize: 9, color: COLORS.textLight, fontFamily: FONTS.regular, marginTop: 4 },
  txList: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, overflow: 'hidden', ...SHADOW.sm },
  txRow: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 13,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  txIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  txBody: { flex: 1 },
  txDesc: { fontSize: 14, fontFamily: FONTS.medium, color: COLORS.textDark },
  txDate: { fontSize: 11, fontFamily: FONTS.regular, color: COLORS.textLight, marginTop: 2 },
  txAmount: { fontSize: 15, fontFamily: FONTS.bold },
  emptyText: { textAlign: 'center', color: COLORS.textLight, fontFamily: FONTS.regular, fontSize: 14, marginTop: 20 },
});
