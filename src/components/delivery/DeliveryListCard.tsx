import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import {
  Delivery,
  STATUS_ACTIVE,
  STATUS_DONE,
  STATUS_PENDING,
} from '../../models/delivery';
import { theme } from '../../styles/theme';
import { SectionCard } from '../common/SectionCard';

type Props = {
  deliveries: Delivery[];
  onMove: (deliveryId: string, direction: 'up' | 'down') => void;
  onDelete: (deliveryId: string) => void;
  embedded?: boolean;
};

export function DeliveryListCard({
  deliveries,
  embedded = true,
  onDelete,
  onMove,
}: Props) {
  const content =
    deliveries.length === 0 ? (
      <Text style={styles.emptyText}>Nenhum endereco cadastrado.</Text>
    ) : (
      <FlatList
        data={deliveries}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        renderItem={({ item, index }) => (
          <View style={styles.item}>
            <View style={styles.info}>
              <Text style={styles.title}>
                #{index + 1} - {getStatusLabel(item.status)}
              </Text>
              <Text style={styles.address}>{item.fullAddress}</Text>
            </View>

            {item.status !== STATUS_DONE ? (
              <View style={styles.actions}>
                <SmallActionButton label="↑" onPress={() => onMove(item.id, 'up')} />
                <SmallActionButton label="↓" onPress={() => onMove(item.id, 'down')} />
                <SmallActionButton
                  label="X"
                  onPress={() => onDelete(item.id)}
                  variant="danger"
                />
              </View>
            ) : null}
          </View>
        )}
      />
    );

  if (!embedded) {
    return content;
  }

  return (
    <SectionCard
      title="Sequencia de entregas"
      subtitle="Reordene manualmente as entregas abertas"
    >
      {content}
    </SectionCard>
  );
}

function SmallActionButton({
  label,
  onPress,
  variant = 'default',
}: {
  label: string;
  onPress: () => void;
  variant?: 'default' | 'danger';
}) {
  return (
    <TouchableOpacity
      style={[
        styles.smallButton,
        variant === 'danger' ? styles.smallButtonDanger : null,
      ]}
      onPress={onPress}
    >
      <Text style={styles.smallButtonText}>{label}</Text>
    </TouchableOpacity>
  );
}

function getStatusLabel(status: Delivery['status']) {
  if (status === STATUS_DONE) {
    return 'Concluido';
  }

  if (status === STATUS_ACTIVE) {
    return 'Ativo';
  }

  if (status === STATUS_PENDING) {
    return 'Pendente';
  }

  return status;
}

const styles = StyleSheet.create({
  emptyText: {
    color: theme.colors.textMuted,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  info: {
    flex: 1,
  },
  title: {
    color: theme.colors.text,
    fontWeight: '700',
    marginBottom: 4,
  },
  address: {
    color: theme.colors.textMuted,
    fontSize: 13,
  },
  actions: {
    marginLeft: theme.spacing.sm,
    gap: 6,
  },
  smallButton: {
    backgroundColor: theme.colors.secondary,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  smallButtonDanger: {
    backgroundColor: theme.colors.danger,
  },
  smallButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
