import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';
import { formatPrice, t } from '../constants/i18n';
import { useCartStore } from '../lib/store/cartStore';
import type { MenuItem as MenuItemType } from '../lib/supabase';

interface Props {
  item: MenuItemType;
}

export function MenuItem({ item }: Props) {
  const { addItem, items, updateQty, removeItem } = useCartStore();
  const cartEntry = items.find((c) => c.item.id === item.id);
  const qty = cartEntry?.quantity ?? 0;

  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <Text style={styles.emoji}>{item.emoji || '🍽️'}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.nameAr}>{item.name_ar}</Text>
        <Text style={styles.nameFr}>{item.name_fr}</Text>
        <Text style={styles.price}>{formatPrice(item.price_mru)}</Text>
      </View>
      <View style={styles.actions}>
        {qty === 0 ? (
          <Pressable style={styles.addBtn} onPress={() => addItem(item)}>
            <Text style={styles.addBtnText}>+ {t('addToCart')}</Text>
          </Pressable>
        ) : (
          <View style={styles.qtyRow}>
            <Pressable
              style={styles.qtyBtn}
              onPress={() =>
                qty === 1 ? removeItem(item.id) : updateQty(item.id, qty - 1)
              }
            >
              <Text style={styles.qtyBtnText}>−</Text>
            </Pressable>
            <Text style={styles.qtyNum}>{qty}</Text>
            <Pressable
              style={[styles.qtyBtn, styles.qtyBtnAdd]}
              onPress={() => addItem(item)}
            >
              <Text style={[styles.qtyBtnText, { color: Colors.white }]}>+</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  left: { marginLeft: 12 },
  emoji: { fontSize: 32 },
  info: { flex: 1, paddingHorizontal: 8 },
  nameAr: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary,
    textAlign: 'right',
  },
  nameFr: { fontSize: 12, color: Colors.textSecondary, textAlign: 'right' },
  price: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.accent,
    textAlign: 'right',
    marginTop: 4,
  },
  actions: { marginRight: 4 },
  addBtn: {
    backgroundColor: Colors.accent,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  addBtnText: { color: Colors.white, fontSize: 12, fontWeight: '600' },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnAdd: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  qtyBtnText: { fontSize: 16, color: Colors.primary, lineHeight: 20 },
  qtyNum: { fontSize: 15, fontWeight: '700', color: Colors.primary, minWidth: 20, textAlign: 'center' },
});
