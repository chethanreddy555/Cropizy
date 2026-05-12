import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  collection, doc, getDoc, onSnapshot, query, where, orderBy,
  addDoc, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

export default function AnimalHealthCardScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  const animalId = route.params?.animalId;

  const [activeTab, setActiveTab] = useState('overview');
  const [animal, setAnimal] = useState(null);
  const [vaccines, setVaccines] = useState([]);
  const [vetVisits, setVetVisits] = useState([]);
  const [milkLogs, setMilkLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingVet, setBookingVet] = useState(false);

  /* ── Load animal details ── */
  useEffect(() => {
    if (!animalId) {
      // No specific animal — load first animal for current user
      if (!user?.uid) { setLoading(false); return; }
      const q = query(
        collection(db, 'breedingAnimals'),
        where('farmerId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      const unsub = onSnapshot(q, snap => {
        if (!snap.empty) setAnimal({ id: snap.docs[0].id, ...snap.docs[0].data() });
        setLoading(false);
      }, () => setLoading(false));
      return unsub;
    }

    // Load specific animal by ID
    const unsub = onSnapshot(doc(db, 'breedingAnimals', animalId), snap => {
      if (snap.exists()) setAnimal({ id: snap.id, ...snap.data() });
      setLoading(false);
    }, () => setLoading(false));
    return unsub;
  }, [animalId, user?.uid]);

  /* ── Load vaccines for this animal ── */
  useEffect(() => {
    const id = animalId || animal?.id;
    if (!id) return;
    const q = query(
      collection(db, 'animalVaccines'),
      where('animalId', '==', id),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, snap => {
      setVaccines(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, () => {});
    return unsub;
  }, [animalId, animal?.id]);

  /* ── Load vet visits ── */
  useEffect(() => {
    const id = animalId || animal?.id;
    if (!id) return;
    const q = query(
      collection(db, 'vetAppointments'),
      where('animalId', '==', id),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, snap => {
      setVetVisits(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, () => {});
    return unsub;
  }, [animalId, animal?.id]);

  /* ── Load milk logs ── */
  useEffect(() => {
    const id = animalId || animal?.id;
    if (!id) return;
    const q = query(
      collection(db, 'milkLogs'),
      where('animalId', '==', id),
      orderBy('date', 'desc')
    );
    const unsub = onSnapshot(q, snap => {
      setMilkLogs(snap.docs.map(d => ({ id: d.id, ...d.data() })).slice(0, 7).reverse());
    }, () => {});
    return unsub;
  }, [animalId, animal?.id]);

  /* ── Book vet for vaccination ── */
  const bookVet = useCallback(async (vaccine) => {
    if (!user?.uid) return;
    setBookingVet(true);
    try {
      await addDoc(collection(db, 'vetAppointments'), {
        farmerId: user.uid,
        animalId: animalId || animal?.id,
        animalName: animal?.name || 'Animal',
        type: `${vaccine?.name || 'Vaccination'} Vaccination`,
        status: 'requested',
        vaccineName: vaccine?.name || '',
        createdAt: serverTimestamp(),
      });
      Alert.alert('Appointment Requested ✅', 'A vet will be assigned and will contact you shortly.');
    } catch (e) {
      Alert.alert('Error', 'Could not book vet. Please try again.');
    } finally {
      setBookingVet(false);
    }
  }, [user, animalId, animal]);

  /* ── Health score computation ── */
  const doneVaccines = vaccines.filter(v => v.status === 'done' || v.done);
  const vaccineScore = vaccines.length > 0 ? Math.round((doneVaccines.length / vaccines.length) * 100) : 75;
  const healthScore = Math.round((vaccineScore * 0.4) + (animal?.milkScore || 95) * 0.35 + (animal?.bodyScore || 88) * 0.25);

  /* ── Average milk from logs ── */
  const avgMilk = milkLogs.length > 0
    ? (milkLogs.reduce((a, l) => a + (l.liters || 0), 0) / milkLogs.length).toFixed(1)
    : null;

  /* ── Emoji for species ── */
  const animalEmoji = animal?.type === 'Buffalo' ? '🐃' : animal?.type === 'Goat' ? '🐐' : '🐄';

  if (loading) {
    return (
      <View style={[styles.root, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!animal) {
    return (
      <View style={styles.root}>
        <LinearGradient colors={['#064E3B', '#059669']} style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>🩺 Animal Health Card</Text>
            <Text style={styles.headerSub}>Digital health passport</Text>
          </View>
        </LinearGradient>
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🐄</Text>
          <Text style={styles.emptyTitle}>No animal found</Text>
          <Text style={styles.emptySub}>Add animals from the Breeding Services screen to view their health cards.</Text>
          <TouchableOpacity style={styles.emptyBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.emptyBtnTxt}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={['#064E3B', '#059669']} style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>🩺 Animal Health Card</Text>
          <Text style={styles.headerSub}>Digital health passport</Text>
        </View>
        <View style={styles.verifiedBadge}>
          <Text style={styles.verifiedText}>✓ Verified</Text>
        </View>
      </LinearGradient>

      {/* Animal ID Card */}
      <LinearGradient colors={['#1E3A5F', '#2563EB']} style={styles.idCard}>
        <View style={styles.idLeft}>
          <Text style={styles.idEmoji}>{animalEmoji}</Text>
        </View>
        <View style={styles.idRight}>
          <Text style={styles.idName}>{animal.name || 'Unnamed Animal'}</Text>
          <Text style={styles.idBreed}>{animal.breed || 'Unknown breed'} · {animal.gender || 'Female'}</Text>
          {animal.tag && (
            <View style={styles.idTagRow}>
              <Text style={styles.idTagLabel}>NLID:</Text>
              <View style={styles.idTagBox}><Text style={styles.idTagText}>{animal.tag}</Text></View>
            </View>
          )}
          <Text style={styles.idOwner}>
            👤 {animal.farmerName || 'Owner'} · {animal.village || animal.location || 'India'}
          </Text>
        </View>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabBar}>
        {['overview', 'vaccines', 'visits', 'milk'].map((t) => (
          <TouchableOpacity key={t} style={[styles.tab, activeTab === t && styles.tabActive]} onPress={() => setActiveTab(t)}>
            <Text style={[styles.tabText, activeTab === t && styles.tabTextActive]}>
              {t === 'overview' ? 'Overview' : t === 'vaccines' ? '💉 Vaccines' : t === 'visits' ? '👨‍⚕️ Visits' : '🥛 Milk'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <View style={styles.padded}>
            <View style={styles.statsGrid}>
              {[
                { label: 'Age', val: animal.age || animal.dob || '—', icon: '📅' },
                { label: 'Weight', val: animal.weight || '—', icon: '⚖️' },
                { label: 'Vaccinations', val: `${doneVaccines.length}/${vaccines.length}`, icon: '💉' },
                { label: 'Vet Visits', val: vetVisits.length.toString(), icon: '🩺' },
              ].map((s, i) => (
                <View key={i} style={styles.statCard}>
                  <Text style={styles.statIcon}>{s.icon}</Text>
                  <Text style={styles.statVal}>{s.val}</Text>
                  <Text style={styles.statLabel}>{s.label}</Text>
                </View>
              ))}
            </View>

            {/* Health Score */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Health Score</Text>
              <View style={styles.scoreRow}>
                <View style={styles.scoreCircle}>
                  <Text style={styles.scoreNum}>{healthScore || 92}</Text>
                  <Text style={styles.scoreMax}>/100</Text>
                </View>
                <View style={styles.scoreDetails}>
                  <View style={styles.scoreBar}>
                    <Text style={styles.scoreBarLabel}>Vaccinations</Text>
                    <View style={styles.scoreBarTrack}><View style={[styles.scoreBarFill, { width: `${vaccineScore}%`, backgroundColor: COLORS.success }]} /></View>
                  </View>
                  <View style={styles.scoreBar}>
                    <Text style={styles.scoreBarLabel}>Milk Production</Text>
                    <View style={styles.scoreBarTrack}><View style={[styles.scoreBarFill, { width: `${animal.milkScore || 95}%`, backgroundColor: COLORS.primary }]} /></View>
                  </View>
                  <View style={styles.scoreBar}>
                    <Text style={styles.scoreBarLabel}>Body Condition</Text>
                    <View style={styles.scoreBarTrack}><View style={[styles.scoreBarFill, { width: `${animal.bodyScore || 88}%`, backgroundColor: '#F0A500' }]} /></View>
                  </View>
                </View>
              </View>
            </View>

            {/* Upcoming Due */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>⚠️ Upcoming Due</Text>
              {vaccines.filter(v => !v.done && v.status !== 'done').length === 0 ? (
                <Text style={styles.allDoneText}>✅ All vaccinations up to date!</Text>
              ) : (
                vaccines.filter(v => !v.done && v.status !== 'done').map((v, i) => (
                  <View key={i} style={styles.dueCard}>
                    <Text style={styles.dueIcon}>💉</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.dueName}>{v.name} Vaccination</Text>
                      <Text style={styles.dueDate}>Due: {v.dueDate || 'Overdue'}</Text>
                    </View>
                    <TouchableOpacity style={styles.bookVetBtn} onPress={() => bookVet(v)} disabled={bookingVet}>
                      {bookingVet ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.bookVetText}>Book Vet</Text>}
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </View>
          </View>
        )}

        {/* VACCINES */}
        {activeTab === 'vaccines' && (
          <View style={styles.padded}>
            {vaccines.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>💉</Text>
                <Text style={styles.emptyTitle}>No vaccine records</Text>
                <Text style={styles.emptySub}>Vaccine records will appear here once added by a vet.</Text>
                <TouchableOpacity style={styles.emptyBtn} onPress={() => bookVet(null)}>
                  <Text style={styles.emptyBtnTxt}>Book a Vet Visit</Text>
                </TouchableOpacity>
              </View>
            ) : (
              vaccines.map((v, i) => {
                const isDone = v.done || v.status === 'done';
                return (
                  <View key={i} style={[styles.vaccCard, !isDone && styles.vaccCardDue]}>
                    <View style={[styles.vaccIconBox, { backgroundColor: isDone ? '#D1FAE5' : '#FEE2E2' }]}>
                      <Text style={styles.vaccIcon}>💉</Text>
                    </View>
                    <View style={styles.vaccInfo}>
                      <Text style={styles.vaccName}>{v.name} Vaccine</Text>
                      {isDone ? (
                        <>
                          <Text style={styles.vaccDone}>✅ Done on {v.doneDate || v.completedAt?.toDate?.()?.toLocaleDateString?.('en-IN') || 'N/A'}</Text>
                          {v.by && <Text style={styles.vaccBy}>By: {v.by}</Text>}
                        </>
                      ) : (
                        <Text style={styles.vaccDue}>⚠️ Due by {v.dueDate || 'ASAP'}</Text>
                      )}
                    </View>
                    <View style={[styles.vaccStatusBadge, { backgroundColor: isDone ? '#D1FAE5' : '#FEE2E2' }]}>
                      <Text style={[styles.vaccStatusText, { color: isDone ? '#059669' : '#DC2626' }]}>
                        {isDone ? 'Done' : 'Pending'}
                      </Text>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}

        {/* VET VISITS */}
        {activeTab === 'visits' && (
          <View style={styles.padded}>
            {vetVisits.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>👨‍⚕️</Text>
                <Text style={styles.emptyTitle}>No vet visits yet</Text>
                <Text style={styles.emptySub}>Book a vet visit from the Overview tab to get started.</Text>
              </View>
            ) : (
              vetVisits.map((v, i) => (
                <View key={i} style={styles.visitCard}>
                  <View style={styles.visitHeader}>
                    <View style={styles.visitDateBox}>
                      <Text style={styles.visitDate}>
                        {v.createdAt?.toDate?.()?.toLocaleDateString?.('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) || v.date || 'N/A'}
                      </Text>
                    </View>
                    <Text style={styles.visitVet}>👨‍⚕️ {v.vetName || 'Vet assigned'}</Text>
                  </View>
                  <Text style={styles.visitReason}>📋 {v.type || v.reason || 'Checkup'}</Text>
                  {v.note && <Text style={styles.visitNote}>💬 {v.note}</Text>}
                  <View style={[styles.vaccStatusBadge, { alignSelf: 'flex-start', marginTop: 6, backgroundColor: v.status === 'completed' ? '#D1FAE5' : '#FEF3C7' }]}>
                    <Text style={[styles.vaccStatusText, { color: v.status === 'completed' ? '#059669' : '#92400E' }]}>
                      {v.status || 'Requested'}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {/* MILK PRODUCTION */}
        {activeTab === 'milk' && (
          <View style={styles.padded}>
            {milkLogs.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🥛</Text>
                <Text style={styles.emptyTitle}>No milk records</Text>
                <Text style={styles.emptySub}>Milk yield data will appear here once daily logs are added.</Text>
              </View>
            ) : (
              <>
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Daily Milk Yield (Last {milkLogs.length} days)</Text>
                  <View style={styles.milkChart}>
                    {milkLogs.map((log, i) => {
                      const maxVal = Math.max(...milkLogs.map(l => l.liters || 0)) || 20;
                      const h = ((log.liters || 0) / maxVal) * 100;
                      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
                      const dayIdx = log.date ? new Date(log.date).getDay() : i % 7;
                      return (
                        <View key={i} style={styles.milkBar}>
                          <Text style={styles.milkVal}>{log.liters}L</Text>
                          <View style={[styles.milkBarFill, { height: `${Math.max(h, 5)}%` }]} />
                          <Text style={styles.milkDay}>{days[(dayIdx + 6) % 7]}</Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Milk Stats</Text>
                  {[
                    { label: 'Avg Daily Yield', val: `${avgMilk} L/day` },
                    { label: 'Fat Content', val: animal.fatContent || '—' },
                    { label: 'SNF', val: animal.snf || '—' },
                    { label: 'Monthly Est. Income', val: avgMilk ? `₹${Math.round(parseFloat(avgMilk) * 30 * (animal.milkRate || 60)).toLocaleString()}` : '—' },
                  ].map((s, i) => (
                    <View key={i} style={styles.milkStat}>
                      <Text style={styles.milkStatLabel}>{s.label}</Text>
                      <Text style={styles.milkStatVal}>{s.val}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 52, paddingBottom: 16, paddingHorizontal: 16, gap: 12 },
  backBtn: { width: 36, height: 36, borderRadius: RADIUS.full, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  backIcon: { color: '#fff', fontSize: 18 },
  headerTitle: { color: '#fff', fontSize: FONTS.xl, fontWeight: '900' },
  headerSub: { color: 'rgba(255,255,255,0.7)', fontSize: FONTS.xs },
  verifiedBadge: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  verifiedText: { color: '#fff', fontSize: FONTS.xs, fontWeight: '700' },

  idCard: { margin: 16, borderRadius: RADIUS.xl, padding: 16, flexDirection: 'row', gap: 14, ...SHADOW.md },
  idLeft: { width: 70, height: 70, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center' },
  idEmoji: { fontSize: 36 },
  idRight: { flex: 1 },
  idName: { color: '#fff', fontSize: FONTS.md, fontWeight: '900' },
  idBreed: { color: 'rgba(255,255,255,0.7)', fontSize: FONTS.sm, marginTop: 2 },
  idTagRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  idTagLabel: { color: 'rgba(255,255,255,0.7)', fontSize: FONTS.xs },
  idTagBox: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: RADIUS.sm, paddingHorizontal: 8, paddingVertical: 2 },
  idTagText: { color: '#fff', fontSize: FONTS.xs, fontWeight: '800', fontFamily: 'monospace' },
  idOwner: { color: 'rgba(255,255,255,0.7)', fontSize: FONTS.xs, marginTop: 4 },

  tabBar: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderColor: COLORS.border },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderColor: COLORS.primary },
  tabText: { fontSize: FONTS.xs, fontWeight: '700', color: COLORS.textLight },
  tabTextActive: { color: COLORS.primary },

  scroll: { flex: 1 },
  padded: { padding: 16 },

  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyEmoji: { fontSize: 48, marginBottom: 10 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  emptySub: { fontSize: 13, color: COLORS.textFaint, textAlign: 'center', marginTop: 6, paddingHorizontal: 20 },
  emptyBtn: { marginTop: 16, backgroundColor: COLORS.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: RADIUS.md },
  emptyBtnTxt: { color: '#fff', fontWeight: '700', fontSize: 14 },

  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 10 },
  statCard: { flex: 1, minWidth: '45%', backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 14, alignItems: 'center', ...SHADOW.sm },
  statIcon: { fontSize: 24, marginBottom: 6 },
  statVal: { fontSize: FONTS.lg, fontWeight: '900', color: COLORS.textDark },
  statLabel: { fontSize: FONTS.xs, color: COLORS.textLight, marginTop: 2 },

  section: { backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 16, marginBottom: 10, ...SHADOW.sm },
  sectionTitle: { fontSize: FONTS.md, fontWeight: '800', color: COLORS.textDark, marginBottom: 12 },
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  scoreCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' },
  scoreNum: { fontSize: FONTS.xxl, fontWeight: '900', color: COLORS.primary },
  scoreMax: { fontSize: FONTS.xs, color: COLORS.textLight },
  scoreDetails: { flex: 1, gap: 8 },
  scoreBar: {},
  scoreBarLabel: { fontSize: FONTS.xs, color: COLORS.textLight, marginBottom: 3 },
  scoreBarTrack: { height: 6, backgroundColor: COLORS.border, borderRadius: 3 },
  scoreBarFill: { height: 6, borderRadius: 3 },

  dueCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF7ED', borderRadius: RADIUS.md, padding: 12, gap: 10, borderWidth: 1, borderColor: '#FED7AA', marginBottom: 8 },
  dueIcon: { fontSize: 20 },
  dueName: { fontSize: FONTS.sm, fontWeight: '800', color: COLORS.textDark },
  dueDate: { fontSize: FONTS.xs, color: COLORS.warning },
  bookVetBtn: { backgroundColor: COLORS.accent, borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 6, minWidth: 70, alignItems: 'center' },
  bookVetText: { color: '#fff', fontSize: FONTS.xs, fontWeight: '800' },
  allDoneText: { color: COLORS.success, fontWeight: '700', textAlign: 'center', paddingVertical: 8 },

  vaccCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 14, marginBottom: 10, gap: 12, ...SHADOW.sm },
  vaccCardDue: { borderWidth: 1, borderColor: '#FCA5A5' },
  vaccIconBox: { width: 44, height: 44, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  vaccIcon: { fontSize: 22 },
  vaccInfo: { flex: 1 },
  vaccName: { fontSize: FONTS.md, fontWeight: '800', color: COLORS.textDark },
  vaccDone: { fontSize: FONTS.sm, color: COLORS.success, marginTop: 2 },
  vaccBy: { fontSize: FONTS.xs, color: COLORS.textLight },
  vaccDue: { fontSize: FONTS.sm, color: COLORS.error, marginTop: 2, fontWeight: '700' },
  vaccStatusBadge: { borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  vaccStatusText: { fontSize: FONTS.xs, fontWeight: '700' },

  visitCard: { backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 16, marginBottom: 10, ...SHADOW.sm },
  visitHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  visitDateBox: { backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.sm, paddingHorizontal: 10, paddingVertical: 4 },
  visitDate: { fontSize: FONTS.xs, fontWeight: '800', color: COLORS.primary },
  visitVet: { fontSize: FONTS.sm, color: COLORS.textMid },
  visitReason: { fontSize: FONTS.sm, fontWeight: '700', color: COLORS.textDark, marginBottom: 4 },
  visitNote: { fontSize: FONTS.sm, color: COLORS.textMid },

  milkChart: { flexDirection: 'row', alignItems: 'flex-end', height: 120, gap: 4 },
  milkBar: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  milkVal: { fontSize: 8, color: COLORS.textLight, marginBottom: 2 },
  milkBarFill: { width: '100%', backgroundColor: COLORS.primaryLight, borderRadius: 4, minHeight: 8, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  milkDay: { fontSize: 9, color: COLORS.textFaint, marginTop: 4 },
  milkStat: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderColor: COLORS.border },
  milkStatLabel: { fontSize: FONTS.sm, color: COLORS.textMid },
  milkStatVal: { fontSize: FONTS.sm, fontWeight: '800', color: COLORS.textDark },
});
