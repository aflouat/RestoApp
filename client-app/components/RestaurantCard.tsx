import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';
import { formatPrice } from '../constants/i18n';
import type { Restaurant } from '../lib/supabase';

interface Props {
  restaurant: Restaurant;
  onPress: () => void;
}

export function RestaurantCard({ restaurant, onPress }: Props) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.emojiBox}>
        <Text style={styles.emoji}>{restaurant.emoji || '🍽️'}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.nameAr}>{restaurant.name_ar}</Text>
        <Text style={styles.nameFr}>{restaurant.name_fr}</Text>
        <View style={styles.meta}>
          <Text style={styles.rating}>⭐ {restaurant.rating.toFixed(1)}</Text>
          <Text style={styles.dot}>·</Text>
          <Text style={styles.meta}>{restaurant.delivery_time_min} min</Text>
          <Text style={styles.dot}>·</Text>
          <Text style={styles.meta}>
            {restaurant.delivery_fee_mru === 0
              ? 'مجاني'
              : formatPrice(restaurant.delivery_fee_mru)}
          </Text>
        </View>
        {!restaurant.is_open && (
          <View style={styles.closedBadge}>
            <Text style={styles.closedText}>مغلق</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.cardBg,
    borderRadius: 16,
    marginBottom: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  emojiBox: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  emoji: { fontSize: 36 },
  info: { flex: 1 },
  nameAr: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.primary,
    textAlign: 'right',
  },
  nameFr: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'right',
    marginBottom: 6,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  rating: { fontSize: 12, color: Colors.accent },
  dot: { marginHorizontal: 4, color: Colors.textSecondary, fontSize: 12 },
  closedBadge: {
    alignSelf: 'flex-end',
    backgroundColor: Colors.error,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 4,
  },
  closedText: { color: Colors.white, fontSize: 11 },
});
