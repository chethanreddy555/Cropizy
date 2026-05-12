import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { registerTransporter } from '../../firebase/services/transportService';
import { useAuth } from '../../context/AuthContext';
import { COLORS, RADIUS, SHADOW } from '../../theme/colors';

/* ─── Constants ──────────────────────────────────────── */
const VEHICLE_TYPES = [
  { id: 'pickup', label: 'Pickup / Tempo', emoji: '🚐', capacity: 'Up to 1 Ton' },
  { id: 'mini', label: 'Mini Truck', emoji: '🚛', capacity: '1–3 Tons' },
  { id: 'full', label: 'Full Truck (14 ft)', emoji: '🚚', capacity: '5–8 Tons' },
  { id: 'large', label: 'Large Truck (22 ft)', emoji: '🚜', capacity: '10–20 Tons' },
  { id: 'refrigerated', label: 'Refrigerated Van', emoji: '❄️', capacity: 'Cold Chain' },
  { id: 'tanker', label: 'Milk Tanker', emoji: '🛢️', capacity: 'Milk / Liquid' },
];

const ROUTES = ['Punjab → Delhi', 'Haryana → Mumbai', 'UP → Kolkata', 'Rajasthan → Surat', 'Custom Routes'];

const STEPS = ['Type', 'Vehicles', 'Details', 'Docs', 'Done'];

/* ─── Step Indicator ─────────────────────────────────── */
function StepBar({ step, total }) {
  return (
    <View style={styles.stepBar}>
      {Array.from({ length: total }).map((_, i) => (
        <React.Fragment key={i}>
          <View style={[styles.stepDot, i <= step && styles.stepDotActive, i === step && styles.stepDotCurrent]}>
            {i < step ? <Text style={styles.stepCheck}>✓</Text> : <Text style={[styles.stepNum, i === step && styles.stepNumActive]}>{i + 1}</Text>}
          </View>
          {i < total - 1 && <View style={[styles.stepLine, i < step && styles.stepLineActive]} />}
        </React.Fragment>
      ))}
    </View>
  );
}

