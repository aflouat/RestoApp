import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { t } from '../../constants/i18n';
import { OrderStatusBar } from '../../components/OrderStatusBar';
import { fetchOrder, subscribeToOrder, subscribeToDriverLocation } from '../../lib/api/orders';
import type { Order, OrderStatus } from '../../lib/supabase';

export default function TrackingScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [driverPos, setDriverPos] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let orderSub: ReturnType<typeof subscribeToOrder> | null = null;
    let driverSub: ReturnType<typeof subscribeToDriverLocation> | null = null;

    async function init() {
      const fetched = await fetchOrder(orderId);
      setOrder(fetched);
      setLoading(false);

      // Subscribe to order status changes (F3)
      orderSub = subscribeToOrder(orderId, (updated) => setOrder(updated));

      // Subscribe to driver location if dispatched
      if (fetched?.driver_id) {
        driverSub = subscribeToDriverLocation(fetched.driver_id, (lat, lng) =>
          setDriverPos({ lat, lng }),
        );
      }
    }

    init();
    return () => {
      orderSub?.unsubscribe();
      driverSub?.unsubscribe();
    };
  }, [orderId]);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  const isActive = order && !['delivered', 'cancelled'].includes(order.status);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </Pressable>
        <Text style={styles.title}>{t('orderStatus')}</Text>
      </View>

      {/* Map placeholder — remplacer par MapView en Phase 2 */}
      <View style={styles.mapPlaceholder}>
        <Text style={styles.mapEmoji}>🗺️</Text>
        <Text style={styles.mapText}>نواكشوط</Text>
        {driverPos && (
          <Text style={styles.coordText}>
            🛵 {driverPos.lat.toFixed(4)}, {driverPos.lng.toFixed(4)}
          </Text>
        )}
        {!driverPos && isActive && (
          <Text style={styles.waitText}>في انتظار تعيين السائق...</Text>
        )}
      </View>

      {/* Status bar */}
      {order && order.status !== 'cancelled' && (
        <OrderStatusBar status={order.status as OrderStatus} />
      )}

      {/* Current status */}
      <View style={styles.statusCard}>
        <Text style={styles.statusLabel}>
          {order?.status === 'cancelled' ? '❌ ملغى' : t((order?.status ?? 'pending') as any)}
        </Text>
        <Text style={styles.orderId}>#{orderId?.slice(0, 8).toUpperCase()}</Text>
      </View>

      {/* Driver card — shown when on the way */}
      {order?.driver_id && order.status === 'on_the_way' && (
        <View style={styles.driverCard}>
          <Text style={styles.driverTitle}>{t('yourDriver')}</Text>
          <View style={styles.driverRow}>
            <Text style={styles.driverEmoji}>🛵</Text>
            <View>
              <Text style={styles.driverName}>سائقك في الطريق</Text>
              <Text style={styles.driverRating}>⭐ 4.8</Text>
            </View>
          </View>
        </View>
      )}

      {order?.status === 'delivered' && (
        <View style={styles.deliveredBanner}>
          <Text style={styles.deliveredText}>🎉 تم التوصيل بنجاح!</Text>
          <Pressable onPress={() => router.replace('/(tabs)')} style={styles.homeBtn}>
            <Text style={styles.homeBtnText}>العودة للرئيسية</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    backgroundColor: Colors.primary,
    padding: 16,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: { marginRight: 12 },
  backIcon: { fontSize: 22, color: Colors.white },
  title: { color: Colors.white, fontSize: 20, fontWeight: '700', flex: 1, textAlign: 'right' },
  mapPlaceholder: {
    height: 200,
    backgroundColor: '#E8F4E8',
    alignItems: 'center',
    justifyContent: 'center',
    margin: 16,
    borderRadius: 16,
    gap: 6,
  },
  mapEmoji: { fontSize: 48 },
  mapText: { fontSize: 16, color: Colors.primary, fontWeight: '600' },
  coordText: { fontSize: 12, color: Colors.textSecondary, fontFamily: 'monospace' },
  waitText: { fontSize: 13, color: Colors.accent },
  statusCard: {
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusLabel: { fontSize: 18, fontWeight: '700', color: Colors.primary },
  orderId: { fontSize: 12, color: Colors.textSecondary, fontFamily: 'monospace' },
  driverCard: {
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    borderRadius: 14,
    padding: 16,
  },
  driverTitle: { fontSize: 14, color: Colors.textSecondary, textAlign: 'right', marginBottom: 8 },
  driverRow: { flexDirection: 'row', alignItems: 'center', gap: 12, justifyContent: 'flex-end' },
  driverEmoji: { fontSize: 36 },
  driverName: { fontSize: 16, fontWeight: '700', color: Colors.primary, textAlign: 'right' },
  driverRating: { fontSize: 13, color: Colors.accent, textAlign: 'right' },
  deliveredBanner: {
    margin: 16,
    backgroundColor: Colors.success,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 12,
  },
  deliveredText: { color: Colors.white, fontSize: 18, fontWeight: '700' },
  homeBtn: {
    backgroundColor: Colors.white,
    borderRadius: 10,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  homeBtnText: { color: Colors.primary, fontWeight: '700' },
});
