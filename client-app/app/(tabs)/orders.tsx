import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { t, formatPrice } from '../../constants/i18n';
import { fetchUserOrders } from '../../lib/api/orders';
import { useAuthStore } from '../../lib/store/authStore';
import type { Order } from '../../lib/supabase';

const STATUS_COLOR: Record<string, string> = {
  pending: '#F59E0B',
  confirmed: '#3B82F6',
  preparing: '#8B5CF6',
  on_the_way: '#F97316',
  delivered: '#22C55E',
  cancelled: '#EF4444',
};

export default function OrdersScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    if (!user) return;
    try {
      const data = await fetchUserOrders(user.id);
      setOrders(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { load(); }, [user]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('orders')}</Text>
      </View>
      {loading ? (
        <ActivityIndicator style={{ flex: 1 }} size="large" color={Colors.accent} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); load(); }}
              colors={[Colors.accent]}
            />
          }
        >
          {orders.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>📦</Text>
              <Text style={styles.emptyText}>لا توجد طلبات بعد</Text>
            </View>
          ) : (
            orders.map((order) => (
              <Pressable
                key={order.id}
                style={styles.card}
                onPress={() =>
                  ['confirmed', 'preparing', 'on_the_way'].includes(order.status)
                    ? router.push(`/tracking/${order.id}`)
                    : null
                }
              >
                <View style={styles.cardTop}>
                  <Text style={styles.orderId}>#{order.id.slice(0, 8).toUpperCase()}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: STATUS_COLOR[order.status] ?? Colors.textSecondary },
                    ]}
                  >
                    <Text style={styles.statusText}>{t(order.status as any)}</Text>
                  </View>
                </View>
                <Text style={styles.total}>{formatPrice(order.total_mru)}</Text>
                <Text style={styles.date}>
                  {new Date(order.created_at).toLocaleDateString('ar-MA')}
                </Text>
              </Pressable>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { backgroundColor: Colors.primary, padding: 16, paddingBottom: 20 },
  title: { color: Colors.white, fontSize: 20, fontWeight: '700', textAlign: 'right' },
  content: { padding: 16 },
  empty: { alignItems: 'center', marginTop: 80, gap: 12 },
  emptyEmoji: { fontSize: 60 },
  emptyText: { fontSize: 16, color: Colors.textSecondary },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  orderId: { fontSize: 13, color: Colors.textSecondary, fontFamily: 'monospace' },
  statusBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3 },
  statusText: { color: Colors.white, fontSize: 12, fontWeight: '600' },
  total: { fontSize: 18, fontWeight: '800', color: Colors.primary, textAlign: 'right' },
  date: { fontSize: 12, color: Colors.textSecondary, textAlign: 'right', marginTop: 4 },
});
