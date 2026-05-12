import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, ActivityIndicator, Alert, FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useDairy } from '../../hooks/useDairy';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';
import { formatDate } from '../../utils/formatters';

const SESSION_TYPES = ['morning', 'evening'];
const ANIMAL_TYPES = ['Cow', 'Buffalo', 'Goat'];

function MilkLogRow({ item }) {
  return (
    <View style={styles.logRow}>
      <View style={styles.logLeft}>
        <Text style={styles.logAnimal}>{item.animalId}</Text>
        <Text style={styles.logDate}>{formatDate(item.date?.toDate?.())} · {item.session}</Text>
      </View>
      <Text style={styles.logQty}>{item.litres} L</Text>
      {item.fat ? <Text style={styles.logFat}>Fat: {item.fat}%</Text> : null}
    </View>
  );
}

export default function DairySupportScreen() {
  const navigation = useNavigation();
  const { milkLogs, animals, weeklyTotals, isLoading, logMilk, addAnimal } = useDairy();

  const [activeTab, setActiveTab] = useState('dashboard');

  // Log milk form
  const [animalId, setAnimalId] = useState('');
  const [litres, setLitres] = useState('');
  const [fat, setFat] = useState('');
  const [session, setSession] = useState('morning');
  const [submitting, setSubmitting] = useState(false);

  // Add animal form
  const [animalType, setAnimalType] = useState('Cow');
  const [animalName, setAnimalName] = useState('');
  const [addingAnimal, setAddingAnimal] = useState(false);

  const handleLogMilk = useCallback(async () => {
    if (!animalId.trim()) { Alert.alert('Enter animal ID/name'); return; }
    if (!litres || isNaN(parseFloat(litres))) { Alert.alert('Enter valid litres'); return; }
    setSubmitting(true);
    try {
      await logMilk({ animalId: animalId.trim(), litres: parseFloat(litres), fat: fat ? parseFloat(fat) : null, session });
      Alert.alert('Logged! 🥛', `${litres}L recorded for ${animalId}`);
      setAnimalId(''); setLitres(''); setFat('');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSubmitting(false);
    }
  }, [animalId, litres, fat, session, logMilk]);

  const handleAddAnimal = useCallback(async () => {
    if (!animalName.trim()) { Alert.alert('Enter animal name'); return; }
    setAddingAnimal(true);
    try {
      await addAnimal({ type: animalType, name: animalName.trim() });
      Alert.alert('Animal added! 🐄');
      setAnimalName('');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setAddingAnimal(false);
    }
  }, [animalType, animalName, addAnimal]);

  const totalThisWeek = weeklyTotals?.reduce((s, d) => s + d.litres, 0) || 0;
  const maxDay = weeklyTotals?.length > 0 ? Math.max(...weeklyTotals.map(d => d.litres), 1) : 1;

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Dairy Support 🥛</Text>
        <View style={{ width: 30 }} />
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        {['dashboard', 'log', 'animals'].map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === 'dashboard' ? '📊 Stats' : tab === 'log' ? '📝 Log' : '🐄 Animals'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 48 }} />
      ) : (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
          {activeTab === 'dashboard' && (
            <>
              {/* Weekly summary card */}
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>This Week</Text>
                <Text style={styles.summaryBig}>{totalThisWeek.toFixed(1)} L</Text>
                <Text style={styles.summarySub}>{animals.length} animals · {milkLogs.length} entries</Text>
              </View>

              {/* Weekly bar chart */}
              {weeklyTotals?.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Daily Production</Text>
                  <View style={styles.barRow}>
                    {weeklyTotals.map((d, i) => (
                      <View key={i} style={styles.barCol}>
                        <Text style={styles.barVal}>{d.litres.toFixed(0)}</Text>
                        <View style={[styles.bar, { height: Math.max((d.litres / maxDay) * 70, 4) }]} />
                        <Text style={styles.barDay}>{d.day}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Recent logs */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Recent Logs</Text>
                {milkLogs.slice(0, 10).map(item => <MilkLogRow key={item.id} item={item} />)}
              </View>
            </>
          )}

          {activeTab === 'log' && (
            <View style={styles.formCard}>
              <Text style={styles.formTitle}>Log Milk Production</Text>

              <View style={styles.field}>
                <Text style={styles.label}>Animal ID / Name *</Text>
                <TextInput
                  style={styles.input}
                  value={animalId}
                  onChangeText={setAnimalId}
                  placeholder="e.g. Cow-01 or Ganga"
                  placeholderTextColor={COLORS.textFaint}
                />
              </View>

              <View style={styles.sessionRow}>
                {SESSION_TYPES.map(s => (
                  <TouchableOpacity
                    key={s}
                    style={[styles.sessionChip, session === s && styles.sessionChipActive]}
                    onPress={() => setSession(s)}
                  >
                    <Text style={[styles.sessionText, session === s && styles.sessionTextActive]}>
                      {s === 'morning' ? '🌅 Morning' : '🌆 Evening'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.row}>
                <View style={[styles.field, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.label}>Litres *</Text>
                  <TextInput
                    style={styles.input}
                    value={litres}
                    onChangeText={setLitres}
                    placeholder="0.0"
                    placeholderTextColor={COLORS.textFaint}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={[styles.field, { flex: 1, marginLeft: 8 }]}>
                  <Text style={styles.label}>Fat % (opt)</Text>
                  <TextInput
                    style={styles.input}
                    value={fat}
                    onChangeText={setFat}
                    placeholder="e.g. 4.2"
                    placeholderTextColor={COLORS.textFaint}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>

              <TouchableOpacity
                style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
                onPress={handleLogMilk}
                disabled={submitting}
              >
                {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Save Log</Text>}
              </TouchableOpacity>
            </View>
          )}

          {activeTab === 'animals' && (
            <>
              {/* Add animal */}
              <View style={styles.formCard}>
                <Text style={styles.formTitle}>Add Animal</Text>
                <View style={styles.row}>
                  {ANIMAL_TYPES.map(t => (
                    <TouchableOpacity
                      key={t}
                      style={[styles.sessionChip, animalType === t && styles.sessionChipActive]}
                      onPress={() => setAnimalType(t)}
                    >
                      <Text style={[styles.sessionText, animalType === t && styles.sessionTextActive]}>
                        {t === 'Cow' ? '🐄 ' : t === 'Buffalo' ? '🦬 ' : '🐐 '}{t}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <View style={styles.field}>
                  <Text style={styles.label}>Name / Tag</Text>
                  <TextInput
                    style={styles.input}
                    value={animalName}
                    onChangeText={setAnimalName}
                    placeholder="e.g. Ganga or Cow-03"
                    placeholderTextColor={COLORS.textFaint}
                  />
                </View>
                <TouchableOpacity
                  style={[styles.submitBtn, addingAnimal && { opacity: 0.6 }]}
                  onPress={handleAddAnimal}
                  disabled={addingAnimal}
                >
                  {addingAnimal ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Add Animal</Text>}
                </TouchableOpacity>
              </View>

              {/* Animals list */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>My Animals ({animals.length})</Text>
                {animals.map(a => (
                  <View key={a.id} style={styles.animalRow}>
                    <Text style={styles.animalIcon}>{a.type === 'Buffalo' ? '🦬' : a.type === 'Goat' ? '🐐' : '🐄'}</Text>
                    <View>
                      <Text style={styles.animalName}>{a.name}</Text>
                      <Text style={styles.animalType}>{a.type}</Text>
                    </View>
                  </View>
                ))}
                {animals.length === 0 && <Text style={styles.emptyText}>No animals registered yet</Text>}
              </View>
            </>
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
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.primary },
  tabText: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textLight },
  tabTextActive: { color: COLORS.primary, fontFamily: FONTS.semiBold },
  summaryCard: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.xl, padding: 20,
    alignItems: 'center', marginBottom: 16, ...SHADOW.md,
  },
  summaryLabel: { fontSize: 13, color: '#B8D4C0', fontFamily: FONTS.regular },
  summaryBig: { fontSize: 40, fontFamily: FONTS.bold, color: '#fff', marginVertical: 4 },
  summarySub: { fontSize: 13, color: '#B8D4C0', fontFamily: FONTS.regular },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 10 },
  barRow: { flexDirection: 'row', alignItems: 'flex-end', height: 100, gap: 6 },
  barCol: { flex: 1, alignItems: 'center', gap: 4 },
  barVal: { fontSize: 9, fontFamily: FONTS.regular, color: COLORS.textLight },
  bar: { width: '70%', backgroundColor: COLORS.primaryMid, borderRadius: 3, minHeight: 4 },
  barDay: { fontSize: 9, fontFamily: FONTS.regular, color: COLORS.textLight },
  logRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: 12, marginBottom: 8,
    ...SHADOW.sm,
  },
  logLeft: { flex: 1 },
  logAnimal: { fontSize: 14, fontFamily: FONTS.semiBold, color: COLORS.textDark },
  logDate: { fontSize: 11, fontFamily: FONTS.regular, color: COLORS.textLight, marginTop: 2 },
  logQty: { fontSize: 16, fontFamily: FONTS.bold, color: COLORS.primary, marginHorizontal: 12 },
  logFat: { fontSize: 12, fontFamily: FONTS.regular, color: COLORS.textLight },
  formCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 16, ...SHADOW.sm, marginBottom: 16 },
  formTitle: { fontSize: 16, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 14 },
  field: { marginBottom: 12 },
  label: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMid, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, fontFamily: FONTS.regular, color: COLORS.textDark,
  },
  sessionRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  sessionChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.full,
    backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border,
  },
  sessionChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  sessionText: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMid },
  sessionTextActive: { color: '#fff' },
  row: { flexDirection: 'row' },
  submitBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  submitBtnText: { color: '#fff', fontFamily: FONTS.bold, fontSize: 15 },
  animalRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: 12, marginBottom: 8, ...SHADOW.sm,
  },
  animalIcon: { fontSize: 28 },
  animalName: { fontSize: 14, fontFamily: FONTS.semiBold, color: COLORS.textDark },
  animalType: { fontSize: 12, fontFamily: FONTS.regular, color: COLORS.textLight, marginTop: 1 },
  emptyText: { color: COLORS.textFaint, fontFamily: FONTS.regular, fontSize: 14, textAlign: 'center', marginTop: 12 },
});
