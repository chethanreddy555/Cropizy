import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import {
  collection, addDoc, onSnapshot, query, where, orderBy, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useAuth } from '../../context/AuthContext';
import { COLORS, RADIUS, SHADOW } from '../../theme/colors';

/* ─── Static reference data (displayed while Firestore data loads) ────────── */
const AI_CENTERS = [
  { id: 'AI01', name: 'BAIF AI Center', type: 'Govt Approved', distance: '2.4 km', cost: 80, breeds: ['HF', 'Jersey', 'Murrah'], available: true, techName: 'Ramesh Patel', rating: 4.7 },
  { id: 'AI02', name: 'Gauseva AI Hub', type: 'Private', distance: '4.1 km', cost: 120, breeds: ['Sahiwal', 'Gir', 'Rathi'], available: true, techName: 'Suresh Kumar', rating: 4.5 },
  { id: 'AI03', name: 'District Veterinary AI', type: 'Govt', distance: '6.2 km', cost: 50, breeds: ['HF', 'Jersey', 'Tharparkar'], available: false, techName: 'Dr. Meena', rating: 4.8 },
];

const BULL_LISTINGS = [
  { id: 'B01', name: 'HF Bull – Arjun', breed: 'Holstein Friesian', milkPotential: '28L/day daughters', owner: 'Gurpreet Singh', fee: 500, location: 'Ludhiana', photo: '🐂' },
  { id: 'B02', name: 'Sahiwal Bull – Raja', breed: 'Sahiwal', milkPotential: '18L/day daughters', owner: 'Rajesh Yadav', fee: 350, location: 'Hisar', photo: '🐄' },
  { id: 'B03', name: 'Murrah Buffalo Bull – Kali', breed: 'Murrah', milkPotential: '22L/day daughters', owner: 'Bajinder Nath', fee: 600, location: 'Karnal', photo: '🦬' },
];

