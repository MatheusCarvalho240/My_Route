import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '../components/common/AppHeader';
import { BarChartCard } from '../components/common/BarChartCard';
import { useAppContext } from '../context/AppContext';
import { theme } from '../styles/theme';

export function DashboardScreen() {
  const { planner } = useAppContext();
  const { analytics } = planner;

  return (
    <>
      <AppHeader title="Dashboard" subtitle="Entregas e quilometragem por periodo" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.metricRow}>
          <MetricCard label="Rota atual" value={`${analytics.currentRouteKm} km`} />
          <MetricCard label="Diario" value={`${analytics.dailyKm} km`} />
        </View>
        <View style={styles.metricRow}>
          <MetricCard label="Semanal" value={`${analytics.weeklyKm} km`} />
          <MetricCard label="Mensal" value={`${analytics.monthlyKm} km`} />
        </View>

        <BarChartCard
          title="Status das entregas"
          subtitle="Apagadas nao entram na conta"
          items={[
            {
              label: 'Concluidas',
              value: analytics.completedCount,
              color: theme.colors.success,
            },
            {
              label: 'Canceladas',
              value: analytics.canceledCount,
              color: theme.colors.danger,
            },
          ]}
        />

        <BarChartCard
          title="Motivos de cancelamento"
          subtitle="Distribuicao dos cancelamentos contabilizados"
          items={analytics.canceledByReason.map((item) => ({
            label: item.label,
            value: item.count,
            color: '#F57C00',
          }))}
        />
      </ScrollView>
    </>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: theme.spacing.md,
    paddingBottom: 40,
  },
  metricRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  metricCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
  },
  metricValue: {
    color: theme.colors.text,
    fontSize: 24,
    fontWeight: '800',
  },
  metricLabel: {
    color: theme.colors.textMuted,
    marginTop: 4,
  },
});
