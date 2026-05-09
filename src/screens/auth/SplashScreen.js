import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS } from '../../theme/colors';

export default function SplashScreen({ navigation }) {
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 900, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => navigation.replace('Language'), 2600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      {/* Background circles for depth */}
      <View style={styles.circle1} />
      <View style={styles.circle2} />

      <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.logoBox}>
          <Text style={styles.logoEmoji}>🌱</Text>
        </View>
        <Text style={styles.title}>Cropizy</Text>
        <Text style={styles.tagline}>Rural Commerce, Redefined</Text>

        <View style={styles.pillRow}>
          <View style={styles.pill}><Text style={styles.pillText}>🌾 Crops</Text></View>
          <View style={styles.pill}><Text style={styles.pillText}>🐄 Livestock</Text></View>
          <View style={styles.pill}><Text style={styles.pillText}>🚚 Transport</Text></View>
        </View>
      </Animated.View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Made for Bharat 🇮🇳</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle1: {
    position: 'absolute', top: -80, right: -80,
    width: 280, height: 280, borderRadius: 140,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  circle2: {
    position: 'absolute', bottom: -60, left: -60,
    width: 220, height: 220, borderRadius: 110,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  content:   { alignItems: 'center' },
  logoBox: {
    width: 100, height: 100, borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)',
  },
  logoEmoji: { fontSize: 52 },
  title: {
    fontSize: 44, fontWeight: '800', color: '#fff',
    letterSpacing: 1, marginBottom: 8,
  },
  tagline: {
    fontSize: 15, color: 'rgba(255,255,255,0.75)',
    letterSpacing: 0.5, marginBottom: 36,
  },
  pillRow: { flexDirection: 'row', gap: 8 },
  pill: {
    paddingHorizontal: 14, paddingVertical: 7,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 999, borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  pillText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  footer: { position: 'absolute', bottom: 48 },
  footerText: { color: 'rgba(255,255,255,0.5)', fontSize: 13 },
});
