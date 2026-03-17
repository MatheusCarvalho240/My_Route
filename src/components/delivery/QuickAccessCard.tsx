import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { theme } from '../../styles/theme';
import { SectionCard } from '../common/SectionCard';

type AccessItem = {
  title: string;
  description: string;
  badge: string;
  onPress: () => void;
};

type Props = {
  items: AccessItem[];
};

export function QuickAccessCard({ items }: Props) {
  return (
    <SectionCard
      title="Acessos rapidos"
      subtitle="Abra detalhes so quando precisar, sem poluir a tela inicial"
    >
      <View style={styles.list}>
        {items.map((item) => (
          <TouchableOpacity key={item.title} style={styles.item} onPress={item.onPress}>
            <View style={styles.textBlock}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.description}>{item.description}</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{item.badge}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: theme.spacing.sm,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
  },
  textBlock: {
    flex: 1,
    paddingRight: theme.spacing.sm,
  },
  title: {
    color: theme.colors.text,
    fontWeight: '700',
    marginBottom: 4,
  },
  description: {
    color: theme.colors.textMuted,
    lineHeight: 18,
  },
  badge: {
    minWidth: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
});
