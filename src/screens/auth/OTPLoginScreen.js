import React, { useState, useRef, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Animated,
  ActivityIndicator,
} from 'react-native';
import { FirebaseRecaptchaVerifierModal } from 'expo-firebase-recaptcha';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { firebaseConfig } from '../../firebase/config';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';
import { normalizePhone, isValidPhone, isValidOTP } from '../../utils/formatters';

const STEPS = { PHONE: 'PHONE', OTP: 'OTP' };

export default function OTPLoginScreen() {
  const { sendOTP, verifyOTP, isLoading } = useAuth();

  const [step, setStep] = useState(STEPS.PHONE);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [resendCountdown, setResendCountdown] = useState(0);
  const [verificationId, setVerificationId] = useState(null);

  const recaptchaVerifier = useRef(null);
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const otpRefs = useRef([]);
  const countdownRef = useRef(null);

  const shake = useCallback(() => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  }, [shakeAnim]);

  const startResendCountdown = useCallback(() => {
    clearInterval(countdownRef.current);
    setResendCountdown(30);
    countdownRef.current = setInterval(() => {
      setResendCountdown(prev => {
        if (prev <= 1) { clearInterval(countdownRef.current); return 0; }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const handleSendOTP = useCallback(async () => {
    setError('');
    const normalized = normalizePhone(phone);
    if (!isValidPhone(phone)) {
      setError('Enter a valid 10-digit mobile number');
      shake();
      return;
    }
    try {
      const vid = await sendOTP(normalized, recaptchaVerifier.current);
      setVerificationId(vid);
      setStep(STEPS.OTP);
      startResendCountdown();
    } catch (err) {
      setError(err.message || 'Failed to send OTP. Try again.');
      shake();
    }
  }, [phone, sendOTP, shake, startResendCountdown]);

  const handleVerifyOTP = useCallback(async (code) => {
    const finalCode = code || otp.join('');
    if (!isValidOTP(finalCode)) {
      setError('Enter the 6-digit OTP');
      shake();
      return;
    }
    setError('');
    try {
      await verifyOTP(finalCode, verificationId);
    } catch (err) {
      setError('Incorrect OTP. Please try again.');
      shake();
      setOtp(['', '', '', '', '', '']);
      otpRefs.current[0]?.focus();
    }
  }, [otp, verifyOTP, verificationId, shake]);

  const handleResend = useCallback(async () => {
    if (resendCountdown > 0) return;
    setOtp(['', '', '', '', '', '']);
    setError('');
    try {
      const vid = await sendOTP(normalizePhone(phone), recaptchaVerifier.current);
      setVerificationId(vid);
      startResendCountdown();
    } catch (err) {
      setError('Failed to resend OTP.');
    }
  }, [resendCountdown, phone, sendOTP, startResendCountdown]);

  const handleOtpChange = useCallback((text, index) => {
    const digit = text.replace(/[^0-9]/g, '').slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
    if (next.every(d => d !== '')) {
      handleVerifyOTP(next.join(''));
    }
  }, [otp, handleVerifyOTP]);

  const handleOtpKeyPress = useCallback((key, index) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  }, [otp]);

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <FirebaseRecaptchaVerifierModal
        ref={recaptchaVerifier}
        firebaseConfig={firebaseConfig}
        attemptInvisibleVerification
      />

      <LinearGradient colors={['#0F4526', '#1A6B3C']} style={styles.header}>
        <Text style={styles.logo}>🌱 Cropizy</Text>
        <Text style={styles.tagline}>India's Agri Marketplace</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Animated.View style={[styles.card, { transform: [{ translateX: shakeAnim }] }]}>

          {step === STEPS.PHONE ? (
            <>
              <Text style={styles.title}>Login / Register</Text>
              <Text style={styles.subtitle}>Enter your mobile number to continue</Text>

              <View style={styles.inputRow}>
                <View style={styles.countryCode}>
                  <Text style={styles.countryCodeText}>🇮🇳 +91</Text>
                </View>
                <TextInput
                  style={styles.phoneInput}
                  placeholder="10-digit mobile number"
                  placeholderTextColor={COLORS.textFaint}
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={phone}
                  onChangeText={t => { setPhone(t.replace(/[^0-9]/g, '')); setError(''); }}
                  autoFocus
                  returnKeyType="done"
                  onSubmitEditing={handleSendOTP}
                />
              </View>

              {!!error && <Text style={styles.errorText}>{error}</Text>}

              <TouchableOpacity
                style={[styles.primaryBtn, isLoading && styles.disabledBtn]}
                onPress={handleSendOTP}
                disabled={isLoading}
                activeOpacity={0.8}
              >
                {isLoading
                  ? <ActivityIndicator color="#fff" />
                  : <Text style={styles.primaryBtnText}>Get OTP</Text>
                }
              </TouchableOpacity>

              <Text style={styles.disclaimer}>
                By continuing, you agree to Cropizy's Terms & Privacy Policy
              </Text>
            </>
          ) : (
            <>
              <TouchableOpacity
                style={styles.backBtn}
                onPress={() => { setStep(STEPS.PHONE); setError(''); setOtp(['','','','','','']); }}
              >
                <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
                <Text style={styles.backText}>Change number</Text>
              </TouchableOpacity>

              <Text style={styles.title}>Enter OTP</Text>
              <Text style={styles.subtitle}>Sent to +91 {phone}</Text>

              <View style={styles.otpRow}>
                {otp.map((digit, i) => (
                  <TextInput
                    key={i}
                    ref={ref => otpRefs.current[i] = ref}
                    style={[styles.otpBox, digit && styles.otpBoxFilled]}
                    value={digit}
                    onChangeText={text => handleOtpChange(text, i)}
                    onKeyPress={({ nativeEvent }) => handleOtpKeyPress(nativeEvent.key, i)}
                    keyboardType="numeric"
                    maxLength={1}
                    textAlign="center"
                    autoFocus={i === 0}
                  />
                ))}
              </View>

              {!!error && <Text style={styles.errorText}>{error}</Text>}

              <TouchableOpacity
                style={[styles.primaryBtn, isLoading && styles.disabledBtn]}
                onPress={() => handleVerifyOTP()}
                disabled={isLoading}
                activeOpacity={0.8}
              >
                {isLoading
                  ? <ActivityIndicator color="#fff" />
                  : <Text style={styles.primaryBtnText}>Verify OTP</Text>
                }
              </TouchableOpacity>

              <TouchableOpacity onPress={handleResend} disabled={resendCountdown > 0} style={styles.resendRow}>
                <Text style={[styles.resendText, resendCountdown > 0 && styles.resendDisabled]}>
                  {resendCountdown > 0 ? `Resend OTP in ${resendCountdown}s` : 'Resend OTP'}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  header: { paddingTop: 64, paddingBottom: 36, alignItems: 'center' },
  logo: { fontSize: 34, fontFamily: FONTS.bold, color: '#fff' },
  tagline: { fontSize: 14, color: '#B8D4C0', marginTop: 4, fontFamily: FONTS.regular },
  body: { flexGrow: 1, padding: 20, justifyContent: 'center' },
  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 24, ...SHADOW.md,
  },
  title: { fontSize: 22, fontFamily: FONTS.bold, color: COLORS.textDark, marginBottom: 6 },
  subtitle: { fontSize: 14, fontFamily: FONTS.regular, color: COLORS.textLight, marginBottom: 24 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: RADIUS.md,
    overflow: 'hidden', marginBottom: 8,
  },
  countryCode: {
    paddingHorizontal: 12, paddingVertical: 14,
    backgroundColor: COLORS.primaryFaint,
    borderRightWidth: 1, borderRightColor: COLORS.border,
  },
  countryCodeText: { fontSize: 15, fontFamily: FONTS.medium, color: COLORS.textDark },
  phoneInput: {
    flex: 1, paddingHorizontal: 14, paddingVertical: 14,
    fontSize: 16, fontFamily: FONTS.medium, color: COLORS.textDark,
  },
  otpRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  otpBox: {
    width: 46, height: 56, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: RADIUS.md, fontSize: 22, fontFamily: FONTS.bold, color: COLORS.textDark,
    backgroundColor: COLORS.bg,
  },
  otpBoxFilled: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryFaint },
  errorText: { color: COLORS.error, fontSize: 13, fontFamily: FONTS.regular, marginBottom: 10, textAlign: 'center' },
  primaryBtn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.md,
    paddingVertical: 16, alignItems: 'center', marginTop: 8,
  },
  disabledBtn: { opacity: 0.6 },
  primaryBtnText: { color: '#fff', fontSize: 16, fontFamily: FONTS.bold },
  disclaimer: { fontSize: 11, color: COLORS.textFaint, textAlign: 'center', marginTop: 16, fontFamily: FONTS.regular },
  backBtn: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  backText: { color: COLORS.primary, fontSize: 14, fontFamily: FONTS.medium, marginLeft: 6 },
  resendRow: { alignItems: 'center', marginTop: 16 },
  resendText: { color: COLORS.primary, fontSize: 14, fontFamily: FONTS.medium },
  resendDisabled: { color: COLORS.textFaint },
});
