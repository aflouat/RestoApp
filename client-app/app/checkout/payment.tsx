import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { t, formatPrice } from '../../constants/i18n';
import { useCartStore } from '../../lib/store/cartStore';
import { useAuthStore } from '../../lib/store/authStore';
import { createOrder } from '../../lib/api/orders';
import type { PaymentMethod } from '../../lib/supabase';

const PAYMENT_OPTIONS: { id: PaymentMethod; nameAr: string; nameFr: string; emoji: string; hint?: string }[] = [
  { id: 'bankily', nameAr: 'بانكيلي', nameFr: 'Bankily', emoji: '📱', hint: 'Mauritel' },
  { id: 'masrivi', nameAr: 'مصرفي', nameFr: 'Masrivi', emoji: '📲', hint: 'Chinguitel' },
  { id: 'sedad', nameAr: 'سداد', nameFr: 'Sedad', emoji: '🏦', hint: 'BCM' },
  { id: 'cash', nameAr: 'نقداً عند الاستلام', nameFr: 'Cash à la livraison', emoji: '💵' },
];

export default function PaymentScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { items, restaurantId, total, deliveryFee, clearCart } = useCartStore();
  const [selected, setSelected] = useState<PaymentMethod>('bankily');
  const [loading, setLoading] = useState(false);

  // Require auth to place order
  React.useEffect(() => {
    if (!user) router.replace('/(auth)/login');
  }, [user]);

  async function handleConfirm() {
    if (!user || !restaurantId) return;
    setLoading(true);

    // F5: Mock Bankily — délai 2s simulant la vérification
    if (selected === 'bankily' || selected === 'masrivi' || selected === 'sedad') {
      await new Promise((r) => setTimeout(r, 2000));
    }

    try {
      const order = await createOrder({
        userId: user.id,
        restaurantId,
        items: items.map((c) => ({
          menuItemId: c.item.id,
          quantity: c.quantity,
          unitPriceMru: c.item.price_mru,
        })),
        totalMru: total(),
        deliveryFeeMru: deliveryFee(),
        paymentMethod: selected,
      });
      clearCart();
      router.replace(`/checkout/confirmation?orderId=${order.id}`);
    } catch (e: any) {
      Alert.alert('خطأ', e.message ?? 'حدث خطأ ما');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </Pressable>
        <Text style={styles.title}>{t('paymentMethod')}</Text>
      </View>

      <View style={styles.content}>
        {PAYMENT_OPTIONS.map((opt) => (
          <Pressable
            key={opt.id}
            style={[styles.option, selected === opt.id && styles.optionSelected]}
            onPress={() => setSelected(opt.id)}
          >
            <View style={styles.optionLeft}>
              <Text style={styles.optionEmoji}>{opt.emoji}</Text>
            </View>
            <View style={styles.optionInfo}>
              <Text style={styles.optionNameAr}>{opt.nameAr}</Text>
              <Text style={styles.optionNameFr}>{opt.nameFr}{opt.hint ? ` · ${opt.hint}` : ''}</Text>
            </View>
            <View style={[styles.radio, selected === opt.id && styles.radioSelected]} />
          </Pressable>
        ))}

        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>{t('total')}</Text>
          <Text style={styles.totalValue}>{formatPrice(total())}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable
          style={[styles.btn, loading && styles.btnDisabled]}
          onPress={handleConfirm}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <Text style={styles.btnText}>{t('confirmPayment')}</Text>
          )}
        </Pressable>
        {loading && (
          <Text style={styles.processingText}>{t('processing')}</Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    padding: 16,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: { marginLeft: 0, marginRight: 12 },
  backIcon: { fontSize: 22, color: Colors.white },
  title: { color: Colors.white, fontSize: 20, fontWeight: '700', flex: 1, textAlign: 'right' },
  content: { padding: 16, flex: 1 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionSelected: { borderColor: Colors.accent },
  optionLeft: { marginLeft: 12 },
  optionEmoji: { fontSize: 28 },
  optionInfo: { flex: 1 },
  optionNameAr: { fontSize: 16, fontWeight: '700', color: Colors.primary, textAlign: 'right' },
  optionNameFr: { fontSize: 12, color: Colors.textSecondary, textAlign: 'right' },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  radioSelected: { borderColor: Colors.accent, backgroundColor: Colors.accent },
  totalCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  totalLabel: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  totalValue: { fontSize: 20, fontWeight: '800', color: Colors.primary },
  footer: { padding: 16, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.border },
  btn: { backgroundColor: Colors.accent, borderRadius: 14, padding: 16, alignItems: 'center' },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  processingText: { textAlign: 'center', color: Colors.textSecondary, fontSize: 13, marginTop: 8 },
});
