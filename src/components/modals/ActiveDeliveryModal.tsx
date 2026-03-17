import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Delivery } from '../../models/delivery';
import { theme } from '../../styles/theme';
import { ActionButton } from '../common/ActionButton';
import { BottomSheetModal } from '../common/BottomSheetModal';

type Props = {
  visible: boolean;
  delivery: Delivery | null;
  onClose: () => void;
  onConfirmArrival: (deliveryId: string) => void;
};

export function ActiveDeliveryModal({
  delivery,
  onClose,
  onConfirmArrival,
  visible,
}: Props) {
  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title="Entrega ativa"
      subtitle="Confirme a chegada sem voltar para a tela principal"
    >
      <View style={styles.content}>
        <Text style={styles.label}>Endereco atual</Text>
        <Text style={styles.address}>
          {delivery ? delivery.fullAddress : 'Nenhuma entrega ativa no momento.'}
        </Text>

        <ActionButton
          label="Cheguei neste endereco"
          onPress={() => {
            if (!delivery) {
              return;
            }

            onConfirmArrival(delivery.id);
            onClose();
          }}
          variant="success"
          disabled={!delivery}
        />
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: theme.spacing.sm,
  },
  label: {
    color: theme.colors.textMuted,
    fontSize: 12,
  },
  address: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: theme.spacing.sm,
  },
});
