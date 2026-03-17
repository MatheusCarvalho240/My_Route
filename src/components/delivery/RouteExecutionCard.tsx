import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import {
  CancellationReason,
  CANCELLATION_REASON_LABELS,
  Delivery,
  RouteNavigation,
  RouteMetrics,
  STATUS_ACTIVE,
  STATUS_DONE,
  STATUS_PENDING,
} from '../../models/delivery';
import { theme } from '../../styles/theme';

type Props = {
  deliveries: Delivery[];
  navigation: RouteNavigation;
  isLoadingNavigation: boolean;
  navigationError: string | null;
  metrics: RouteMetrics;
  onMove: (deliveryId: string, direction: 'up' | 'down') => void;
  onEdit: (delivery: Delivery) => void;
  onCancel: (deliveryId: string) => void;
  onConfirm: (deliveryId: string) => void;
};

export function RouteExecutionCard({
  deliveries,
  isLoadingNavigation,
  metrics,
  navigation,
  navigationError,
  onConfirm,
  onCancel,
  onEdit,
  onMove,
}: Props) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.metricsRow}>
        <MetricBox label="Paradas" value={`${metrics.remainingStops}/${metrics.totalStops}`} />
        <MetricBox label="Distancia" value={`${navigation.distanceKm} km`} />
        <MetricBox label="Tempo" value={`${navigation.durationMinutes} min`} />
      </View>

      <View style={styles.disclaimer}>
        <Text style={styles.disclaimerTitle}>
          {navigation.source === 'google' ? 'Navegacao ao vivo' : 'Estimativa local'}
        </Text>
        <Text style={styles.disclaimerText}>{navigation.trafficSummary}</Text>
        <Text style={styles.metaText}>
          {navigation.source === 'google'
            ? `Tempo sem transito: ${navigation.staticDurationMinutes} min`
            : 'Configure a chave da Google Routes API para trafego e polilinha reais.'}
        </Text>
        {isLoadingNavigation ? (
          <Text style={styles.loadingText}>Atualizando rota externa...</Text>
        ) : null}
        {navigationError ? <Text style={styles.errorText}>{navigationError}</Text> : null}
      </View>

      {navigation.warnings.length > 0 ? (
        <View style={styles.warningBox}>
          {navigation.warnings.map((warning) => (
            <Text key={warning} style={styles.warningText}>
              {warning}
            </Text>
          ))}
        </View>
      ) : null}

      <View style={styles.stepsBox}>
        <Text style={styles.sectionTitle}>Proximas instrucoes</Text>
        {navigation.steps.length > 0 ? (
          navigation.steps.map((step, index) => (
            <View key={`${step.instruction}-${index}`} style={styles.stepItem}>
              <Text style={styles.stepIndex}>{index + 1}</Text>
              <View style={styles.stepTextBox}>
                <Text style={styles.stepInstruction}>{step.instruction}</Text>
                <Text style={styles.stepMeta}>
                  {step.distanceMeters > 0
                    ? `${Math.round(step.distanceMeters)} m`
                    : 'Distancia estimada no destino'}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>Sem instrucoes disponiveis no momento.</Text>
        )}
      </View>

      {deliveries.length === 0 ? (
        <Text style={styles.emptyText}>Nenhuma entrega cadastrada.</Text>
      ) : (
        deliveries.map((delivery, index) => (
          <View key={delivery.id} style={styles.item}>
            <View style={styles.itemHeader}>
              <Text style={styles.sequence}>Parada {index + 1}</Text>
              <View style={[styles.badge, getBadgeStyle(delivery.status)]}>
                <Text style={styles.badgeText}>{getStatusLabel(delivery.status)}</Text>
              </View>
            </View>

            <Text style={styles.address}>{delivery.fullAddress}</Text>

            <View style={styles.actions}>
              {delivery.status !== STATUS_DONE ? (
                <>
                  <RouteAction label="↑" onPress={() => onMove(delivery.id, 'up')} />
                  <RouteAction label="↓" onPress={() => onMove(delivery.id, 'down')} />
                  <RouteAction label="Editar" onPress={() => onEdit(delivery)} />
                  <RouteAction
                    label="Cancelar"
                    onPress={() => onCancel(delivery.id)}
                    tone="danger"
                  />
                  <RouteAction
                    label="Confirmar"
                    onPress={() => onConfirm(delivery.id)}
                    tone="success"
                  />
                </>
              ) : (
                <Text style={styles.doneText}>Entrega concluida.</Text>
              )}
            </View>
          </View>
        ))
      )}
    </View>
  );
}

