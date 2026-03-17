import React from 'react';
import { Platform, StatusBar, StyleSheet, Text, View } from 'react-native';

import { theme } from '../../styles/theme';

type Props = {
  title: string;
  subtitle?: string;
};

export function AppHeader({ subtitle, title }: Props) {
  return (
    <View style={styles.header}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: theme.spacing.md,
    paddingTop:
      Platform.OS === 'android'
        ? (StatusBar.currentHeight ?? 0) + theme.spacing.sm
        : theme.spacing.sm,
    paddingBottom: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: '#E5EAF2',
  },
  title: {
    color: theme.colors.text,
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    color: theme.colors.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
});
