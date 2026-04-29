import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
  Pressable,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { t } from '../../constants/i18n';
import { RestaurantCard } from '../../components/RestaurantCard';
import { fetchRestaurants } from '../../lib/api/restaurants';
import type { Restaurant } from '../../lib/supabase';

const CATEGORIES = [
  { code: 'all', ar: 'الكل', emoji: '🍽️' },
  { code: 'thieb', ar: 'ثيب', emoji: '🍚' },
  { code: 'couscous', ar: 'كسكس', emoji: '🫕' },
  { code: 'burger', ar: 'برغر', emoji: '🍔' },
  { code: 'drinks', ar: 'مشروبات', emoji: '🧃' },
];

export default function HomeScreen() {
  const router = useRouter();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [filtered, setFiltered] = useState<Restaurant[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    try {
      const data = await fetchRestaurants();
      setRestaurants(data);
      setFiltered(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    let result = restaurants;
    if (category !== 'all') {
      result = result.filter((r) => r.category === category);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (r) =>
          r.name_ar.includes(search) ||
          r.name_fr.toLowerCase().includes(q),
      );
    }
    setFiltered(result);
  }, [search, category, restaurants]);

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.locationLabel}>📍 نواكشوط — تيفرغ زينة · كصر · درنعيم</Text>
        </View>
        <View style={styles.headerBrand}>
          <Image
            source={require('../../assets/hamama.jpeg')}
            style={styles.headerLogo}
            resizeMode="contain"
          />
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchBox}>
        <TextInput
          style={styles.searchInput}
          placeholder={t('searchRestaurant')}
          value={search}
          onChangeText={setSearch}
          textAlign="right"
          placeholderTextColor={Colors.textSecondary}
        />
        <Text style={styles.searchIcon}>🔍</Text>
      </View>

      {/* Categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryRow}
        contentContainerStyle={styles.categoryContent}
      >
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat.code}
            style={[
              styles.catBtn,
              category === cat.code && styles.catBtnActive,
            ]}
            onPress={() => setCategory(cat.code)}
          >
            <Text style={styles.catEmoji}>{cat.emoji}</Text>
            <Text
              style={[
                styles.catLabel,
                category === cat.code && styles.catLabelActive,
              ]}
            >
              {cat.ar}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Restaurant list */}
      {loading ? (
        <ActivityIndicator
          style={{ flex: 1 }}
          size="large"
          color={Colors.accent}
        />
      ) : (
        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); load(); }}
              colors={[Colors.accent]}
            />
          }
        >
          {filtered.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>لا توجد مطاعم متاحة</Text>
            </View>
          ) : (
            filtered.map((r) => (
              <RestaurantCard
                key={r.id}
                restaurant={r}
                onPress={() => router.push(`/restaurant/${r.id}`)}
              />
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  headerTop: { marginBottom: 4 },
  locationLabel: { color: Colors.accent, fontSize: 12, textAlign: 'right' },
  headerBrand: { alignItems: 'center' },
  headerLogo: { width: 180, height: 80, borderRadius: 10 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    marginTop: -1,
    marginBottom: 4,
    borderRadius: 14,
    paddingHorizontal: 14,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 14, color: Colors.primary },
  searchIcon: { fontSize: 18 },
  categoryRow: { maxHeight: 72 },
  categoryContent: { paddingHorizontal: 12, paddingVertical: 8, gap: 8 },
  catBtn: {
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.border,
    marginHorizontal: 4,
  },
  catBtnActive: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  catEmoji: { fontSize: 18 },
  catLabel: { fontSize: 11, color: Colors.primary, marginTop: 2 },
  catLabelActive: { color: Colors.white, fontWeight: '700' },
  list: { flex: 1 },
  listContent: { padding: 16, paddingBottom: 24 },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyText: { fontSize: 16, color: Colors.textSecondary },
});
