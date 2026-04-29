import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';
import { t } from '../constants/i18n';
import type { OrderStatus } from '../lib/supabase';

const STEPS: OrderStatus[] = ['confirmed', 'preparing', 'on_the_way', 'delivered'];

interface Props {
  status: OrderStatus;
}

export function OrderStatusBar({ status }: Props) {
  const currentIndex = STEPS.indexOf(status);

  return (
    <View style={styles.container}>
      {STEPS.map((step, i) => {
        const done = i <= currentIndex;
        return (
          <React.Fragment key={step}>
            <View style={styles.step}>
              <View style={[styles.dot, done && styles.dotDone]} />
              <Text style={[styles.label, done && styles.labelDone]}>{t(step)}</Text>
            </View>
            {i < STEPS.length - 1 && (
              <View style={[styles.line, i < currentIndex && styles.lineDone]} />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  step: { alignItems: 'center', flex: 1 },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.border,
    marginBottom: 6,
  },
  dotDone: { backgroundColor: Colors.accent },
  label: { fontSize: 10, color: Colors.textSecondary, textAlign: 'center' },
  labelDone: { color: Colors.primary, fontWeight: '600' },
  line: {
    height: 2,
    flex: 1,
    backgroundColor: Colors.border,
    marginTop: 6,
  },
  lineDone: { backgroundColor: Colors.accent },
});
