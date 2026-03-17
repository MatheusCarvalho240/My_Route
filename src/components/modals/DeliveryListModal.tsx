import React from 'react';

import { Delivery } from '../../models/delivery';
import { DeliveryListCard } from '../delivery/DeliveryListCard';
import { BottomSheetModal } from '../common/BottomSheetModal';

type Props = {
  visible: boolean;
  deliveries: Delivery[];
  onMove: (deliveryId: string, direction: 'up' | 'down') => void;
  onDelete: (deliveryId: string) => void;
  onClose: () => void;
};

export function DeliveryListModal({
  deliveries,
  onClose,
  onDelete,
  onMove,
  visible,
}: Props) {
  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title="Sequencia de entregas"
      subtitle="Reordene e remova itens sem ocupar a home"
    >
      <DeliveryListCard
        deliveries={deliveries}
        onMove={onMove}
        onDelete={onDelete}
        embedded={false}
      />
    </BottomSheetModal>
  );
}
