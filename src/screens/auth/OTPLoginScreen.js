import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, KeyboardAvoidingView,
  Platform, Animated,
} from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

export default function OTPLoginScreen({ navigation }) {
  const [phone, setPhone]   = useState('');
  const [otp, setOtp]       = useState('');
  const [step, setStep]     = useState('phone');
  const [loading, setLoading] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6,   duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,   duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleSendOTP = () => {
    if (phone.length !== 10) { shake(); Alert.alert('Invalid', 'Enter a valid 10-digit number'); return; }
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep('otp'); }, 1200);
  };

  const handleVerifyOTP = () => {
    if (otp.length !== 6) { shake(); Alert.alert('Invalid', 'Enter the 6-digit OTP'); return; }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (otp === '123456') navigation.navigate('Signup');
      else { shake(); Alert.alert('Wrong OTP', 'Use 123456 for testing'); }
    }, 1200);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Top decoration */}
      <View style={styles.topBar} />

      <View style={styles.inner}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoMini}>
            <Text style={{ fontSize: 22 }}>🌱</Text>
          </View>
          <Text style={styles.title}>
            {step === 'phone' ? 'Welcome to Cropizy' : 'Verify your number'}
          </Text>
          <Text style={styles.subtitle}>
            {step === 'phone'
              ? 'India\'s smartest crop & livestock platform'
              : `OTP sent to +91 ${phone} — use 123456 for testing`}
          </Text>
        </View>

        {/* Input card */}
        <Animated.View style={[styles.card, { transform: [{ translateX: shakeAnim }] }]}>
          {step === 'phone' ? (
            <>
              <Text style={styles.label}>Mobile Number</Text>
              <View style={styles.phoneRow}>
                <View style={styles.countryChip}>
                  <Text style={styles.countryText}>🇮🇳 +91</Text>
                </View>
                <TextInput
                  style={styles.phoneInput}
                  placeholder="98765 43210"
                  placeholderTextColor={COLORS.textFaint}
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={phone}
                  onChangeText={setPhone}
                  autoFocus
                />
              </View>
            </>
          ) : (
            <>
              <Text style={styles.label}>Enter OTP</Text>
              <TextInput
                style={styles.otpInput}
                placeholder="• • • • • •"
                placeholderTextColor={COLORS.textFaint}
                keyboardType="number-pad"
                maxLength={6}
                value={otp}
                onChangeText={setOtp}
                autoFocus
              />
            </>
          )}

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnLoading]}
            onPress={step === 'phone' ? handleSendOTP : handleVerifyOTP}
            disabled={loading}
            activeOpacity={0.85}
          >
            <Text style={styles.btnText}>
              {loading ? '⏳  Please wait...' : step === 'phone' ? 'Send OTP →' : 'Verify & Continue →'}
            </Text>
          </TouchableOpacity>

          {step === 'otp' && (
            <TouchableOpacity onPress={() => { setStep('phone'); setOtp(''); }} style={styles.changeLink}>
              <Text style={styles.changeLinkText}>← Change number</Text>
            </TouchableOpacity>
          )}
        </Animated.View>

        <Text style={styles.terms}>
          By continuing you agree to our{' '}
          <Text style={styles.termsLink}>Terms of Service</Text>
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: COLORS.bg },
  topBar: {
    height: 6, backgroundColor: COLORS.primary,
  },
  inner: {
    flex: 1, padding: 24, justifyContent: 'center',
  },
  header:    { alignItems: 'center', marginBottom: 32 },
  logoMini: {
    width: 52, height: 52, borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: FONTS.xxl, fontWeight: '800',
    color: COLORS.textDark, textAlign: 'center', marginBottom: 8,
  },
  subtitle: {
    fontSize: FONTS.sm, color: COLORS.textLight,
    textAlign: 'center', lineHeight: 20,
  },
  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl,
    padding: 24, ...SHADOW.md,
  },
  label: {
    fontSize: FONTS.sm, fontWeight: '700',
    color: COLORS.textMid, marginBottom: 10,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  phoneRow: { flexDirection: 'row', marginBottom: 20 },
  countryChip: {
    backgroundColor: COLORS.primaryLight, borderRadius: RADIUS.md,
    paddingHorizontal: 14, justifyContent: 'center',
    marginRight: 10, borderWidth: 1.5, borderColor: COLORS.border,
  },
  countryText: { fontSize: FONTS.md, fontWeight: '700', color: COLORS.primary },
  phoneInput: {
    flex: 1, fontSize: 20, fontWeight: '700',
    color: COLORS.textDark, borderWidth: 1.5,
    borderColor: COLORS.border, borderRadius: RADIUS.md,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: COLORS.bg,
  },
  otpInput: {
    fontSize: 28, fontWeight: '800', textAlign: 'center',
    letterSpacing: 12, color: COLORS.primary,
    borderWidth: 2, borderColor: COLORS.primaryLight,
    borderRadius: RADIUS.md, paddingVertical: 14,
    backgroundColor: COLORS.primaryFaint, marginBottom: 20,
  },
  btn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.lg,
    paddingVertical: 16, alignItems: 'center',
  },
  btnLoading: { backgroundColor: COLORS.primaryMid },
  btnText: { color: '#fff', fontSize: FONTS.lg, fontWeight: '800' },
  changeLink: { marginTop: 16, alignItems: 'center' },
  changeLinkText: { color: COLORS.primary, fontSize: FONTS.sm, fontWeight: '600' },
  terms: {
    textAlign: 'center', color: COLORS.textFaint,
    fontSize: FONTS.xs, marginTop: 24,
  },
  termsLink: { color: COLORS.primary, fontWeight: '600' },
});
