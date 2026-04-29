import { create } from 'zustand';
import type { MenuItem } from '../supabase';

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  restaurantId: string | null;
  addItem: (item: MenuItem) => void;
  removeItem: (itemId: string) => void;
  updateQty: (itemId: string, qty: number) => void;
  clearCart: () => void;
  subtotal: () => number;
  deliveryFee: () => number;
  total: () => number;
  canCheckout: () => boolean;
  itemCount: () => number;
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  restaurantId: null,

  addItem(item) {
    const { items, restaurantId } = get();
    // Reset cart if switching restaurants
    if (restaurantId && restaurantId !== item.restaurant_id) {
      set({ items: [{ item, quantity: 1 }], restaurantId: item.restaurant_id });
      return;
    }
    const existing = items.find((c) => c.item.id === item.id);
    if (existing) {
      set({
        items: items.map((c) =>
          c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c,
        ),
      });
    } else {
      set({ items: [...items, { item, quantity: 1 }], restaurantId: item.restaurant_id });
    }
  },

  removeItem(itemId) {
    const items = get().items.filter((c) => c.item.id !== itemId);
    set({ items, restaurantId: items.length === 0 ? null : get().restaurantId });
  },

  updateQty(itemId, qty) {
    if (qty <= 0) {
      get().removeItem(itemId);
      return;
    }
    set({
      items: get().items.map((c) =>
        c.item.id === itemId ? { ...c, quantity: qty } : c,
      ),
    });
  },

  clearCart() {
    set({ items: [], restaurantId: null });
  },

  subtotal() {
    return get().items.reduce((sum, c) => sum + c.item.price_mru * c.quantity, 0);
  },

  // RG-01: livraison 50 MRU, gratuite si sous-total > 500 MRU
  deliveryFee() {
    return get().subtotal() > 500 ? 0 : 50;
  },

  total() {
    return get().subtotal() + get().deliveryFee();
  },

  // RG-02: commande minimum 200 MRU
  canCheckout() {
    return get().subtotal() >= 200;
  },

  itemCount() {
    return get().items.reduce((sum, c) => sum + c.quantity, 0);
  },
}));
