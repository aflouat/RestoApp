import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  SectionList,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { t } from '../../constants/i18n';
import { MenuItem } from '../../components/MenuItem';
import { fetchRestaurant, fetchMenu } from '../../lib/api/restaurants';
import type { Restaurant, MenuItem as MenuItemType } from '../../lib/supabase';

export default function RestaurantScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [sections, setSections] = useState<{ title: string; data: MenuItemType[] }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [rest, items] = await Promise.all([fetchRestaurant(id), fetchMenu(id)]);
      setRestaurant(rest);
      // Group by category
      const groups: Record<string, MenuItemType[]> = {};
      for (const item of items) {
        if (!groups[item.category]) groups[item.category] = [];
        groups[item.category].push(item);
      }
      setSections(
        Object.entries(groups).map(([cat, data]) => ({
          title: cat,
          data,
        })),
      );
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </Pressable>
        <View style={styles.heroEmoji}>
          <Text style={{ fontSize: 52 }}>{restaurant?.emoji || '🍽️'}</Text>
        </View>
        <Text style={styles.nameAr}>{restaurant?.name_ar}</Text>
        <Text style={styles.nameFr}>{restaurant?.name_fr}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.metaItem}>⭐ {restaurant?.rating?.toFixed(1)}</Text>
          <Text style={styles.metaDot}>·</Text>
          <Text style={styles.metaItem}>{restaurant?.delivery_time_min} min</Text>
          <Text style={styles.metaDot}>·</Text>
          <Text style={styles.metaItem}>{restaurant?.zone}</Text>
        </View>
      </View>

      {/* Menu */}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderSectionHeader={({ section: { title } }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{title}</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <View style={styles.itemWrapper}>
            <MenuItem item={item} />
          </View>
        )}
        stickySectionHeadersEnabled
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    backgroundColor: Colors.primary,
    padding: 16,
    alignItems: 'center',
    paddingBottom: 20,
  },
  backBtn: {
    position: 'absolute',
    left: 16,
    top: 16,
    padding: 8,
  },
  backIcon: { fontSize: 22, color: Colors.white },
  heroEmoji: {
    width: 90,
    height: 90,
    borderRadius: 20,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  nameAr: { fontSize: 22, fontWeight: '800', color: Colors.white },
  nameFr: { fontSize: 14, color: Colors.accent, marginTop: 2, marginBottom: 8 },
  metaRow: { flexDirection: 'row', alignItems: 'center' },
  metaItem: { fontSize: 13, color: Colors.white },
  metaDot: { color: Colors.accent, marginHorizontal: 6 },
  listContent: { paddingBottom: 32 },
  sectionHeader: {
    backgroundColor: Colors.background,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
    textAlign: 'right',
  },
  itemWrapper: { paddingHorizontal: 16, backgroundColor: Colors.white },
});
