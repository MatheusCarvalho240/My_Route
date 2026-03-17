import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Delivery } from '../../models/delivery';
import { theme } from '../../styles/theme';
import { ActionButton } from '../common/ActionButton';

type Props = {
  activeDelivery: Delivery | null;
  total: number;
  pending: number;
  done: number;
  onOpenAddModal: () => void;
  onStartRoute: () => void;
  canStartRoute: boolean;
  isRouteStarted: boolean;
};

export function HomeOverviewCard({
  activeDelivery,
  canStartRoute,
  done,
  onOpenAddModal,
  onStartRoute,
  isRouteStarted,
  pending,
  total,
}: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.kicker}>Operacao do dia</Text>
      <Text style={styles.title}>
        {pending > 0 ? `${pending} entrega${pending > 1 ? 's' : ''} aguardando` : 'Rota em dia'}
      </Text>
      <Text style={styles.subtitle}>
        {activeDelivery
          ? 'Continue pela entrega ativa ou cadastre um novo destino.'
          : 'Cadastre o primeiro cliente para montar a rota automaticamente.'}
      </Text>

      <View style={styles.statsRow}>
        <QuickStat label="Total" value={String(total)} />
        <QuickStat label="Ativas" value={String(pending + (activeDelivery ? 1 : 0))} />
        <QuickStat label="Concluidas" value={String(done)} />
      </View>

      <View style={styles.activeBox}>
        <Text style={styles.activeLabel}>Agora</Text>
        <Text numberOfLines={2} style={styles.activeText}>
          {activeDelivery ? activeDelivery.fullAddress : 'Nenhuma entrega ativa no momento.'}
        </Text>
      </View>

      <View style={styles.actions}>
        <View style={styles.actionItem}>
          <ActionButton label="Nova entrega" onPress={onOpenAddModal} />
        </View>
        <View style={styles.actionItem}>
          <ActionButton
            label={isRouteStarted ? 'Continuar rota' : 'Iniciar rota'}
            onPress={onStartRoute}
            variant="success"
            disabled={!canStartRoute}
          />
        </View>
      </View>
    </View>
  );
}

function QuickStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.text,
    borderRadius: 24,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  kicker: {
    color: '#C7D2E4',
    textTransform: 'uppercase',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 6,
  },
  subtitle: {
    color: '#DCE4F2',
    lineHeight: 20,
    marginBottom: theme.spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.md,
  },
  stat: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    color: '#C7D2E4',
    marginTop: 2,
    fontSize: 12,
  },
  activeBox: {
    backgroundColor: 'rgba(255, 248, 225, 0.12)',
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  activeLabel: {
    color: '#F6D365',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  activeText: {
    color: '#FFFFFF',
    fontWeight: '600',
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  actionItem: {
    flex: 1,
  },
});
