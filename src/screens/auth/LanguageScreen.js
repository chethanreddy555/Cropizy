import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOW } from '../../theme/colors';

const LANGUAGES = [
  { code: 'en', label: 'English',  native: 'English',   flag: '🇬🇧' },
  { code: 'hi', label: 'Hindi',    native: 'हिंदी',       flag: '🇮🇳' },
  { code: 'mr', label: 'Marathi',  native: 'मराठी',       flag: '🇮🇳' },
  { code: 'te', label: 'Telugu',   native: 'తెలుగు',      flag: '🇮🇳' },
  { code: 'ta', label: 'Tamil',    native: 'தமிழ்',       flag: '🇮🇳' },
];

export default function LanguageScreen({ navigation }) {
  const [selected, setSelected] = useState('en');

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoBox}>
          <Text style={{ fontSize: 28 }}>🌱</Text>
        </View>
        <Text style={styles.title}>Choose Your Language</Text>
        <Text style={styles.subtitle}>अपनी भाषा चुनें</Text>
      </View>

      {/* Language list */}
      <FlatList
        data={LANGUAGES}
        keyExtractor={(item) => item.code}
        style={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const active = selected === item.code;
          return (
            <TouchableOpacity
              style={[styles.langCard, active && styles.langCardActive]}
              onPress={() => setSelected(item.code)}
              activeOpacity={0.8}
            >
              <View style={[styles.flagBox, active && styles.flagBoxActive]}>
                <Text style={styles.flag}>{item.flag}</Text>
              </View>
              <View style={styles.langText}>
                <Text style={[styles.langLabel, active && styles.langLabelActive]}>
                  {item.label}
                </Text>
                <Text style={[styles.langNative, active && styles.langNativeActive]}>
                  {item.native}
                </Text>
              </View>
              <View style={[styles.radio, active && styles.radioActive]}>
                {active && <View style={styles.radioDot} />}
              </View>
            </TouchableOpacity>
          );
        }}
      />

      {/* CTA */}
      <TouchableOpacity
        style={styles.btn}
        onPress={() => navigation.navigate('OTPLogin')}
        activeOpacity={0.88}
      >
        <Text style={styles.btnText}>Continue  →</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 20, paddingTop: 56 },
  header: { alignItems: 'center', marginBottom: 28 },
  logoBox: {
    width: 64, height: 64, borderRadius: 18,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  title: { fontSize: FONTS.xxl, fontWeight: '800', color: COLORS.textDark, marginBottom: 6 },
  subtitle: { fontSize: FONTS.sm, color: COLORS.textLight },
  list: { flex: 1 },
  langCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: 16, marginBottom: 10,
    borderWidth: 2, borderColor: 'transparent',
    ...SHADOW.sm,
  },
  langCardActive: {
    borderColor: COLORS.primary, backgroundColor: COLORS.primaryFaint,
  },
  flagBox: {
    width: 44, height: 44, borderRadius: RADIUS.md,
    backgroundColor: COLORS.bg, alignItems: 'center',
    justifyContent: 'center', marginRight: 14,
  },
  flagBoxActive: { backgroundColor: COLORS.primaryLight },
  flag: { fontSize: 22 },
  langText: { flex: 1 },
  langLabel: { fontSize: FONTS.lg, fontWeight: '700', color: COLORS.textDark },
  langLabelActive: { color: COLORS.primary },
  langNative: { fontSize: FONTS.sm, color: COLORS.textLight, marginTop: 2 },
  langNativeActive: { color: COLORS.primaryMid },
  radio: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 2, borderColor: COLORS.borderMid,
    alignItems: 'center', justifyContent: 'center',
  },
  radioActive: { borderColor: COLORS.primary },
  radioDot: {
    width: 11, height: 11, borderRadius: 6,
    backgroundColor: COLORS.primary,
  },
  btn: {
    backgroundColor: COLORS.primary, borderRadius: RADIUS.lg,
    paddingVertical: 17, alignItems: 'center',
    marginTop: 16, ...SHADOW.md,
  },
  btnText: { color: '#fff', fontSize: FONTS.lg, fontWeight: '800' },
});
