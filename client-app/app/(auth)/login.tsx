import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
  ScrollView,
} from 'react-native';
import { Colors } from '../../constants/colors';
import { t } from '../../constants/i18n';
import { useAuthStore } from '../../lib/store/authStore';

export default function LoginScreen() {
  const { signInWithOTP, verifyOTP, signInAnonymously } = useAuthStore();
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);

  async function handleDevBypass() {
    setLoading(true);
    const { error } = await signInAnonymously();
    setLoading(false);
    if (error) Alert.alert('خطأ', error);
  }

  async function handleSendCode() {
    if (!phone.trim()) return;
    setLoading(true);
    const { error } = await signInWithOTP(phone.trim());
    setLoading(false);
    if (error) {
      Alert.alert('خطأ', error);
    } else {
      setStep('otp');
    }
  }

  async function handleVerify() {
    if (!code.trim()) return;
    setLoading(true);
    const { error } = await verifyOTP(phone.trim(), code.trim());
    setLoading(false);
    if (error) Alert.alert('خطأ', error);
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <View style={styles.logoWrap}>
          <Image
            source={require('../../assets/hamama.jpeg')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.tagline}>منصة التجارة والتوصيل الموريتانية</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          {__DEV__ && (
            <Pressable style={styles.devBtn} onPress={handleDevBypass} disabled={loading}>
              <Text style={styles.devBtnText}>🧪 Connexion test (dev)</Text>
            </Pressable>
          )}

          {step === 'phone' ? (
            <>
              <Text style={styles.label}>{t('enterPhone')}</Text>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder={t('phonePlaceholder')}
                keyboardType="phone-pad"
                textAlign="right"
                placeholderTextColor={Colors.textSecondary}
              />
              <Pressable
                style={[styles.btn, loading && styles.btnDisabled]}
                onPress={handleSendCode}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={Colors.white} />
                ) : (
                  <Text style={styles.btnText}>{t('sendCode')}</Text>
                )}
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.label}>{t('enterCode')}</Text>
              <Text style={styles.phoneHint}>{phone}</Text>
              <TextInput
                style={[styles.input, styles.otpInput]}
                value={code}
                onChangeText={setCode}
                placeholder="_ _ _ _ _ _"
                keyboardType="number-pad"
                textAlign="center"
                maxLength={6}
                placeholderTextColor={Colors.textSecondary}
              />
              <Pressable
                style={[styles.btn, loading && styles.btnDisabled]}
                onPress={handleVerify}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={Colors.white} />
                ) : (
                  <Text style={styles.btnText}>{t('verify')}</Text>
                )}
              </Pressable>
              <Pressable onPress={() => setStep('phone')} style={styles.backLink}>
                <Text style={styles.backLinkText}>← تغيير الرقم</Text>
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.primary },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  logoWrap: { alignItems: 'center', marginBottom: 32 },
  logo: {
    width: 260,
    height: 160,
    borderRadius: 20,
  },
  tagline: {
    fontSize: 14,
    color: Colors.accent,
    marginTop: 8,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 28,
    padding: 28,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  label: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
    textAlign: 'right',
    marginBottom: 14,
  },
  phoneHint: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 12,
  },
  input: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 14,
    padding: 16,
    fontSize: 17,
    color: Colors.primary,
    marginBottom: 16,
    backgroundColor: Colors.background,
  },
  otpInput: {
    fontSize: 28,
    letterSpacing: 12,
    textAlign: 'center',
  },
  btn: {
    backgroundColor: Colors.accent,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: Colors.white, fontSize: 18, fontWeight: '800' },
  backLink: { alignItems: 'center', marginTop: 18 },
  backLinkText: { color: Colors.textSecondary, fontSize: 15 },
  devBtn: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    marginBottom: 18,
  },
  devBtnText: { color: Colors.textSecondary, fontSize: 12 },
});
