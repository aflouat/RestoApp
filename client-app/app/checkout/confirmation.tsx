import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { t } from '../../constants/i18n';

export default function ConfirmationScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.checkEmoji}>✅</Text>
        <Text style={styles.title}>{t('orderConfirmed')}</Text>
        <Text style={styles.orderId}>#{orderId?.slice(0, 8).toUpperCase()}</Text>
        <Text style={styles.subtitle}>
          سيتم تأكيد طلبك من المطعم قريباً
        </Text>

        <Pressable
          style={styles.trackBtn}
          onPress={() => router.push(`/tracking/${orderId}`)}
        >
          <Text style={styles.trackBtnText}>{t('trackOrder')}</Text>
        </Pressable>

        <Pressable
          style={styles.homeLink}
          onPress={() => router.replace('/(tabs)')}
        >
          <Text style={styles.homeLinkText}>العودة للرئيسية</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.primary },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 16,
  },
  checkEmoji: { fontSize: 80, marginBottom: 8 },
  title: { fontSize: 26, fontWeight: '800', color: Colors.white, textAlign: 'center' },
  orderId: {
    fontSize: 14,
    color: Colors.accent,
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.white,
    textAlign: 'center',
    opacity: 0.8,
    marginBottom: 8,
  },
  trackBtn: {
    backgroundColor: Colors.accent,
    borderRadius: 14,
    paddingHorizontal: 40,
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center',
  },
  trackBtnText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  homeLink: { marginTop: 8 },
  homeLinkText: { color: Colors.white, fontSize: 14, opacity: 0.7 },
});
