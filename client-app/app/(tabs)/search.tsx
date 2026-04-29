import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/colors';
import { t } from '../../constants/i18n';
import { RestaurantCard } from '../../components/RestaurantCard';
import { fetchRestaurants } from '../../lib/api/restaurants';
import type { Restaurant } from '../../lib/supabase';

export default function SearchScreen() {
  const router = useRouter();
  const [all, setAll] = useState<Restaurant[]>([]);
  const [results, setResults] = useState<Restaurant[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRestaurants()
      .then((data) => { setAll(data); setResults(data); })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!query.trim()) { setResults(all); return; }
    const q = query.toLowerCase();
    setResults(
      all.filter(
        (r) => r.name_ar.includes(query) || r.name_fr.toLowerCase().includes(q),
      ),
    );
  }, [query, all]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('search')}</Text>
        <View style={styles.searchBox}>
          <TextInput
            style={styles.input}
            value={query}
            onChangeText={setQuery}
            placeholder={t('searchRestaurant')}
            textAlign="right"
            placeholderTextColor={Colors.textSecondary}
            autoFocus
          />
        </View>
      </View>
      {loading ? (
        <ActivityIndicator style={{ flex: 1 }} size="large" color={Colors.accent} />
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {results.map((r) => (
            <RestaurantCard
              key={r.id}
              restaurant={r}
              onPress={() => router.push(`/restaurant/${r.id}`)}
            />
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { backgroundColor: Colors.primary, padding: 16, paddingBottom: 20 },
  title: { color: Colors.white, fontSize: 20, fontWeight: '700', textAlign: 'right', marginBottom: 12 },
  searchBox: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  input: { paddingVertical: 10, fontSize: 15, color: Colors.primary },
  list: { padding: 16 },
});
