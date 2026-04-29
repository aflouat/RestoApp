import { create } from 'zustand';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../supabase';

interface AuthStore {
  session: Session | null;
  user: User | null;
  loading: boolean;
  setSession: (session: Session | null) => void;
  signInWithOTP: (phone: string) => Promise<{ error: string | null }>;
  verifyOTP: (phone: string, token: string) => Promise<{ error: string | null }>;
  signInAnonymously: () => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  session: null,
  user: null,
  loading: true,

  setSession(session) {
    set({ session, user: session?.user ?? null, loading: false });
  },

  async signInWithOTP(phone) {
    const { error } = await supabase.auth.signInWithOtp({ phone });
    return { error: error?.message ?? null };
  },

  async verifyOTP(phone, token) {
    const { data, error } = await supabase.auth.verifyOtp({
      phone,
      token,
      type: 'sms',
    });
    if (data.session) {
      set({ session: data.session, user: data.session.user, loading: false });
    }
    return { error: error?.message ?? null };
  },

  async signInAnonymously() {
    const { data, error } = await supabase.auth.signInAnonymously();
    if (data.session) {
      set({ session: data.session, user: data.session.user, loading: false });
    }
    return { error: error?.message ?? null };
  },

  async signOut() {
    await supabase.auth.signOut();
    set({ session: null, user: null });
  },
}));