/* ─── Main Screen ───────────────────────────────────── */
export default function TransporterRegistrationScreen() {
  const navigation        = useNavigation();
  const { user, userProfile } = useAuth();
  const [step, setStep] = useState(0);
  const [regType, setRegType] = useState(null);
  const [selectedVehicles, setSelectedVehicles] = useState([]);
  const [name, setName] = useState(userProfile?.name || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [city, setCity] = useState(userProfile?.district || '');
  const [dlNumber, setDlNumber] = useState('');
  const [rcNumber, setRcNumber] = useState('');
  const [selectedRoutes, setSelectedRoutes] = useState([]);
  const [docDl, setDocDl] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [docRc, setDocRc] = useState(false);
  const [docInsurance, setDocInsurance] = useState(false);

  const toggleVehicle = (id) => setSelectedVehicles(v => v.includes(id) ? v.filter(x => x !== id) : [...v, id]);
  const toggleRoute = (r) => setSelectedRoutes(rs => rs.includes(r) ? rs.filter(x => x !== r) : [...rs, r]);

  const next = async () => {
    if (step === 0 && !regType) { Alert.alert('Select a registration type'); return; }
    if (step === 1 && selectedVehicles.length === 0) { Alert.alert('Select at least one vehicle type'); return; }
    if (step === 2 && (!name || !phone || !city)) { Alert.alert('Fill all required fields'); return; }
    if (step === 3) {
      // Final step — submit to Firebase
      setSubmitting(true);
      try {
        const result = await registerTransporter(user.uid, {
          regType,
          vehicleTypes:   selectedVehicles,
          name:           name.trim(),
          phone:          phone.trim(),
          city:           city.trim(),
          state:          userProfile?.state || '',
          dlNumber:       dlNumber.trim(),
          rcNumber:       rcNumber.trim(),
          preferredRoutes: selectedRoutes,
          docsProvided:   { dl: docDl },
        });
        if (result.success) {
          setStep(4);
        } else {
          Alert.alert('Registration failed', result.error || 'Please try again.');
        }
      } catch (err) {
        Alert.alert('Error', err.message);
      } finally {
        setSubmitting(false);
      }
      return;
    }
    setStep(s => s + 1);
  };

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient colors={['#1E3A5F', '#2563EB']} style={styles.header}>
        <TouchableOpacity onPress={() => step > 0 ? setStep(s => s - 1) : navigation?.goBack()}>
          <Text style={styles.backTxt}>← {step > 0 ? 'Back' : 'Go Back'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Register as Transporter</Text>
        <Text style={styles.headerSub}>Join our logistics network & earn more</Text>
      </LinearGradient>

      {/* Progress */}
      <View style={styles.stepWrap}>
        <StepBar step={step} total={STEPS.length} />
        <Text style={styles.stepLabel}>{STEPS[step]}</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>

        {/* Step 0: Type */}
        {step === 0 && (
          <View>
            <Text style={styles.stepTitle}>Are you registering as...?</Text>
            <TouchableOpacity style={[styles.typeCard, regType === 'individual' && styles.typeCardActive]}
              onPress={() => setRegType('individual')}>
              <Text style={styles.typeEmoji}>👨‍🚚</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.typeLabel}>Individual Transporter</Text>
                <Text style={styles.typeSub}>Own 1-3 vehicles, work independently</Text>
              </View>
              {regType === 'individual' && <Text style={styles.typeCheck}>✓</Text>}
            </TouchableOpacity>
            <TouchableOpacity style={[styles.typeCard, regType === 'fleet' && styles.typeCardActive]}
              onPress={() => setRegType('fleet')}>
              <Text style={styles.typeEmoji}>🚛</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.typeLabel}>Fleet / Logistics Partner</Text>
                <Text style={styles.typeSub}>4+ vehicles, dedicated agri-logistics</Text>
              </View>
              {regType === 'fleet' && <Text style={styles.typeCheck}>✓</Text>}
            </TouchableOpacity>

            <LinearGradient colors={['#EFF6FF', '#DBEAFE']} style={styles.benefitCard}>
              <Text style={styles.benefitTitle}>✅ Why Join Cropizy Transport?</Text>
              {['Get matched with nearby cargo automatically', 'Fixed fair rates — no middlemen', 'Payment within 24 hrs of delivery', 'Grow your earnings by 30-40%'].map(b => (
                <View key={b} style={styles.benefitRow}>
                  <Text style={styles.benefitDot}>•</Text>
                  <Text style={styles.benefitTxt}>{b}</Text>
                </View>
              ))}
            </LinearGradient>
          </View>
        )}

        {/* Step 1: Vehicles */}
        {step === 1 && (
          <View>
            <Text style={styles.stepTitle}>Select your vehicle type(s)</Text>
            <Text style={styles.stepSub}>Select all that apply</Text>
            <View style={styles.vehicleGrid}>
              {VEHICLE_TYPES.map(v => {
                const selected = selectedVehicles.includes(v.id);
                return (
                  <TouchableOpacity key={v.id} style={[styles.vehicleCard, selected && styles.vehicleCardActive]}
                    onPress={() => toggleVehicle(v.id)}>
                    {selected && <View style={styles.vehicleCheck}><Text style={styles.vehicleCheckTxt}>✓</Text></View>}
                    <Text style={styles.vehicleEmoji}>{v.emoji}</Text>
                    <Text style={[styles.vehicleLabel, selected && styles.vehicleLabelActive]}>{v.label}</Text>
                    <Text style={styles.vehicleCapacity}>{v.capacity}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.fieldLabel}>Preferred Routes (optional)</Text>
            <View style={styles.routeGrid}>
              {ROUTES.map(r => (
                <TouchableOpacity key={r} style={[styles.routePill, selectedRoutes.includes(r) && styles.routePillActive]}
                  onPress={() => toggleRoute(r)}>
                  <Text style={[styles.routeTxt, selectedRoutes.includes(r) && styles.routeTxtActive]}>{r}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Step 2: Personal Details */}
        {step === 2 && (
          <View>
            <Text style={styles.stepTitle}>Your Details</Text>
            {[
              { label: 'Full Name *', val: name, set: setName, placeholder: 'As on Aadhaar' },
              { label: 'Mobile Number *', val: phone, set: setPhone, placeholder: '+91', kb: 'phone-pad' },
              { label: 'City / District *', val: city, set: setCity, placeholder: 'e.g. Ludhiana' },
              { label: 'Driving Licence No.', val: dlNumber, set: setDlNumber, placeholder: 'HR-0120110012345' },
              { label: 'RC Number (Vehicle)', val: rcNumber, set: setRcNumber, placeholder: 'HR01AB1234' },
            ].map(f => (
              <View key={f.label} style={styles.fieldWrap}>
                <Text style={styles.fieldLabel}>{f.label}</Text>
                <TextInput style={styles.input} placeholder={f.placeholder} value={f.val}
                  onChangeText={f.set} keyboardType={f.kb || 'default'} />
              </View>
            ))}
          </View>
        )}

        {/* Step 3: Documents */}
        {step === 3 && (
          <View>
            <Text style={styles.stepTitle}>Upload Documents</Text>
            <Text style={styles.stepSub}>All documents are verified within 24 hours</Text>
            {[
              { label: 'Driving Licence', done: docDl, toggle: setDocDl, req: true },
              { label: 'Vehicle RC Book', done: docRc, toggle: setDocRc, req: true },
              { label: 'Vehicle Insurance', done: docInsurance, toggle: setDocInsurance, req: false },
            ].map(doc => (
              <View key={doc.label} style={[styles.docCard, doc.done && styles.docCardDone]}>
                <View style={styles.docRow}>
                  <Text style={styles.docLabel}>{doc.label} {doc.req && '*'}</Text>
                  {doc.done && <View style={styles.docDone}><Text style={styles.docDoneTxt}>✅ Uploaded</Text></View>}
                </View>
                {!doc.done && (
                  <TouchableOpacity style={styles.uploadBtn} onPress={() => doc.toggle(true)}>
                    <Text style={styles.uploadBtnTxt}>📸 Upload Photo / PDF</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
            <Text style={styles.privacyNote}>🔒 Documents are encrypted and used only for verification.</Text>
          </View>
        )}

        {/* Step 4: Done */}
        {step === 4 && (
          <LinearGradient colors={['#2563EB', '#1E3A5F']} style={styles.successCard}>
            <Text style={styles.successEmoji}>🎉</Text>
            <Text style={styles.successTitle}>Registration Submitted!</Text>
            <Text style={styles.successSub}>Your profile is under review. You'll be approved within 24 hours and start receiving transport requests.</Text>
            <View style={styles.successSteps}>
              {['Profile verified by team', 'Vehicle inspection scheduled', 'App activated for bookings', 'First order in 1-3 days'].map((s, i) => (
                <View key={s} style={styles.successStep}>
                  <View style={styles.successStepNum}><Text style={styles.successStepNumTxt}>{i + 1}</Text></View>
                  <Text style={styles.successStepTxt}>{s}</Text>
                </View>
              ))}
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('MainApp')} style={styles.goHomeBtn}>
              <Text style={styles.goHomeTxt}>Go to Home</Text>
            </TouchableOpacity>
          </LinearGradient>
        )}

      </ScrollView>

      {/* Bottom Nav */}
      {step < 4 && (
        <View style={styles.bottomNav}>
          <TouchableOpacity style={styles.nextBtn} onPress={next}>
            <LinearGradient colors={['#2563EB', '#1E3A5F']} style={styles.nextGrad}>
              {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.nextTxt}>{step === 3 ? 'Submit Registration' : 'Continue →'}</Text>}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

/* ─── Styles ─────────────────────────────────────────── */
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F0F4FF' },
  header: { paddingTop: 52, paddingBottom: 16, paddingHorizontal: 20 },
  backTxt: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 8 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 },

  stepWrap: { backgroundColor: '#fff', paddingVertical: 14, paddingHorizontal: 20, alignItems: 'center' },
  stepBar: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  stepDot: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#E5E7EB', alignItems: 'center', justifyContent: 'center' },
  stepDotActive: { backgroundColor: '#93C5FD' },
  stepDotCurrent: { backgroundColor: '#2563EB' },
  stepCheck: { fontSize: 14, color: '#fff', fontWeight: '800' },
  stepNum: { fontSize: 12, fontWeight: '700', color: '#9CA3AF' },
  stepNumActive: { color: '#fff' },
  stepLine: { flex: 1, height: 3, backgroundColor: '#E5E7EB', marginHorizontal: 2 },
  stepLineActive: { backgroundColor: '#2563EB' },
  stepLabel: { fontSize: 13, fontWeight: '700', color: '#2563EB' },

  stepTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 6 },
  stepSub: { fontSize: 13, color: COLORS.textLight, marginBottom: 16 },

  typeCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 16, marginBottom: 12, borderWidth: 2, borderColor: '#E5E7EB', gap: 12 },
  typeCardActive: { borderColor: '#2563EB', backgroundColor: '#EFF6FF' },
  typeEmoji: { fontSize: 30 },
  typeLabel: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  typeSub: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  typeCheck: { fontSize: 18, color: '#2563EB', fontWeight: '800' },

  benefitCard: { borderRadius: RADIUS.lg, padding: 16, marginTop: 8 },
  benefitTitle: { fontSize: 14, fontWeight: '800', color: '#1E40AF', marginBottom: 10 },
  benefitRow: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  benefitDot: { color: '#2563EB', fontWeight: '800' },
  benefitTxt: { fontSize: 13, color: '#1E3A5F', flex: 1 },

  vehicleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  vehicleCard: { width: '47%', backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 14, alignItems: 'center', borderWidth: 2, borderColor: 'transparent', ...SHADOW.sm },
  vehicleCardActive: { borderColor: '#2563EB', backgroundColor: '#EFF6FF' },
  vehicleCheck: { position: 'absolute', top: 8, right: 8, width: 20, height: 20, borderRadius: 10, backgroundColor: '#2563EB', alignItems: 'center', justifyContent: 'center' },
  vehicleCheckTxt: { fontSize: 11, color: '#fff', fontWeight: '800' },
  vehicleEmoji: { fontSize: 32, marginBottom: 6 },
  vehicleLabel: { fontSize: 12, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
  vehicleLabelActive: { color: '#2563EB' },
  vehicleCapacity: { fontSize: 11, color: COLORS.textFaint, marginTop: 2, textAlign: 'center' },

  fieldLabel: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 8 },
  routeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  routePill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F0F4FF', borderWidth: 1.5, borderColor: 'transparent' },
  routePillActive: { backgroundColor: '#EFF6FF', borderColor: '#2563EB' },
  routeTxt: { fontSize: 12, fontWeight: '600', color: COLORS.textFaint },
  routeTxtActive: { color: '#2563EB' },

  fieldWrap: { marginBottom: 14 },
  input: { borderWidth: 1.5, borderColor: '#E0E7E3', borderRadius: RADIUS.md, padding: 12, fontSize: 14, color: COLORS.text, backgroundColor: '#fff' },

  docCard: { backgroundColor: '#fff', borderRadius: RADIUS.lg, padding: 16, marginBottom: 12, borderWidth: 2, borderColor: '#E5E7EB', ...SHADOW.sm },
  docCardDone: { borderColor: '#86EFAC' },
  docRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  docLabel: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  docDone: { backgroundColor: '#D1FAE5', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  docDoneTxt: { fontSize: 12, fontWeight: '600', color: '#065F46' },
  uploadBtn: { backgroundColor: '#F0F4FF', borderRadius: RADIUS.md, padding: 12, alignItems: 'center', borderWidth: 1.5, borderColor: '#BFDBFE', borderStyle: 'dashed' },
  uploadBtnTxt: { fontSize: 13, fontWeight: '600', color: '#2563EB' },
  privacyNote: { fontSize: 12, color: COLORS.textFaint, textAlign: 'center', marginTop: 8 },

  successCard: { borderRadius: RADIUS.xl, padding: 28, alignItems: 'center', marginTop: 10 },
  successEmoji: { fontSize: 56, marginBottom: 12 },
  successTitle: { fontSize: 24, fontWeight: '800', color: '#fff', marginBottom: 8 },
  successSub: { fontSize: 14, color: 'rgba(255,255,255,0.85)', textAlign: 'center', marginBottom: 24 },
  successSteps: { width: '100%', gap: 10, marginBottom: 24 },
  successStep: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  successStepNum: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  successStepNumTxt: { fontSize: 14, fontWeight: '800', color: '#fff' },
  successStepTxt: { fontSize: 14, color: 'rgba(255,255,255,0.9)' },
  goHomeBtn: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 28, paddingVertical: 12, borderRadius: RADIUS.md },
  goHomeTxt: { fontSize: 15, fontWeight: '700', color: '#fff' },

  bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#E5E7EB' },
  nextBtn: { borderRadius: RADIUS.md, overflow: 'hidden' },
  nextGrad: { paddingVertical: 14, alignItems: 'center' },
  nextTxt: { fontSize: 16, fontWeight: '800', color: '#fff' },
});