/* ─── AI Center Card ─────────────────────────────────── */
function AICenterCard({ item, onBook }) {
  const typeColor = item.type === 'Govt' || item.type === 'Govt Approved' ? '#059669' : '#7C3AED';
  return (
    <View style={styles.aiCard}>
      <View style={styles.aiHeader}>
        <View style={{ flex: 1 }}>
          <View style={styles.aiTopRow}>
            <Text style={styles.aiName}>{item.name}</Text>
            <View style={[styles.typePill, { backgroundColor: typeColor + '15' }]}>
              <Text style={[styles.typeTxt, { color: typeColor }]}>{item.type}</Text>
            </View>
          </View>
          <Text style={styles.aiTech}>👨‍⚕️ {item.techName} • 📍 {item.distance}</Text>
        </View>
      </View>
      <View style={styles.aiRow}>
        <View style={styles.aiStat}>
          <Text style={styles.aiStatVal}>₹{item.cost}</Text>
          <Text style={styles.aiStatLbl}>Per Insemination</Text>
        </View>
        <View style={styles.aiStat}>
          <Text style={styles.aiStatVal}>⭐ {item.rating}</Text>
          <Text style={styles.aiStatLbl}>Rating</Text>
        </View>
        <View style={styles.aiStat}>
          <View style={[styles.availDot, { backgroundColor: item.available ? COLORS.primary : '#DC2626' }]} />
          <Text style={styles.aiStatLbl}>{item.available ? 'Available' : 'Busy'}</Text>
        </View>
      </View>
      <View style={styles.breedRow}>
        {item.breeds.map(b => (
          <View key={b} style={styles.breedPill}><Text style={styles.breedTxt}>{b}</Text></View>
        ))}
      </View>
      <View style={styles.aiActions}>
        <TouchableOpacity style={styles.callBtn}><Text style={styles.callBtnTxt}>📞 Call</Text></TouchableOpacity>
        {item.available && (
          <TouchableOpacity style={styles.bookBtn} onPress={() => onBook(item)}>
            <LinearGradient colors={['#D97706', '#92400E']} style={styles.bookGrad}>
              <Text style={styles.bookTxt}>Book AI Service</Text>
            </LinearGradient>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

/* ─── Main Screen ───────────────────────────────────── */
export default function BreedingServicesScreen() {
  const navigation = useNavigation();
  const { user, userProfile } = useAuth();
  const [tab, setTab] = useState(0);
  const [myAnimals, setMyAnimals] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [loadingAnimals, setLoadingAnimals] = useState(true);
  const [booking, setBooking] = useState(false);

  /* ── Load my animals + reminders from Firestore ── */
  useEffect(() => {
    if (!user?.uid) return;

    const animalsQ = query(
      collection(db, 'breedingAnimals'),
      where('farmerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(animalsQ, snap => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setMyAnimals(data);

      // Build reminders from animal data
      const r = [];
      data.forEach(a => {
        if (a.dueDate) r.push({ id: 'calv-' + a.id, animal: a.name, type: 'Calving Due', date: a.dueDate, icon: '🐄', urgent: true });
        if (a.heatDue) r.push({ id: 'heat-' + a.id, animal: a.name, type: 'Heat Expected', date: a.heatDue, icon: '📅', urgent: false });
      });
      setReminders(r);
      setLoadingAnimals(false);
    }, () => setLoadingAnimals(false));

    return unsub;
  }, [user?.uid]);

  /* ── Book AI Service ── */
  const bookAIService = useCallback(async (center) => {
    if (!user?.uid) { Alert.alert('Login Required', 'Please login to book AI service.'); return; }
    Alert.alert(
      `Book AI Service`,
      `Book AI service from ${center.name} for ₹${center.cost}?\n\nTechnician: ${center.techName}`,
      [
        { text: 'Cancel' },
        {
          text: 'Book Now', onPress: async () => {
            setBooking(true);
            try {
              await addDoc(collection(db, 'aiBookings'), {
                farmerId: user.uid,
                farmerName: userProfile?.fullName || userProfile?.name || 'Farmer',
                centerId: center.id,
                centerName: center.name,
                techName: center.techName,
                cost: center.cost,
                status: 'pending',
                createdAt: serverTimestamp(),
              });
              Alert.alert('Booked! ✅', `Your AI service booking at ${center.name} has been placed. The technician will contact you shortly.`);
            } catch (e) {
              Alert.alert('Error', 'Could not complete booking. Please try again.');
            } finally {
              setBooking(false);
            }
          }
        },
      ]
    );
  }, [user, userProfile]);

  /* ── Book AI for my animal ── */
  const bookAIForAnimal = useCallback(async (animal) => {
    if (!user?.uid) return;
    Alert.alert(
      'Book AI at Heat',
      `Schedule AI service for ${animal.name}?`,
      [
        { text: 'Cancel' },
        {
          text: 'Schedule', onPress: async () => {
            try {
              await addDoc(collection(db, 'aiBookings'), {
                farmerId: user.uid,
                farmerName: userProfile?.fullName || 'Farmer',
                animalId: animal.id,
                animalName: animal.name,
                animalBreed: animal.breed,
                status: 'scheduled',
                createdAt: serverTimestamp(),
              });
              Alert.alert('Scheduled! ✅', `AI booking for ${animal.name} has been created.`);
            } catch (e) {
              Alert.alert('Error', 'Could not schedule. Please try again.');
            }
          }
        },
      ]
    );
  }, [user, userProfile]);

  /* ── Add animal ── */
  const addAnimal = useCallback(async () => {
    if (!user?.uid) return;
    try {
      await addDoc(collection(db, 'breedingAnimals'), {
        farmerId: user.uid,
        name: 'New Animal',
        type: 'Cow',
        breed: '',
        status: 'Open',
        createdAt: serverTimestamp(),
      });
      Alert.alert('Added', 'Animal added to your records. Tap to edit details.');
    } catch (e) {
      Alert.alert('Error', 'Could not add animal.');
    }
  }, [user]);

  /* ── Contact bull owner ── */
  const contactBullOwner = useCallback(async (bull) => {
    if (!user?.uid) return;
    Alert.alert('Contact Owner', `Contact ${bull.owner} about ${bull.name}?`, [
      { text: 'Cancel' },
      {
        text: 'Send Inquiry', onPress: async () => {
          try {
            await addDoc(collection(db, 'bullInquiries'), {
              fromFarmerId: user.uid,
              fromFarmerName: userProfile?.fullName || 'Farmer',
              bullId: bull.id,
              bullName: bull.name,
              bullOwner: bull.owner,
              fee: bull.fee,
              status: 'pending',
              createdAt: serverTimestamp(),
            });
            Alert.alert('Inquiry Sent! ✅', `Your inquiry to ${bull.owner} has been sent.`);
          } catch (e) {
            Alert.alert('Error', 'Could not send inquiry.');
          }
        }
      },
    ]);
  }, [user, userProfile]);

  /* ── List bull ── */
  const listBull = useCallback(async () => {
    if (!user?.uid) return;
    Alert.alert('List Your Bull', 'List your bull for stud service. We\'ll contact you to complete the listing.', [
      { text: 'Cancel' },
      {
        text: 'Register Interest', onPress: async () => {
          try {
            await addDoc(collection(db, 'bullListingRequests'), {
              farmerId: user.uid,
              farmerName: userProfile?.fullName || 'Farmer',
              status: 'pending',
              createdAt: serverTimestamp(),
            });
            Alert.alert('Noted! ✅', 'Our team will contact you to set up your bull listing.');
          } catch (e) {
            Alert.alert('Error', 'Could not submit request.');
          }
        }
      },
    ]);
  }, [user, userProfile]);

  /* ── Schedule pregnancy check ── */
  const schedulePregnancyCheck = useCallback(async (animal) => {
    if (!user?.uid) return;
    try {
      await addDoc(collection(db, 'vetAppointments'), {
        farmerId: user.uid,
        animalId: animal.id,
        animalName: animal.name,
        type: 'Pregnancy Check',
        status: 'requested',
        createdAt: serverTimestamp(),
      });
      Alert.alert('Appointment Requested ✅', 'A vet will be assigned and will contact you shortly.');
    } catch (e) {
      Alert.alert('Error', 'Could not schedule appointment.');
    }
  }, [user]);

  const displayReminders = reminders.length > 0 ? reminders : [
    { id: 'tip', animal: 'Tip', type: 'Add your animals to see reminders', date: '', icon: '💡', urgent: false },
  ];

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={['#7C3A00', '#D97706']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backTxt}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Breeding Services</Text>
        <Text style={styles.headerSub}>AI services, bull listings & pregnancy tracking</Text>
      </LinearGradient>

      {/* Reminders Banner */}
      <View style={styles.reminderBanner}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {displayReminders.map(r => (
            <View key={r.id} style={[styles.reminderPill, r.urgent && styles.reminderPillUrgent]}>
              <Text style={{ color: '#fff', fontSize: 12 }}>
                {r.icon} <Text style={styles.reminderAnimal}>{r.animal}</Text>
                {r.type ? `: ${r.type}` : ''}
                {r.date ? ` – ${r.date}` : ''}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {['AI Centers', 'Bull Listings', 'My Animals'].map((t, i) => (
          <TouchableOpacity key={t} style={[styles.tabBtn, tab === i && styles.tabBtnActive]} onPress={() => setTab(i)}>
            <Text style={[styles.tabTxt, tab === i && styles.tabTxtActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {booking && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      )}

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>

        {/* AI Centers */}
        {tab === 0 && (
          <>
            <LinearGradient colors={['#F0FAF4', '#E8F5ED']} style={styles.infoBanner}>
              <Text style={styles.infoTitle}>🧬 What is Artificial Insemination (AI)?</Text>
              <Text style={styles.infoTxt}>AI is a technique where semen from high-quality bulls is used to inseminate your animal. Results in better milk yield daughters without risking natural mating diseases.</Text>
            </LinearGradient>
            <Text style={styles.sectionHead}>🏥 Nearby AI Centers</Text>
            {AI_CENTERS.map(c => <AICenterCard key={c.id} item={c} onBook={bookAIService} />)}
          </>
        )}

        {/* Bull Listings */}
        {tab === 1 && (
          <>
            <Text style={styles.sectionHead}>🐂 High-Quality Bulls Available</Text>
            {BULL_LISTINGS.map(b => (
              <View key={b.id} style={styles.bullCard}>
                <View style={styles.bullRow}>
                  <Text style={styles.bullEmoji}>{b.photo}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.bullName}>{b.name}</Text>
                    <Text style={styles.bullBreed}>{b.breed}</Text>
                    <Text style={styles.bullPotential}>🍼 {b.milkPotential}</Text>
                  </View>
                  <View>
                    <Text style={styles.bullFee}>₹{b.fee}</Text>
                    <Text style={styles.bullFeeLabel}>Service Fee</Text>
                  </View>
                </View>
                <View style={styles.bullMeta}>
                  <Text style={styles.bullMetaTxt}>👨‍🌾 {b.owner}</Text>
                  <Text style={styles.bullMetaTxt}>📍 {b.location}</Text>
                </View>
                <TouchableOpacity style={styles.contactBullBtn} onPress={() => contactBullOwner(b)}>
                  <Text style={styles.contactBullTxt}>📞 Contact Owner</Text>
                </TouchableOpacity>
              </View>
            ))}

            <TouchableOpacity style={styles.listBullBtn} onPress={listBull}>
              <Text style={styles.listBullTxt}>+ List Your Bull for Stud Service</Text>
            </TouchableOpacity>
          </>
        )}

        {/* My Animals */}
        {tab === 2 && (
          <>
            <Text style={styles.sectionHead}>🐄 My Animal Records</Text>
            {loadingAnimals ? (
              <ActivityIndicator color={COLORS.primary} style={{ marginTop: 20 }} />
            ) : myAnimals.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🐄</Text>
                <Text style={styles.emptyTitle}>No animals yet</Text>
                <Text style={styles.emptySub}>Add your animals to track breeding, pregnancy and health records.</Text>
              </View>
            ) : (
              myAnimals.map(a => (
                <View key={a.id} style={styles.animalCard}>
                  <View style={styles.animalHeader}>
                    <Text style={styles.animalName}>{a.name}</Text>
                    <View style={[styles.animalStatus, {
                      backgroundColor: a.status === 'Pregnant' ? '#D1FAE5' : '#FEF3C7'
                    }]}>
                      <Text style={[styles.animalStatusTxt, {
                        color: a.status === 'Pregnant' ? '#065F46' : '#92400E'
                      }]}>{a.status || 'Open'}</Text>
                    </View>
                  </View>
                  <Text style={styles.animalBreed}>{a.type || 'Cow'} • {a.breed || 'Unknown breed'}</Text>

                  {a.status === 'Pregnant' ? (
                    <>
                      {a.gestDays && (
                        <View style={styles.pregnancyCard}>
                          <Text style={styles.pregLabel}>🤰 Pregnancy Progress</Text>
                          <View style={styles.pbTrack}>
                            <View style={[styles.pbFill, { width: `${Math.min(100, Math.round(a.gestDays / 280 * 100))}%` }]} />
                          </View>
                          <Text style={styles.pregPct}>{Math.round(a.gestDays / 280 * 100)}% complete ({a.gestDays} / 280 days)</Text>
                          <View style={styles.pregDates}>
                            {a.inseminatedOn && <Text style={styles.pregDate}>🗓 Inseminated: {a.inseminatedOn}</Text>}
                            {a.dueDate && <Text style={styles.pregDate}>🐄 Due: {a.dueDate}</Text>}
                          </View>
                        </View>
                      )}
                      <TouchableOpacity style={styles.checkBtn} onPress={() => schedulePregnancyCheck(a)}>
                        <Text style={styles.checkBtnTxt}>🩺 Schedule Pregnancy Check</Text>
                      </TouchableOpacity>
                    </>
                  ) : (
                    <>
                      {a.heatDue && <Text style={styles.heatInfo}>🔴 {a.heatDue}</Text>}
                      {a.lastCalving && <Text style={styles.lastCalving}>Last Calving: {a.lastCalving}</Text>}
                      <TouchableOpacity style={styles.bookAiBtn} onPress={() => bookAIForAnimal(a)}>
                        <LinearGradient colors={['#D97706', '#92400E']} style={styles.bookAiGrad}>
                          <Text style={styles.bookAiTxt}>Book AI at Heat</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              ))
            )}

            <TouchableOpacity style={styles.addAnimalBtn} onPress={addAnimal}>
              <Text style={styles.addAnimalTxt}>+ Add Animal</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </View>
  );
}

/* ─── Styles ─────────────────────────────────────────── */
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFF8F0' },
  header: { paddingTop: 52, paddingBottom: 16, paddingHorizontal: 20 },
  backTxt: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 8 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 },

  reminderBanner: { backgroundColor: '#92400E', paddingHorizontal: 12, paddingVertical: 8 },
  reminderPill: { backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginRight: 8 },
  reminderPillUrgent: { backgroundColor: '#DC2626' },
  reminderAnimal: { fontWeight: '800', color: '#fff', fontSize: 12 },

  tabRow: { flexDirection: 'row', backgroundColor: '#fff', padding: 8, gap: 6 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: RADIUS.md, backgroundColor: '#F5F5F0', alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#D97706' },
  tabTxt: { fontSize: 12, fontWeight: '600', color: COLORS.textFaint },
  tabTxtActive: { color: '#fff' },

  loadingOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.7)', zIndex: 10 },

  infoBanner: { borderRadius: RADIUS.lg, padding: 16, marginBottom: 14 },
  infoTitle: { fontSize: 14, fontWeight: '800', color: '#1A6B3C', marginBottom: 6 },
  infoTxt: { fontSize: 13, color: COLORS.text, lineHeight: 20 },

  sectionHead: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 12 },

  aiCard: { backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 16, marginBottom: 14, ...SHADOW.sm },
  aiHeader: { flexDirection: 'row', marginBottom: 10 },
  aiTopRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  aiName: { fontSize: 15, fontWeight: '800', color: COLORS.text, flex: 1 },
  typePill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12 },
  typeTxt: { fontSize: 10, fontWeight: '700' },
  aiTech: { fontSize: 12, color: COLORS.textLight },
  aiRow: { flexDirection: 'row', backgroundColor: '#F7FAF8', borderRadius: RADIUS.md, padding: 10, marginBottom: 10 },
  aiStat: { flex: 1, alignItems: 'center' },
  aiStatVal: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  aiStatLbl: { fontSize: 10, color: COLORS.textFaint, marginTop: 2 },
  availDot: { width: 10, height: 10, borderRadius: 5, marginBottom: 2 },
  breedRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginBottom: 10 },
  breedPill: { backgroundColor: '#FEF3C7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  breedTxt: { fontSize: 11, fontWeight: '600', color: '#92400E' },
  aiActions: { flexDirection: 'row', gap: 10 },
  callBtn: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.md, backgroundColor: '#F0F4F1', alignItems: 'center' },
  callBtnTxt: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  bookBtn: { flex: 2, borderRadius: RADIUS.md, overflow: 'hidden' },
  bookGrad: { paddingVertical: 10, alignItems: 'center' },
  bookTxt: { fontSize: 13, fontWeight: '800', color: '#fff' },

  bullCard: { backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 16, marginBottom: 12, ...SHADOW.sm },
  bullRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  bullEmoji: { fontSize: 36, marginRight: 12 },
  bullName: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  bullBreed: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  bullPotential: { fontSize: 12, color: COLORS.primary, marginTop: 2 },
  bullFee: { fontSize: 18, fontWeight: '800', color: '#D97706' },
  bullFeeLabel: { fontSize: 10, color: COLORS.textFaint, textAlign: 'right' },
  bullMeta: { flexDirection: 'row', gap: 16, marginBottom: 10 },
  bullMetaTxt: { fontSize: 12, color: COLORS.textLight },
  contactBullBtn: { backgroundColor: '#F0FAF4', borderRadius: RADIUS.md, padding: 10, alignItems: 'center' },
  contactBullTxt: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  listBullBtn: { borderWidth: 2, borderColor: '#D97706', borderStyle: 'dashed', borderRadius: RADIUS.lg, padding: 16, alignItems: 'center', marginTop: 8 },
  listBullTxt: { fontSize: 15, fontWeight: '700', color: '#D97706' },

  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyEmoji: { fontSize: 48, marginBottom: 10 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  emptySub: { fontSize: 13, color: COLORS.textFaint, textAlign: 'center', marginTop: 6 },

  animalCard: { backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 16, marginBottom: 12, ...SHADOW.sm },
  animalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  animalName: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  animalStatus: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  animalStatusTxt: { fontSize: 12, fontWeight: '700' },
  animalBreed: { fontSize: 13, color: COLORS.textLight, marginBottom: 12 },
  pregnancyCard: { backgroundColor: '#F0FAF4', borderRadius: RADIUS.md, padding: 12, marginBottom: 12 },
  pregLabel: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  pbTrack: { height: 8, backgroundColor: '#E0EDE5', borderRadius: 4, marginBottom: 6 },
  pbFill: { height: 8, borderRadius: 4, backgroundColor: COLORS.primary },
  pregPct: { fontSize: 12, color: COLORS.textLight, marginBottom: 8 },
  pregDates: { flexDirection: 'row', gap: 14 },
  pregDate: { fontSize: 12, color: COLORS.text },
  checkBtn: { backgroundColor: '#F0F4F1', borderRadius: RADIUS.md, padding: 12, alignItems: 'center', marginBottom: 4 },
  checkBtnTxt: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  heatInfo: { fontSize: 14, fontWeight: '700', color: '#DC2626', marginBottom: 4 },
  lastCalving: { fontSize: 12, color: COLORS.textLight, marginBottom: 12 },
  bookAiBtn: { borderRadius: RADIUS.md, overflow: 'hidden' },
  bookAiGrad: { paddingVertical: 11, alignItems: 'center' },
  bookAiTxt: { fontSize: 14, fontWeight: '800', color: '#fff' },
  addAnimalBtn: { borderWidth: 2, borderColor: '#D97706', borderStyle: 'dashed', borderRadius: RADIUS.lg, padding: 16, alignItems: 'center', marginTop: 8 },
  addAnimalTxt: { fontSize: 15, fontWeight: '700', color: '#D97706' },
});
