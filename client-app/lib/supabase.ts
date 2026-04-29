import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Types matching the DB schema
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'on_the_way'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'bankily' | 'masrivi' | 'sedad' | 'cash';

export interface Restaurant {
  id: string;
  name_ar: string;
  name_fr: string;
  category: string;
  zone: string;
  rating: number;
  delivery_time_min: number;
  delivery_fee_mru: number;
  is_open: boolean;
  emoji: string;
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  name_ar: string;
  name_fr: string;
  description_ar: string | null;
  category: string;
  price_mru: number;
  emoji: string;
  is_available: boolean;
}

export interface Order {
  id: string;
  user_id: string;
  restaurant_id: string;
  driver_id: string | null;
  status: OrderStatus;
  total_mru: number;
  delivery_fee_mru: number;
  payment_method: PaymentMethod;
  payment_status: 'pending' | 'paid' | 'failed';
  delivery_address: string | null;
  notes: string | null;
  created_at: string;
}

export interface DriverLocation {
  driver_id: string;
  lat: number;
  lng: number;
  updated_at: string;
}