function MetricBox({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metricBox}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function RouteAction({
  label,
  onPress,
  tone = 'default',
}: {
  label: string;
  onPress: () => void;
  tone?: 'default' | 'danger' | 'success';
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.action,
        tone === 'danger' ? styles.actionDanger : null,
        tone === 'success' ? styles.actionSuccess : null,
      ]}
    >
      <Text style={styles.actionText}>{label}</Text>
    </TouchableOpacity>
  );
}

function getStatusLabel(status: Delivery['status']) {
  if (status === STATUS_ACTIVE) {
    return 'Ativa';
  }

  if (status === STATUS_DONE) {
    return 'Concluida';
  }

  if (status === STATUS_PENDING) {
    return 'Pendente';
  }

  return status;
}

export const cancellationReasonEntries = Object.entries(
  CANCELLATION_REASON_LABELS
) as Array<[CancellationReason, string]>;

function getBadgeStyle(status: Delivery['status']) {
  if (status === STATUS_ACTIVE) {
    return styles.badgeActive;
  }

  if (status === STATUS_DONE) {
    return styles.badgeDone;
  }

  return styles.badgePending;
}

const styles = StyleSheet.create({
  wrapper: {
    gap: theme.spacing.md,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
  },
  metricBox: {
    flex: 1,
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
  },
  metricValue: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  metricLabel: {
    color: theme.colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  disclaimer: {
    backgroundColor: '#FFF8E1',
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
  },
  disclaimerTitle: {
    color: theme.colors.text,
    fontWeight: '700',
    marginBottom: 4,
  },
  disclaimerText: {
    color: theme.colors.textMuted,
    lineHeight: 18,
  },
  metaText: {
    color: theme.colors.text,
    fontSize: 12,
    marginTop: 6,
  },
  loadingText: {
    color: theme.colors.primary,
    fontWeight: '700',
    marginTop: 6,
  },
  errorText: {
    color: theme.colors.danger,
    fontWeight: '700',
    marginTop: 6,
  },
  warningBox: {
    backgroundColor: '#FDECEA',
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
  },
  warningText: {
    color: theme.colors.danger,
    lineHeight: 18,
  },
  stepsBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontWeight: '800',
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
  },
  stepIndex: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: theme.colors.primary,
    color: '#FFFFFF',
    textAlign: 'center',
    textAlignVertical: 'center',
    fontWeight: '800',
    overflow: 'hidden',
    paddingTop: 3,
  },
  stepTextBox: {
    flex: 1,
  },
  stepInstruction: {
    color: theme.colors.text,
    fontWeight: '600',
    lineHeight: 18,
  },
  stepMeta: {
    color: theme.colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  emptyText: {
    color: theme.colors.textMuted,
  },
  item: {
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.md,
    padding: theme.spacing.sm,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sequence: {
    color: theme.colors.text,
    fontWeight: '800',
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeActive: {
    backgroundColor: '#FFE0B2',
  },
  badgeDone: {
    backgroundColor: '#DFF3E5',
  },
  badgePending: {
    backgroundColor: '#E8EDF5',
  },
  badgeText: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  address: {
    color: theme.colors.textMuted,
    lineHeight: 18,
    marginBottom: theme.spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  action: {
    backgroundColor: theme.colors.secondary,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  actionDanger: {
    backgroundColor: theme.colors.danger,
  },
  actionSuccess: {
    backgroundColor: theme.colors.success,
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  doneText: {
    color: theme.colors.success,
    fontWeight: '700',
  },
});
