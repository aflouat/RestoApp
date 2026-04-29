import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { t, formatPrice } from '../../constants/i18n';
import { useCartStore } from '../../lib/store/cartStore';

export default function CartScreen() {
  const router = useRouter();
  const {
    items,
    updateQty,
    removeItem,
    subtotal,
    deliveryFee,
    total,
    canCheckout,
  } = useCartStore();

  function handleCheckout() {
    if (!canCheckout()) {
      Alert.alert('تنبيه', t('minOrderAlert'));
      return;
    }
    router.push('/checkout/payment');
  }

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('myCart')}</Text>
        </View>
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🛒</Text>
          <Text style={styles.emptyText}>{t('emptyCart')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('myCart')}</Text>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {items.map(({ item, quantity }) => (
          <View key={item.id} style={styles.row}>
            <Text style={styles.emoji}>{item.emoji || '🍽️'}</Text>
            <View style={styles.info}>
              <Text style={styles.name}>{item.name_ar}</Text>
              <Text style={styles.price}>{formatPrice(item.price_mru)}</Text>
            </View>
            <View style={styles.qtyRow}>
              <Pressable
                style={styles.qtyBtn}
                onPress={() =>
                  quantity === 1 ? removeItem(item.id) : updateQty(item.id, quantity - 1)
                }
              >
                <Text style={styles.qtyBtnText}>−</Text>
              </Pressable>
              <Text style={styles.qty}>{quantity}</Text>
              <Pressable
                style={[styles.qtyBtn, styles.qtyBtnAdd]}
                onPress={() => updateQty(item.id, quantity + 1)}
              >
                <Text style={[styles.qtyBtnText, { color: Colors.white }]}>+</Text>
              </Pressable>
            </View>
          </View>
        ))}

        {/* Summary */}
        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>{t('subtotal')}</Text>
            <Text style={styles.summaryValue}>{formatPrice(subtotal())}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>{t('deliveryFee')}</Text>
            <Text style={[styles.summaryValue, deliveryFee() === 0 && styles.free]}>
              {deliveryFee() === 0 ? t('free') : formatPrice(deliveryFee())}
            </Text>
          </View>
          {subtotal() > 0 && subtotal() < 500 && (
            <Text style={styles.freeHint}>
              أضف {formatPrice(500 - subtotal())} للحصول على توصيل مجاني
            </Text>
          )}
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>{t('total')}</Text>
            <Text style={styles.totalValue}>{formatPrice(total())}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[styles.checkoutBtn, !canCheckout() && styles.checkoutDisabled]}
          onPress={handleCheckout}
        >
          <Text style={styles.checkoutText}>{t('placeOrder')}</Text>
          <Text style={styles.checkoutTotal}>{formatPrice(total())}</Text>
        </Pressable>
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
  },
  title: { color: Colors.white, fontSize: 20, fontWeight: '700', textAlign: 'right' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyEmoji: { fontSize: 60 },
  emptyText: { fontSize: 16, color: Colors.textSecondary },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 24 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  emoji: { fontSize: 32, marginLeft: 10 },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: '600', color: Colors.primary, textAlign: 'right' },
  price: { fontSize: 13, color: Colors.accent, textAlign: 'right', marginTop: 2 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnAdd: { backgroundColor: Colors.primary },
  qtyBtnText: { fontSize: 16, color: Colors.primary, lineHeight: 20 },
  qty: { fontSize: 16, fontWeight: '700', color: Colors.primary, minWidth: 20, textAlign: 'center' },
  summary: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginTop: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: { fontSize: 14, color: Colors.textSecondary },
  summaryValue: { fontSize: 14, color: Colors.primary, fontWeight: '600' },
  free: { color: Colors.success },
  freeHint: {
    fontSize: 12,
    color: Colors.success,
    textAlign: 'right',
    marginBottom: 8,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 10,
    marginTop: 4,
    marginBottom: 0,
  },
  totalLabel: { fontSize: 16, fontWeight: '700', color: Colors.primary },
  totalValue: { fontSize: 18, fontWeight: '800', color: Colors.primary },
  footer: { padding: 16, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.border },
  checkoutBtn: {
    backgroundColor: Colors.accent,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  checkoutDisabled: { opacity: 0.5 },
  checkoutText: { color: Colors.white, fontSize: 16, fontWeight: '700' },
  checkoutTotal: { color: Colors.white, fontSize: 16, fontWeight: '700' },
});
