import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { theme } from '../../styles/theme';

export type AppTab = 'home' | 'deliveries' | 'dashboard' | 'profile';

const TAB_LABELS: Record<AppTab, string> = {
  home: 'Inicio',
  deliveries: 'Entregas',
  dashboard: 'Dashboard',
  profile: 'Perfil',
};

type Props = {
  activeTab: AppTab;
  onChange: (tab: AppTab) => void;
};

export function TabBar({ activeTab, onChange }: Props) {
  const tabs = Object.keys(TAB_LABELS) as AppTab[];

  return (
    <View style={styles.container}>
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab}
          style={[styles.tab, activeTab === tab && styles.activeTab]}
          onPress={() => onChange(tab)}
        >
          <Text style={[styles.label, activeTab === tab && styles.activeLabel]}>
            {TAB_LABELS[tab]}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingHorizontal: theme.spacing.sm,
    paddingTop: 10,
    paddingBottom: 18,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
  },
  activeTab: {
    backgroundColor: theme.colors.text,
  },
  label: {
    color: theme.colors.textMuted,
    fontWeight: '700',
  },
  activeLabel: {
    color: '#FFFFFF',
  },
});
