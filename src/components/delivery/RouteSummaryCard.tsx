import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Delivery } from '../../models/delivery';
import { theme } from '../../styles/theme';
import { SectionCard } from '../common/SectionCard';

type Props = {
  total: number;
  pending: number;
  done: number;
  activeDelivery: Delivery | null;
  hasLocation: boolean;
};

export function RouteSummaryCard({
  activeDelivery,
  done,
  hasLocation,
  pending,
  total,
}: Props) {
  return (
    <SectionCard
      title="Status da operacao"
      subtitle="Visao resumida para consulta rapida durante a rota"
    >
      <View style={styles.statsRow}>
        <StatChip label="Total" value={String(total)} tone="neutral" />
        <StatChip label="Pendentes" value={String(pending)} tone="warning" />
        <StatChip label="Concluidas" value={String(done)} tone="success" />
      </View>

      <View style={styles.locationBox}>
        <Text style={styles.label}>Localizacao</Text>
        <Text style={styles.value}>
          {hasLocation ? 'Posicao atual carregada' : 'Permissao nao concedida'}
        </Text>
      </View>

      <View style={styles.activeBox}>
        <Text style={styles.label}>Entrega ativa</Text>
        <Text numberOfLines={2} style={styles.value}>
          {activeDelivery ? activeDelivery.fullAddress : 'Nenhuma entrega ativa no momento.'}
        </Text>
      </View>
    </SectionCard>
  );
}

function StatChip({
  label,
  tone,
  value,
}: {
  label: string;
  tone: 'neutral' | 'warning' | 'success';
  value: string;
}) {
  return (
    <View style={[styles.chip, tone === 'warning' && styles.warningChip, tone === 'success' && styles.successChip]}>
      <Text style={styles.chipLabel}>{label}</Text>
      <Text style={styles.chipValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  statsRow: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.sm,
  },
  chip: {
    flex: 1,
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
  },
  warningChip: {
    backgroundColor: '#FFF2E2',
  },
  successChip: {
    backgroundColor: '#EAF7EE',
  },
  chipLabel: {
    color: theme.colors.textMuted,
    fontSize: 12,
  },
  chipValue: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 2,
  },
  locationBox: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  activeBox: {
    backgroundColor: theme.colors.warningSurface,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
  },
  label: {
    color: theme.colors.textMuted,
    fontSize: 12,
    marginBottom: 4,
  },
  value: {
    color: theme.colors.text,
    fontWeight: '600',
  },
});
