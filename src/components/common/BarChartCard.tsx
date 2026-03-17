import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { theme } from '../../styles/theme';
import { SectionCard } from './SectionCard';

type Item = {
  label: string;
  value: number;
  color: string;
};

type Props = {
  title: string;
  subtitle?: string;
  items: Item[];
};

export function BarChartCard({ items, subtitle, title }: Props) {
  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <SectionCard title={title} subtitle={subtitle}>
      <View style={styles.chart}>
        {items.map((item) => (
          <View key={item.label} style={styles.row}>
            <View style={styles.meta}>
              <Text style={styles.label}>{item.label}</Text>
              <Text style={styles.value}>{item.value}</Text>
            </View>
            <View style={styles.track}>
              <View
                style={[
                  styles.bar,
                  {
                    backgroundColor: item.color,
                    width: `${Math.max((item.value / max) * 100, item.value > 0 ? 10 : 0)}%`,
                  },
                ]}
              />
            </View>
          </View>
        ))}
      </View>
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  chart: {
    gap: theme.spacing.sm,
  },
  row: {
    gap: 6,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    color: theme.colors.text,
    fontWeight: '600',
  },
  value: {
    color: theme.colors.textMuted,
    fontWeight: '700',
  },
  track: {
    height: 10,
    backgroundColor: '#E8EDF5',
    borderRadius: 999,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 999,
  },
});
